const { productService } = require("../../services");
const { notFound } = require("../notfound-controller");

/**
 * List all products in admin panel
 */
const listProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.render("admin/list-product", {
      pageTitle: "Admin Products",
      products,
      path: "/admin/products",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Show product detail in admin panel
 */
const getProductDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);

    if (!product) {
      return notFound(req, res, next);
    }

    res.render("admin/product-detail", {
      pageTitle: product.title,
      product,
      path: "/admin/products",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Show add product form
 */
const getAddProduct = (req, res, next) => {
  res.render("admin/add-product", {
    pageTitle: "Add Product",
    path: "/admin/add-product",
    editing: false,
    product: null,
    suggestions: productService.getProductSuggestions(),
  });
};

/**
 * Create new product
 */
const postAddProduct = async (req, res, next) => {
  try {
    const { title, price, description, imageUrl, count } = req.body;
    await productService.createOrIncrement({
      title,
      price,
      description,
      imageUrl,
      count,
    });
    res.redirect("/admin/products");
  } catch (err) {
    next(err);
  }
};

/**
 * Show edit product form
 */
const getEditProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);

    if (!product) {
      return notFound(req, res, next);
    }

    res.render("admin/edit-product", {
      pageTitle: "Edit Product",
      path: "/admin/products",
      editing: true,
      product,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update existing product
 */
const postEditProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, price, description, imageUrl, count } = req.body;

    const product = await productService.updateProduct(id, {
      title,
      price,
      description,
      imageUrl,
      count,
    });

    if (!product) {
      return notFound(req, res, next);
    }

    res.redirect("/admin/products");
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a product
 */
const postDeleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await productService.deleteProduct(id);

    if (!deleted) {
      return notFound(req, res, next);
    }

    res.redirect("/admin/products");
  } catch (err) {
    next(err);
  }
};

/**
 * Remove all products
 */
const clearProducts = async (req, res, next) => {
  try {
    await productService.deleteAllProducts();
    console.log("All products cleared");
    res.redirect("/admin/products");
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listProducts,
  getProductDetail,
  getAddProduct,
  postAddProduct,
  getEditProduct,
  postEditProduct,
  postDeleteProduct,
  clearProducts,
};
