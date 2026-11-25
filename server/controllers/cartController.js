const {
  getUserCart,
  addItemToCart,
  updateCartQuantity,
  removeItemFromCart,
  clearUserCart,
} = require('../services/dataStore');

// @desc    Get user cart (populated)
// @route   GET /api/cart
const getCart = async (req, res, next) => {
  try {
    const cart = await getUserCart(req.user);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const result = await addItemToCart(req.user, productId, Number(quantity) || 1);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }
    res.json({ success: true, data: result.cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity);
    if (!qty || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const result = await updateCartQuantity(req.user, productId, qty);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }
    res.json({ success: true, data: result.cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:productId
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await removeItemFromCart(req.user, req.params.productId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
const clearCart = async (req, res, next) => {
  try {
    await clearUserCart(req.user);
    res.json({ success: true, message: 'Cart cleared', data: [] });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
