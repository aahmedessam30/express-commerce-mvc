const { cartService, orderService } = require("../../services");

/**
 * GET /cart
 * Display cart page
 */
const getCart = (req, res, next) => {
  const cart = cartService.getCartData(req.session);
  res.render("shop/cart", {
    pageTitle: "Your Cart",
    path: "/cart",
    cart,
  });
};

/**
 * POST /cart/add-item
 * Add item to cart
 */
const postAddToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const result = await cartService.addToCart(
      req.session,
      parseInt(productId)
    );

    if (!result.success) {
      return res.status(404).redirect("/");
    }

    res.redirect("/cart");
  } catch (err) {
    next(err);
  }
};

/**
 * POST /cart/remove-item
 * Remove item from cart
 */
const postRemoveFromCart = (req, res, next) => {
  try {
    const { productId } = req.body;
    cartService.removeFromCart(req.session, productId);
    res.redirect("/cart");
  } catch (err) {
    next(err);
  }
};

/**
 * POST /cart/update-item
 * Update item quantity in cart
 */
const postUpdateCartItem = (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    cartService.updateCartItemQuantity(req.session, productId, quantity);
    res.redirect("/cart");
  } catch (err) {
    next(err);
  }
};

/**
 * POST /cart/clear
 * Clear all items from cart
 */
const postClearCart = (req, res, next) => {
  cartService.clearCart(req.session);
  res.redirect("/cart");
};

/**
 * GET /checkout
 * Display checkout page
 */
const getCheckout = (req, res, next) => {
  if (cartService.isCartEmpty(req.session)) {
    return res.redirect("/cart");
  }

  const cart = cartService.getCartData(req.session);
  res.render("shop/checkout", {
    pageTitle: "Checkout",
    path: "/checkout",
    cart,
  });
};

/**
 * POST /checkout
 * Process checkout - create order and clear cart
 */
const postCheckout = async (req, res, next) => {
  try {
    const { name, email, address, phone, payment } = req.body;

    const cartData = cartService.getCartForOrder(req.session);
    const shippingInfo = { name, email, phone: phone || "", address };
    const order = await orderService.createOrderFromCart(
      cartData,
      shippingInfo,
      payment || "cod"
    );

    cartService.clearCart(req.session);

    res.render("shop/order-success", {
      pageTitle: "Order Successful",
      path: "/checkout",
      orderId: order.id,
      orderDetails: shippingInfo,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCart,
  postAddToCart,
  postRemoveFromCart,
  postUpdateCartItem,
  postClearCart,
  getCheckout,
  postCheckout,
};
