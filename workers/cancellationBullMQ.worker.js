const { BullMQ } = require("bullmq");
const Order = require("../models/order.model");
const { IcacheService } = require("./cache.interface");
const { IoRedisService } = require("./ioredis");

// Initialize BullMQ Worker
const worker = new BullMQ.Worker(
  "order-timeout-queue",
  async (job) => {
    const { orderId } = job.data;
    console.log(`Processing cancellation for order ${orderId}`);

    try {
      // Fetch the order from the database
      const order = await Order.findById(orderId);
      if (!order) {
        console.warn(`Order ${orderId} not found, skipping cancellation.`);
        return;
      }

      // Only cancel if the order is still pending
      if (order.status === "Pending") {
        order.status = "Cancelled";
        await order.save();
        console.log(`Order ${orderId} cancelled successfully.`);
      } else {
        console.log(`Order ${orderId} is already ${order.status}, skipping cancellation.`);
      }
    } catch (err) {
      console.error(`Error processing cancellation for order ${orderId}:`, err);
      throw err; // Let BullMQ handle retries
    }
  },
  {
    connection: new IoRedisService().client, // Use the same Redis connection
    concurrency: 5, // Process up to 5 jobs in parallel
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully.`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job.id} failed with error:`, err);
});
