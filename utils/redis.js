const Order = require("../models/order.model");
const redis = require("redis");
const client = redis.createClient();


const InitializeRedis = async () => {
  try {
    await client.connect();
    console.log("Connected to Redis successfully");
  } catch (error) {
    console.error("Error connecting to Redis:", error);
  }
}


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
  InitializeRedis,
  scheduleCancellation,
};
