const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cartController');
const { verifyToken } = require('../middleware/auth');

// All cart routes require authentication
router.use(verifyToken);

// GET /api/cart
router.get('/', getCart);

// POST /api/cart/add
router.post('/add', addToCart);

// PUT /api/cart/update
router.put('/update', updateCartItem);

// DELETE /api/cart/remove/:productId
router.delete('/remove/:productId', removeFromCart);

// DELETE /api/cart/clear
router.delete('/clear', clearCart);

module.exports = router;
