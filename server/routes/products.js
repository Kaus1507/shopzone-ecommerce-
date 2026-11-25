const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// GET /api/products
router.get('/', getProducts);

// GET /api/products/:id
router.get('/:id', getProduct);

// POST /api/products (admin)
router.post('/', verifyToken, isAdmin, createProduct);

// PUT /api/products/:id (admin)
router.put('/:id', verifyToken, isAdmin, updateProduct);

// DELETE /api/products/:id (admin)
router.delete('/:id', verifyToken, isAdmin, deleteProduct);

module.exports = router;
