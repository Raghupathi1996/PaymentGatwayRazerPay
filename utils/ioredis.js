const { Queue } = require("bullmq");
const ioredis = require("ioredis");

// 1. Establish Redis connection
const connection = new ioredis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: null, // Required for BullMQ
});

// 2. Define the Queue
const orderQueue = new Queue("order-timeout-queue", { connection });

const scheduleCancellation = async (orderId) => {
  await orderQueue.add(
    "cancel-order",
    { orderId },
    { delay: 15 * 60 * 1000 }, // 15 minutes delay
  );
};

module.exports = { scheduleCancellation };
