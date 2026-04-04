export class IcacheService {
  constructor() {
    if (new.target === IcacheService) {
      throw new TypeError("Cannot construct IcacheService instances directly");
    }
  }

  async set(key, value, ttl) {
    throw new Error("Method 'set' must be implemented.");
  }

  async get(key) {
    throw new Error("Method 'get' must be implemented.");
  }

  async delete(key) {
    throw new Error("Method 'delete' must be implemented.");
  }

  async scheduleCancellation(orderId, delay) {
    throw new Error("Method 'scheduleCancellation' must be implemented.");
  }
}