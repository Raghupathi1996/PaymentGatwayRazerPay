const Order = require("../models/order.model");
const redis = require("redis");
const client = redis.createClient();

await client.connect();

const scheduleCancellation = async (orderId) => {
  const executionTime = Date.now() + 15 * 60 * 1000; // 15 mins from now

  // ZADD: key, score, value
  await client.zAdd("order_timeouts", {
    score: executionTime,
    value: orderId.toString(),
  });

  console.log(
    `Scheduled cancellation for ${orderId} at ${new Date(executionTime)}`,
  );
};

module.exports = {
  scheduleCancellation,
};
