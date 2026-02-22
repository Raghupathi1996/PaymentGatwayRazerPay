const axios = require("axios");
const Razorpay = require("razorpay");
const { readData, writeData } = require("../utils/filesystem");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


// Helper for service-layer usage: create a Razorpay order for a local `order` object
const createRazorpayOrder = async (order) => {
  try {
    // Razorpay expects amount in smallest currency unit (e.g., paise)
    const amountInSubunits = Math.round((order.amount || 0) * 100);
    const options = {
      amount: amountInSubunits,
      currency: process.env.CURRENCY || "INR",
      receipt: order.orderId || String(order._id),
    };

    const rOrder = await razorpay.orders.create(options);
    const orders = readData();
    orders.push(rOrder);
    writeData(orders);
    return rOrder;
  } catch (error) {
    console.error("Error creating Razorpay order for order:", error);
    throw error;
  }
};

// Verifies payment signature -- post payment to update order status at our end
const verifyPaymentSignature = (req, res) => {
  const crypto = require("crypto");
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  const generated_signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  return generated_signature === razorpay_signature;
};

// Fetches payment details from Razorpay

// Fetches the payement gateway URl

module.exports = {
  createRazorpayOrder,
  verifyPaymentSignature,
};
