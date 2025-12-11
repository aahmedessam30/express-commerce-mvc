const { productService } = require("../../services");

/**
 * GET /
 * Home page - show all products
 */
const getHome = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.render("shop/index", {
      pageTitle: "Welcome to Shop",
      products,
      path: "/",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /products
 * Products listing page
 */
const getProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.render("shop/product-list", {
      pageTitle: "All Products",
      products,
      path: "/products",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /products/:productId
 * Single product detail page
 */
const getProductById = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await productService.getProductById(productId);

    if (!product) {
      return res.status(404).render("404", {
        pageTitle: "Product Not Found",
        path: "",
      });
    }

    res.render("shop/product-detail", {
      pageTitle: product.title,
      product,
      path: "/products",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHome,
  getProducts,
  getProductById,
};
