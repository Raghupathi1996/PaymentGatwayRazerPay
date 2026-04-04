const { Queue } = require("bullmq");
const ioredis = require("ioredis");

// 1. Establish Redis connection
const connection = new ioredis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: null, // Required for BullMQ
  password: process.env.REDIS_PASSWORD,
});

// 2. Define the Queue
const orderQueue = new Queue("order-timeout-queue", { connection });


export class IoRedisService extends IcacheService {
  constructor() {
    super();
    this.client = connection;
  }

  get = async (key) => {
    return await this.client.get(key);
  };

  set = async (key, value, ttl) => {
    await this.client.set(key, value, "EX", ttl); // Set expiration time in seconds
  };

  delete = async (key) => {
    await this.client.del(key);
  };

  scheduleCancellation = async (orderId) => {
  await orderQueue.add(
    "cancel-order", // Job name
    { orderId }, // Job payload
    { delay: 15 * 60 * 1000, // 15 minutes delay
      attempts: 3,  // Retry up to 3 times on failure
      backoff: {
        type: 'exponential',  // Wait longer between each retry
        delay: 1000,          // Initial delay: 1s, 2s, 4s
      },
    }, 
  );
};

// module.exports = { scheduleCancellation };
