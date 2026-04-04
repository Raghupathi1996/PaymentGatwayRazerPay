const startWorker = async () => {
  console.log("Worker started...");

  setInterval(async () => {
    const now = Date.now();

    // 1. Get all orders whose score (timestamp) is <= Now
    // ZRANGEBYSCORE: key, min, max
    const expiredOrders = await client.zRangeByScore("order_timeouts", 0, now);

    for (const orderId of expiredOrders) {
      // 2. Remove the order from the queue first (to prevent double processing)
      const removed = await client.zRem("order_timeouts", orderId);

      if (removed) {
        // 3. Logic to cancel order
        const order = await Order.findById(orderId);
        if (order && order.paymentStatus === "pending") {
          order.paymentStatus = "cancelled";
          await order.save();
          console.log(`Order ${orderId} cancelled by manual worker.`);
        }
      }
    }
  }, 5000); // Check every 5 seconds
};
