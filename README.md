# Node Events Library

A clean architecture event management library for Node.js applications. This library provides a simple, clean API for publishing and handling domain events following clean architecture principles and interface segregation.

## Features

- 🏗️ **Clean Architecture**: Follows clean architecture principles with clear separation of concerns
- 🔌 **Interface-Based**: All components are defined by interfaces, making them easily replaceable
- 📡 **AWS SNS Integration**: Built-in AWS SNS publisher for cloud-native event publishing
- 🗜️ **Compression Support**: Optional event payload compression using the Hostedenv compactor
- 🔐 **Encryption Support**: Optional event payload encryption for sensitive data
- 📊 **Telemetry Integration**: Built-in support for logging and distributed tracing
- 🎯 **Type-Safe**: Full TypeScript support with generic event types
- 🚀 **High Performance**: Optimized for high-throughput event publishing

## Installation

```bash
npm install @hostedenv/lib_node-events
# or
yarn add @hostedenv/lib_node-events
# or
pnpm add @hostedenv/lib_node-events
```

## Dependencies

This library requires the following peer dependencies:

- `@hostedenv/lib_node-logger`: For logging
- `@hostedenv/lib_node-telemetry`: For telemetry and tracing
- `@hostedenv/lib_node-config`: For configuration management
- `@hostedenv/compactor`: For event payload compression
- `@aws-sdk/client-sns`: For AWS SNS integration

## Quick Start

```typescript
import { SNSPublisher, IPublisher, IDomainEvent } from '@hostedenv/lib_node-events';
import { logger } from './your-logger';
import { config } from './your-config';
import { compactor } from './your-compactor';

// Create an SNS publisher
const publisher: IPublisher = new SNSPublisher(logger, config, compactor);

// Define a domain event
const userCreatedEvent: IDomainEvent<{ userId: string; email: string }> = {
  type: 'user.created',
  payload: {
    userId: '123',
    email: 'user@example.com'
  },
  toString: () => JSON.stringify(this),
  toObject: () => ({ type: this.type, payload: this.payload })
};

// Publish the event
await publisher.publish(userCreatedEvent, {
  compressed: true,
  encrypted: false
});
```

## Core Concepts

### Domain Events

Domain events represent something that has happened in your domain. They are defined using the `IDomainEvent` interface:

```typescript
import { IDomainEvent, DomainEvent } from '@hostedenv/lib_node-events';

// Type-safe event definition
interface UserCreatedPayload {
  userId: string;
  email: string;
  createdAt: Date;
}

const event: IDomainEvent<UserCreatedPayload> = {
  type: 'user.created',
  payload: {
    userId: '123',
    email: 'user@example.com',
    createdAt: new Date()
  },
  encrypted: false,
  compressed: true,
  toString: () => JSON.stringify({ type: event.type, payload: event.payload }),
  toObject: () => ({ type: event.type, payload: event.payload })
};
```

### Publishers

Publishers are responsible for sending events to external systems. The library provides an AWS SNS implementation:

```typescript
import { SNSPublisher, EventOptions } from '@hostedenv/lib_node-events';

// Create SNS publisher
const snsPublisher = new SNSPublisher(logger, config, compactor);

// Publish with options
const options: EventOptions = {
  compressed: true,  // Compress the payload
  encrypted: false   // Don't encrypt the payload
};

await snsPublisher.publish(event, options);
```

### Event Handlers

Event handlers process incoming events. Implement the `IDomainEventHandler` interface:

```typescript
import { IDomainEventHandler, IDomainEvent } from '@hostedenv/lib_node-events';

class UserCreatedHandler implements IDomainEventHandler {
  readonly events = ['user.created', 'user.updated'];

  async handle(event: IDomainEvent<any>): Promise<void> {
    switch (event.type) {
      case 'user.created':
        await this.handleUserCreated(event);
        break;
      case 'user.updated':
        await this.handleUserUpdated(event);
        break;
    }
  }

  private async handleUserCreated(event: IDomainEvent<UserCreatedPayload>): Promise<void> {
    // Handle user creation logic
    console.log(`New user created: ${event.payload.email}`);
  }

  private async handleUserUpdated(event: IDomainEvent<any>): Promise<void> {
    // Handle user update logic
  }
}
```

## Configuration

The SNS publisher requires the following environment variables:

```bash
# AWS Configuration
AWS_SNS_REGION=us-east-1
AWS_SNS_ENDPOINT=https://sns.us-east-1.amazonaws.com  # Optional for local development
AWS_SNS_TOPIC_ARN=arn:aws:sns:us-east-1:123456789012:your-topic

# Application Configuration (used by telemetry)
APP_NAME=your-app-name
APP_VERSION=1.0.0
```

## Advanced Usage

### Custom Publishers

You can implement your own publishers by implementing the `IPublisher` interface:

```typescript
import { IPublisher, IDomainEvent, EventOptions } from '@hostedenv/lib_node-events';

class CustomPublisher implements IPublisher {
  async publish(event: IDomainEvent<any>, options?: EventOptions): Promise<void> {
    // Your custom publishing logic
    console.log(`Publishing event: ${event.type}`);
    
    if (options?.compressed) {
      // Handle compression
    }
    
    if (options?.encrypted) {
      // Handle encryption
    }
  }
}
```

### Event Compression and Encryption

The library supports optional compression and encryption of event payloads:

```typescript
// Publish with compression only
await publisher.publish(event, { compressed: true });

// Publish with encryption only
await publisher.publish(event, { encrypted: true });

// Publish with both compression and encryption
await publisher.publish(event, { 
  compressed: true, 
  encrypted: true 
});
```

## Error Handling

All publisher methods are async and will throw errors that should be handled appropriately:

```typescript
try {
  await publisher.publish(event);
} catch (error) {
  logger.error('Failed to publish event', { 
    eventType: event.type, 
    error: error.message 
  });
  // Handle the error appropriately
}
```

## Telemetry and Logging

The library automatically creates telemetry spans for event publishing operations and logs important events. Make sure your logger and telemetry providers are properly configured.

## License

SEE LICENSE IN LICENSE

## Contributing

This library is part of the Hostedenv.io ecosystem. Please follow the established coding standards and include tests for any new functionality.
