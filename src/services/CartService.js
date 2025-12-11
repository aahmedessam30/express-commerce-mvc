const { Cart } = require("../models");
const { SessionStorage } = require("../core");
const { productRepository } = require("../repositories");

class CartService {
  /**
   * Recalculate cart totals (items count and total price)
   * @private
   * @param {Cart} cart - Cart instance to recalculate
   * @returns {Cart} - Updated cart instance
   */
  _recalculate(cart) {
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalPrice = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return cart;
  }

  /**
   * Load cart from session
   * @param {Object} session - Express session object
   * @returns {Cart}
   */
  loadCart(session) {
    return SessionStorage.load(session);
  }

  /**
   * Save cart to session
   * @param {Object} session - Express session object
   * @param {Cart} cart - Cart instance
   */
  saveCart(session, cart) {
    SessionStorage.save(session, cart);
  }

  /**
   * Get cart data for rendering
   * @param {Object} session
   * @returns {Object}
   */
  getCartData(session) {
    const cart = SessionStorage.load(session);
    return cart.toJSON();
  }

  /**
   * Add product to cart by product ID
   * @param {Object} session
   * @param {number} productId
   * @param {number} quantity
   * @returns {Promise<{success: boolean, error: string|null}>}
   */
  async addToCart(session, productId, quantity = 1) {
    const product = await productRepository.findById(productId);

    if (!product) {
      return { success: false, error: "Product not found" };
    }

    const cart = SessionStorage.load(session);
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId === product.id
    );

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId: product.id,
        title: product.title,
        price: parseFloat(product.price),
        imageUrl: product.imageUrl,
        quantity,
      });
    }

    this._recalculate(cart);
    SessionStorage.save(session, cart);

    return { success: true, error: null };
  }

  /**
   * Add product directly to cart (when product is already loaded)
   * @param {Cart} cart - Cart instance
   * @param {Object} product - Product object
   * @param {number} quantity
   * @returns {Cart} - Updated cart
   */
  addItem(cart, product, quantity = 1) {
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId === product.id
    );

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId: product.id,
        title: product.title,
        price: parseFloat(product.price),
        imageUrl: product.imageUrl,
        quantity,
      });
    }

    return this._recalculate(cart);
  }

  /**
   * Remove item from cart by product ID
   * @param {Cart} cart - Cart instance
   * @param {number} productId
   * @returns {Cart} - Updated cart
   */
  removeItem(cart, productId) {
    cart.items = cart.items.filter(
      (item) => item.productId !== parseInt(productId)
    );
    return this._recalculate(cart);
  }

  /**
   * Remove item from cart (session-based)
   * @param {Object} session
   * @param {number} productId
   */
  removeFromCart(session, productId) {
    const cart = SessionStorage.load(session);
    this.removeItem(cart, productId);
    SessionStorage.save(session, cart);
  }

  /**
   * Update item quantity in cart
   * @param {Cart} cart - Cart instance
   * @param {number} productId
   * @param {number} quantity
   * @returns {Cart} - Updated cart
   */
  updateQuantity(cart, productId, quantity) {
    const parsedQuantity = parseInt(quantity);
    const parsedProductId = parseInt(productId);

    if (parsedQuantity <= 0) {
      return this.removeItem(cart, parsedProductId);
    }

    const item = cart.items.find((item) => item.productId === parsedProductId);
    if (item) {
      item.quantity = parsedQuantity;
    }

    return this._recalculate(cart);
  }

  /**
   * Update item quantity in cart (session-based)
   * @param {Object} session
   * @param {number} productId
   * @param {number} quantity
   */
  updateCartItemQuantity(session, productId, quantity) {
    const cart = SessionStorage.load(session);
    this.updateQuantity(cart, productId, quantity);
    SessionStorage.save(session, cart);
  }

  /**
   * Clear all items from cart
   * @param {Object} session
   */
  clearCart(session) {
    SessionStorage.clear(session);
  }

  /**
   * Check if cart is empty
   * @param {Object} session
   * @returns {boolean}
   */
  isCartEmpty(session) {
    const cart = SessionStorage.load(session);
    return cart.items.length === 0;
  }

  /**
   * Check if a cart instance is empty
   * @param {Cart} cart
   * @returns {boolean}
   */
  isEmpty(cart) {
    return cart.items.length === 0;
  }

  /**
   * Get cart items formatted for order creation
   * @param {Object} session
   * @returns {Object} - { items, totalPrice }
   */
  getCartForOrder(session) {
    const cart = SessionStorage.load(session);
    return this.getOrderItems(cart);
  }

  /**
   * Get order items from cart instance
   * @param {Cart} cart
   * @returns {Object} - { items, totalPrice }
   */
  getOrderItems(cart) {
    const orderItems = cart.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      imageUrl: item.imageUrl,
    }));

    return {
      items: orderItems,
      totalPrice: cart.totalPrice,
    };
  }

  /**
   * Get cart summary (item count and total)
   * @param {Object} session
   * @returns {Object}
   */
  getCartSummary(session) {
    const cart = SessionStorage.load(session);
    return {
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
    };
  }

  /**
   * Remove a specific product from all active carts
   * @param {number} productId
   */
  async removeProductFromAllCarts(productId) {
    const allSessions = await SessionStorage.getAllSessions();

    for (const session of allSessions) {
      const cart = SessionStorage.load(session);
      const initialItemCount = cart.items.length;
      cart.items = cart.items.filter(
        (item) => item.productId !== parseInt(productId)
      );

      if (cart.items.length !== initialItemCount) {
        this._recalculate(cart);
        SessionStorage.save(session, cart);
      }
    }
  }

  /**
   * Remove all products from all active carts
   */
  async removeAllProductsFromAllCarts() {
    const allSessions = await SessionStorage.getAllSessions();

    for (const session of allSessions) {
      const cart = SessionStorage.load(session);
      cart.items = [];
      this._recalculate(cart);
      SessionStorage.save(session, cart);
    }
  }
}

module.exports = new CartService();
