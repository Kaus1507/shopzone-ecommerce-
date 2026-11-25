const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  payOrder,
  updateOrderStatus,
  getAllOrders,
} = require('../controllers/orderController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// All order routes require authentication
router.use(verifyToken);

// GET /api/orders/admin/all  (admin) — must be before /:id
router.get('/admin/all', isAdmin, getAllOrders);

// GET /api/orders
router.get('/', getMyOrders);

// POST /api/orders
router.post('/', createOrder);

// GET /api/orders/:id
router.get('/:id', getOrderById);

// PUT /api/orders/:id/pay
router.put('/:id/pay', payOrder);

// PUT /api/orders/:id/status (admin)
router.put('/:id/status', isAdmin, updateOrderStatus);

module.exports = router;
