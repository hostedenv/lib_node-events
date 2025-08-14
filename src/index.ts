// Exporting the core functionality of the event system

// Core interfaces
export { IPublisher, EventOptions } from './domain/interfaces/IPublisher';
export { DomainEvent, IDomainEvent, IDomainEventHandler } from './domain/interfaces/IEvent';

// Concrete implementations (for advanced usage)
export { SNSPublisher } from './infrastructure/publisher/sns';
