# @hostedenv/lib_node-events

Amazon SNS publisher for Hostedenv Node services.

Prefer `@aws-sdk/client-sns` directly for new services. This library does not implement CloudEvents yet.

## Install

```bash
npm install @hostedenv/lib_node-events --registry=https://npm.pkg.github.com
```

## Usage

```ts
const publisher = new SNSPublisher(logger, config, compactor);
await publisher.publish({ type: 'user.created', payload: { id: '1' } });
```

Required config: `AWS_SNS_REGION`, `AWS_SNS_TOPIC_ARN`. `AWS_SNS_ENDPOINT` is optional and is passed to the SNS client when set.

`publish` does not mutate the caller event. Compression is optional. Encryption is not implemented; `encrypted: true` is rejected.

## License

MIT. See [LICENSE](LICENSE).
