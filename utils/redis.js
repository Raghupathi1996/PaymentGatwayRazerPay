const Order = require("../models/order.model");
const redis = require("redis");
const client = redis.createClient();

export class RedisService extends IcacheService {
  constructor() {
    this.client = client;
  }

  get = async (key) => {
    return await this.client
  }

  set = async (key, value, ttl) => {
    await this.client.set(key, value, {
      EX: ttl, // Set expiration time in seconds
    });
  };

  delete = async (key) => {
    await this.client.del(key);
  }

  scheduleCancellation = async (orderId) => {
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
}

// module.exports = {
//   InitializeRedis,
//   scheduleCancellation,
// };
