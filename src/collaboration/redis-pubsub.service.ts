import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisPubSubService implements OnModuleInit, OnModuleDestroy {
  private pub: Redis;
  private sub: Redis;
  private handlers = new Map<string, Set<(data: any) => void>>();

  constructor(private config: ConfigService) {}

  onModuleInit() {
    const url = this.config.get('REDIS_URL', 'redis://localhost:6379');
    this.pub = new Redis(url);
    this.sub = new Redis(url);
    this.sub.on('message', (channel, message) => {
      const handlers = this.handlers.get(channel);
      if (handlers) {
        const data = JSON.parse(message);
        handlers.forEach((h) => h(data));
      }
    });
  }

  async publish(channel: string, data: any) {
    await this.pub.publish(channel, JSON.stringify(data));
  }

  async subscribe(channel: string, handler: (data: any) => void) {
    if (!this.handlers.has(channel)) {
      this.handlers.set(channel, new Set());
      await this.sub.subscribe(channel);
    }
    this.handlers.get(channel).add(handler);
  }

  async unsubscribe(channel: string, handler: (data: any) => void) {
    const handlers = this.handlers.get(channel);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        await this.sub.unsubscribe(channel);
        this.handlers.delete(channel);
      }
    }
  }

  onModuleDestroy() {
    this.pub.disconnect();
    this.sub.disconnect();
  }
}
