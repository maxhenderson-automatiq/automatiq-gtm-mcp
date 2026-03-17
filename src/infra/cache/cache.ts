import { LRUCache } from "lru-cache";

export class MemoryCache<T extends object> {
  private readonly cache: LRUCache<string, T>;

  constructor(ttlMs: number, max = 250) {
    this.cache = new LRUCache<string, T>({
      ttl: ttlMs,
      max
    });
  }

  get(key: string): T | undefined {
    return this.cache.get(key);
  }

  set(key: string, value: T): void {
    this.cache.set(key, value);
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }
}
