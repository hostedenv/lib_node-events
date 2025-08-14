import { ILogger } from '@hostedenv/lib_node-logger';
import { ICompactor } from '@hostedenv/lib_node-compactor';
import { IConfiguration } from '@hostedenv/lib_node-config';
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import { SpanKind, SpanStatusCode, trace, Tracer } from '@hostedenv/lib_node-telemetry';

import { DomainEvent } from '../../domain/interfaces/IEvent';
import { EventOptions, IPublisher } from '../../domain/interfaces/IPublisher';

export class SNSPublisher implements IPublisher {
  private readonly client: SNSClient;
  private readonly tracer: Tracer;

  public constructor(
    private readonly logger: ILogger,
    private readonly config: IConfiguration,
    private readonly compactor: ICompactor,
  ) {
    this.logger.debug('Initializing SNSPublisher', {
      region: config.getString('AWS_SNS_REGION'),
      endpoint: config.getString('AWS_SNS_ENDPOINT'),
      topicArn: config.getString('AWS_SNS_TOPIC_ARN'),
    });
    this.client = new SNSClient({ region: config.getString('AWS_SNS_REGION') });
    this.tracer = trace.getTracer(config.appName(), config.appVersion());
    this.logger.info('sns publisher initialized successfully');
  }

  async publish(event: DomainEvent<any>, options?: EventOptions): Promise<void> {
    this.logger.debug('starting event publication', {
      type: event.type,
      encrypted: !!options?.encrypted,
      compressed: !!options?.compressed,
    });

    await this.tracer.startActiveSpan(
      'packages.events.publisher.sns.publish',
      {
        kind: SpanKind.PRODUCER,
        attributes: {
          'event.type': event.type,
          'aws.region': this.config.getString('AWS_SNS_REGION'),
          'aws.sns.topic_arn': this.config.getString('AWS_SNS_TOPIC_ARN'),
        },
      },
      async span => {
        try {
          if (options?.compressed) {
            await this.tracer.startActiveSpan(
              'packages.events.publisher.sns.compress',
              async compressionSpan => {
                this.logger.debug('compressing event payload', { type: event.type });
                event.options = event.options
                  ? { ...event.options, compressed: true }
                  : { compressed: true };
                event.payload = await this.compactor.compress(event.payload);
                this.logger.debug('event payload compressed successfully', { type: event.type });
                compressionSpan.setStatus({ code: SpanStatusCode.OK });
                compressionSpan.end();
              },
            );
          }

          this.logger.debug('sending event to sns', {
            eventType: event.type,
            topicArn: this.config.getString('AWS_SNS_TOPIC_ARN'),
          });

          const command = new PublishCommand({
            Message: JSON.stringify(event.payload),
            TopicArn: this.config.getString('AWS_SNS_TOPIC_ARN'),
            MessageAttributes: {
              EventType: {
                DataType: 'String',
                StringValue: event.type.toUpperCase(),
              },
              Compressed: {
                DataType: 'String',
                StringValue: options?.compressed ? 'true' : 'false',
              },
              Encrypted: {
                DataType: 'String',
                StringValue: options?.encrypted ? 'true' : 'false',
              },
            },
          });
          const result = await this.tracer.startActiveSpan(
            'packages.events.publisher.sns.send_message',
            {
              attributes: { 'aws.operation': 'Publish', 'aws.service': 'SNS' },
            },
            async sendSpan => {
              const publishResult = await this.client.send(command);
              sendSpan.setAttributes({ 'aws.sns.message_id': publishResult.MessageId });
              sendSpan.setStatus({ code: SpanStatusCode.OK });
              sendSpan.end();
              return publishResult;
            },
          );
          this.logger.info('event published successfully', {
            type: event.type,
            messageId: result.MessageId,
            compressed: !!options?.compressed,
          });
          span.setAttributes({ 'messaging.message.id': result.MessageId });
          span.setStatus({ code: SpanStatusCode.OK });
          span.end();
        } catch (error) {
          span.recordException(error as Error);
          span.setStatus({ code: SpanStatusCode.ERROR, message: (error as Error).message });
          this.logger.error('failed to publish event', error as Error, { type: event.type });
          throw error;
        }
      },
    );
  }
}
