import Redis from "ioredis";

type MessageHandler = (data: any) => void;

export class RedisPubSub {
  private publisher: Redis;
  private subscriber: Redis;

  constructor(publisher: Redis, subscriber: Redis) {
    this.publisher = publisher;
    this.subscriber = subscriber;
  }

  async publish(channel: string, payload: Record<string, any>) {
    await this.publisher.publish(channel, JSON.stringify(payload));
  }

  subscribe(channel: string, handler: MessageHandler) {
    this.subscriber.subscribe(channel);

    this.subscriber.on("message", (ch, message) => {
      if (ch === channel) {
        handler(JSON.parse(message));
      }
    });
  }
}
