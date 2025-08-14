import { DomainEvent } from './IEvent';

export type EventOptions = {
  encrypted?: boolean;
  compressed?: boolean;
};

export interface IPublisher {
  publish(event: DomainEvent<any>, options?: EventOptions): Promise<void>;
}
