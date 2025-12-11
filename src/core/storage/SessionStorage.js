const { Cart } = require("../../models/Cart");

/**
 * Session Storage - Session-based storage implementation for Cart
 * Handles loading and saving cart data to/from Express session
 */
class SessionStorage {
  /**
   * Storage key for cart in session
   * @type {string}
   */
  static CART_KEY = "cart";

  /**
   * Track all active sessions with carts
   * @type {Map<string, Object>}
   * @private
   */
  _sessions = new Map();

  /**
   * Initialize cart in session if not exists
   * @param {Object} session - Express session object
   * @private
   */
  _init(session) {
    if (!session[SessionStorage.CART_KEY]) {
      session[SessionStorage.CART_KEY] = {
        items: [],
        totalPrice: 0,
        totalItems: 0,
      };
    }
    // Track this session
    if (session.id) {
      this._sessions.set(session.id, session);
    }
  }

  /**
   * Load cart from session
   * @param {Object} session - Express session object
   * @returns {Cart} - Cart model instance
   */
  load(session) {
    this._init(session);
    const data = session[SessionStorage.CART_KEY];
    return Cart.fromObject(data);
  }

  /**
   * Save cart to session
   * @param {Object} session - Express session object
   * @param {Cart} cart - Cart model instance
   */
  save(session, cart) {
    session[SessionStorage.CART_KEY] = cart.toJSON();
    // Track this session
    if (session.id) {
      this._sessions.set(session.id, session);
    }
  }

  /**
   * Clear cart from session (reset to empty)
   * @param {Object} session - Express session object
   */
  clear(session) {
    session[SessionStorage.CART_KEY] = {
      items: [],
      totalPrice: 0,
      totalItems: 0,
    };
  }

  /**
   * Check if cart exists in session
   * @param {Object} session - Express session object
   * @returns {boolean}
   */
  exists(session) {
    return !!session[SessionStorage.CART_KEY];
  }

  /**
   * Destroy cart from session completely
   * @param {Object} session - Express session object
   */
  destroy(session) {
    delete session[SessionStorage.CART_KEY];
    if (session.id) {
      this._sessions.delete(session.id);
    }
  }

  /**
   * Get all tracked sessions
   * @returns {Promise<Object[]>} - Array of session objects
   */
  async getAllSessions() {
    return Array.from(this._sessions.values());
  }
}

module.exports = new SessionStorage();
