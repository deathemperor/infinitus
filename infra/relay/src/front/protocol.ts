// The front Worker bundles this file: nothing here may import Effect or Alchemy.

/** A queue message as plain data, so it can cross to the relay's object. */
export interface QueuedMessage {
  readonly id: string;
  readonly timestamp: Date;
  readonly body: unknown;
  readonly attempts: number;
}

export interface QueuedBatch {
  readonly queue: string;
  readonly messages: ReadonlyArray<QueuedMessage>;
}

export type QueueDecision =
  | { readonly action: "ack" }
  | { readonly action: "retry"; readonly delaySeconds?: number };

/** What the relay's object answers besides `fetch`. Its failures must reject, never resolve. */
export interface RelayObjectCalls {
  readonly runCron: (cron: string, scheduledTime: number) => Promise<void>;
  /** One decision per message, in the batch's order. */
  readonly runQueueBatch: (batch: QueuedBatch) => Promise<ReadonlyArray<QueueDecision>>;
}

/** Settles each message by its decision. One without a decision is retried, never lost. */
export const applyDecisions = (
  messages: ReadonlyArray<Pick<Message, "ack" | "retry">>,
  decisions: ReadonlyArray<QueueDecision>,
) => {
  for (const [index, message] of messages.entries()) {
    const decision = decisions[index];
    if (decision?.action === "ack") message.ack();
    else if (decision?.delaySeconds === undefined) message.retry();
    else message.retry({ delaySeconds: decision.delaySeconds });
  }
};
