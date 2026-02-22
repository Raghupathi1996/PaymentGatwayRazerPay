const Cart = require("../model/cart");

// const addToCart = async (userId, productId, quantity) => {
//   if (quantity <= 0) throw new Error("Quantity must be positive");

//   try {
//     // Try to update existing item
//     let cart = await Cart.findOneAndUpdate(
//       { userId, "items.productId": productId },
//       { $inc: { "items.$.quantity": quantity } },
//       { new: true }
//     );

//     // If not found, add new item or create cart
//     if (!cart) {
//       cart = await Cart.findOneAndUpdate(
//         { userId },
//         { $push: { items: { productId, quantity } } },
//         { new: true, upsert: true }
//       );
//     }

//     return cart;
//   } catch (error) {
//     throw new Error(`Failed to add to cart: ${error.message}`);
//   }
// };

// The above code is replaced with the below optimized version
// 1. the above code makes multiple calls to the database. The below code makes only one call.
// 2. The above code fails or misbehaves in concurrent scenarious or in Race condition.
// 3. The below code is atomic and handles concurrency issues.

const addToCart = async (userId, productId, quantity) => {
  try {
    // Validate quantity upfront
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be a positive integer");
    }

    // ONE ATOMIC CALL that handles everything
    const cart = await Cart.findOneAndUpdate(
      { userId }, // 1. Find the document
      [
        // 2. The [] tells MongoDB to use a "Pipeline" update
        {
          $set: {
            items: {
              $cond: {
                // IF: Does the productId exist in the current items array?
                if: { $in: [productId, "$items.productId"] },

                // THEN: Loop through the array and apply conditional quantity logic
                then: {
                  $map: {
                    input: "$items",
                    as: "item",
                    in: {
                      $cond: [
                        { $eq: ["$$item.productId", productId] }, // Match the ID
                        {
                          // Merge existing item with conditional quantity logic
                          $mergeObjects: [
                            "$$item",
                            {
                              quantity: {
                                $cond: [
                                  { $gt: [quantity, 1] }, // if quantity > 1
                                  quantity, // THEN: set to quantity value (replace)
                                  { $add: ["$$item.quantity", quantity] }, // ELSE (quantity == 1): add to existing quantity
                                ],
                              },
                            },
                          ],
                        },
                        "$$item", // Keep other items as they are
                      ],
                    },
                  },
                },

                // ELSE: The product isn't there, so add a new one to the array
                else: {
                  $concatArrays: [
                    { $ifNull: ["$items", []] },
                    [{ productId, quantity }],
                  ],
                },
              },
            },
          },
        },
      ],
      { new: true, upsert: true }, // 3. Create if doesn't exist
    );

    return cart;
  } catch (error) {
    throw new Error(`Failed to add to cart: ${error.message}`);
  }
};

const removeFromCart = async (userId, productId) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { userId },
      {
        $pull: { items: { productId: productId } },
      },
      { new: true },
    );
    return cart;
  } catch (error) {
    throw new Error("Failed to remove from cart: " + error.message);
  }
};

const getCartDetails = async (userId) => {
  // Checkout logic to be implemented
  try {
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      throw new Error("Cart not found for user");
    }
    let totalAmount = 0;
    cart.items.forEach((item) => {
      totalAmount += item.price * item.quantity;
    });
    cart.totalAmount = totalAmount;
    return cart;
  } catch (error) {
    throw new Error("Failed to calculate checkout total: " + error.message);
  }
};

// const updatedCartItem = async ()

module.exports = {
  addToCart,
  removeFromCart,
  getCartDetails,
};
