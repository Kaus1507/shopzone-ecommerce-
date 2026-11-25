const {
  createOrderRecord,
  getOrdersForUser,
  findOrderById,
  markOrderPaid,
  changeOrderStatus,
  listAllOrders,
} = require('../services/dataStore');

const TAX_RATE = 0.18;
const FREE_SHIPPING_THRESHOLD = 500;
const SHIPPING_COST = 50;

// @desc    Create new order
// @route   POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items provided' });
    }

    const itemsPrice = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shippingPrice = itemsPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const taxPrice = Math.round(itemsPrice * TAX_RATE);
    const totalPrice = Math.round(itemsPrice + shippingPrice + taxPrice);

    const order = await createOrderRecord(req.user, {
      items,
      shippingAddress,
      paymentMethod: paymentMethod || 'Credit Card',
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user orders
// @route   GET /api/orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await getOrdersForUser(req.user._id);
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await findOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const ownerId = String(order.user?._id || order.user);
    if (ownerId !== String(req.user._id) && !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark order as paid
// @route   PUT /api/orders/:id/pay
const payOrder = async (req, res, next) => {
  try {
    const result = await markOrderPaid(req.params.id, req.user);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }
    res.json({ success: true, data: result.order });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await changeOrderStatus(req.params.id, status);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders/admin/all
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await listAllOrders();
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getMyOrders, getOrderById, payOrder, updateOrderStatus, getAllOrders };
