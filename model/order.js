const mongoose = require("mongoose");
const CartItemSchema = require("./cart").schema.paths.items.schema;

const OrderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  orderId: {
    type: String,
    required: true,
    unique: true,
  },
  items: [CartItemSchema],
  amount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "Completed", "Cancelled"],
    default: "Pending",
    required: true,
  },
});

module.exports = mongoose.model("Order", OrderSchema);
