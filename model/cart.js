// The Active Record model for a Shopping Cart in an e-commerce application

const mongoose = require("mongoose");

// 1. Sub-Schema for individual items in the cart
const CartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product", // Links to your Product model
    required: [true, "Product ID is required"],
  },
  name: String,
  price: { type: Number, required: true },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity cannot be less than 1"],
  },
});

// 2. Main Cart Schema
const CartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One user = One active cart
    },
    items: [CartItemSchema], // Array of items
    totalAmount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
); // Automatically adds createdAt and updatedAt

module.exports = {
  Cart: mongoose.model("Cart", CartSchema),
  CartItemSchema,
};
