export type DomainEvent<T> = {
  type: string;
  payload: T;
  options?: {
    encrypted?: boolean;
    compressed?: boolean;
  };
};

export interface IDomainEvent<T> {
  type: string;
  payload: T;
  options?: {
    encrypted?: boolean;
    compressed?: boolean;
  };
  toString(): string;
  toObject(): DomainEvent<T>;
}

export interface IDomainEventHandler {
  readonly events: string[];
  handle(event: IDomainEvent<any>): Promise<void>;
}
