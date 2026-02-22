### Payment Gateway

1. Service Payment
2. Order service

### The Usage of Redis or ioredis
## Reliability & Connection Handling
- ioredis: It was built specifically to handle unstable network conditions. It has a sophisticated auto-reconnect strategy.
- redis: While it has improved significantly in version 4, its reconnection logic is generally more basic. It relies more on the developer to handle "client closed" errors and manual reconnect strategies.

## Pipelining and Scripting
- 
## Cluster and Sentinel Support

const Redis = require('ioredis');

// You don't need to list every node; ioredis will discover the rest
const cluster = new Redis.Cluster([
  { host: '127.0.0.1', port: 7000 },
  { host: '127.0.0.1', port: 7001 }
]);

await cluster.set('user:101', 'John Doe');
const res = await cluster.get('user:101');

## ioredis is the "Queue King"
- If you plan to use BullMQ or any advanced task queue, you must use ioredis. The creator of ioredis is the same developer who built BullMQ. The library is optimized to handle the complex Lua scripts and atomic operations that modern queues require. If you try to use the standard redis library for heavy queue work, you’ll end up writing a lot of the logic (like retries and delay handling) manually.

## Since you are building an e-commerce system with a Redis Cluster, you will eventually run into a famous error: CROSSSLOT Keys in request don't hash to the same slot.
- A Hash Tag is a part of the key wrapped in curly braces. Redis will only look at the content inside the braces to calculate the hash slot.

Without Tags: * user:101:cart -> Hashes the whole string -> Slot 456
user:101:inventory -> Hashes the whole string -> Slot 789
Result: Different slots (Error).
With Tags: * {user:101}:cart -> Hashes only user:101 -> Slot 555
{user:101}:inventory -> Hashes only user:101 -> Slot 555
Result: Same slot! (Success).
