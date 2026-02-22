// This is clean architecture model for cart management.
// This is a Domian driven design.

// Pros: Highly testable. You can test your updateQuantity logic without even having MongoDB installed.
//  This is favored in Clean Architecture.

// Cons: You have to write "Mappers" to convert your Class into a Database object and vice versa.
// It’s more "boilerplate" code.

class Cart {
  constructor(productId, quantity) {
    this.productId = productId;
    this.quantity = quantity;
  }

  // Getters
  getProductId() {
    return this.productId;
  }

  getQuantity() {
    return this.quantity;
  }

  // Setters
  setProductId(productId) {
    this.productId = productId;
  }

  setQuantity(quantity) {
    this.quantity = quantity;
  }

  // Additional methods
  updateQuantity(newQuantity) {
    if (newQuantity < 0) {
      throw new Error("Quantity cannot be negative");
    }
    this.quantity = newQuantity;
  }
}

module.exports = Cart;
