const mongoose = require("mongoose");
const Order = require("../model/order");
const { scheduleCancellation } = require("../utils/ioredis");
const { readData, writeData } = require("../utils/filesystem");
const { createRazorpayOrder, createRazorpayOrderForOrder } = require("./payment.service");
const { getCartDetails } = require("./cart.service");

// Ensure Counter model exists for atomic sequence increments
const Counter =
  mongoose.models.Counter ||
  mongoose.model(
    "Counter",
    new mongoose.Schema({ _id: { type: String }, seq: { type: Number, default: 0 } })
  );

const createOrder = async (userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Gather cart details
    const cart = await getCartDetails(userId);
    if (!cart) throw new Error("Cart not found for user");

    // 2. Atomically increment the counter inside the session
    const counter = await Counter.findOneAndUpdate(
      { _id: "orderId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true, session }
    );

    const orderId = String(counter.seq).padStart(8, "0");

    // 3. Build order payload from cart
    const orderPayload = {
      userId: cart.userId,
      orderId,
      items: cart.items,
      amount: cart.totalAmount,
    };

    // 4. Create order document within the same session
    const order = new Order(orderPayload);
    await order.save({ session });

    // 5. Commit transaction
    await session.commitTransaction();
    session.endSession();

    // 6. Post-create work (outside transaction)
    // schedule a delayed cancellation job
    try {
      await scheduleCancellation(order._id);
    } catch (schedErr) {
      // log and continue - scheduling failure shouldn't block order creation
      console.error("Failed to schedule cancellation:", schedErr);
    }

    // create a Razorpay order for this order (non-blocking but awaiting result)
    try {
      // prefer a service helper if available
      if (typeof createRazorpayOrder === "function") {
        const razorpayOrder = await createRazorpayOrder(order);
        // Optionally attach razorpay order id to our order (not persisted here)
        order.razorpayOrderId = razorpayOrder.id;
      }
    } catch (rpErr) {
      console.error("Failed to create Razorpay order:", rpErr);
    }

    return order;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw new Error(`Failed to create order: ${err.message}`);
  }
};

module.exports = {
  createOrder,
};