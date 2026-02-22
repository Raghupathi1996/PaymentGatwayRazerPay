const {
  getCartDetails,
  addToCart,
  removeFromCart,
  getCartDetails,
} = require("../services/cart.service");

const { createOrder } = require("../services/order.service");
const { createRazorpayOrder } = require("../services/payment.service");

const getCartDetails = async (req, res, next) => {
  // Logic to retrieve orders
  try {
    const cartDetails = await getCartDetails(req.user.id);
    res.status(200).json(cartDetails);
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  // Logic to add item to cart
  try {
    const { productId, quantity } = req.body;
    const updatedCart = await addToCart(req.user.id, productId, quantity);
    res.status(200).json(updatedCart);
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  // Logic to remove item from cart
  try {
    const { productId } = req.body;
    const updatedCart = await removeFromCart(req.user.id, productId);
    res.status(200).json(updatedCart);
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  // Logic to update item quantity in cart
  try {
    const { productId, quantity } = req.body;
    const updatedCart = await addToCart(req.user.id, productId, quantity);
    res.status(200).json(updatedCart);
  } catch (error) {
    next(error);
  }
};

const checkoutCart = async (req, res, next) => {
  // Logic to checkout cart
  try {
    const cartDetails = await getCartDetails(req.user.id);
    req.amount = cartDetails.totalAmount; // Convert to subunits
    const order = await createOrder(req.user.id);
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};
  
module.exports = {
  getCartDetails,
  addToCart,
  removeFromCart,
  updateCartItem,
  checkoutCart,
};
