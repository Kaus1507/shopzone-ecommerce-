const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const connectDB = require('../config/db');
const { isMongoConnected } = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const seedCatalog = require('../data/seedCatalog');

const FALLBACK_SECRET = 'shopzone-dev-jwt-secret-configure-in-env';
let demoBootstrapped = false;
let mongoSeedChecked = false;

const memory = {
  users: [],
  products: [],
  orders: [],
};

const getJwtSecret = () => process.env.JWT_SECRET || FALLBACK_SECRET;

const genId = () => crypto.randomBytes(12).toString('hex');

function ensureMemorySeeded() {
  if (demoBootstrapped) return;
  demoBootstrapped = true;

  const now = new Date();
  memory.products = seedCatalog.map((p, idx) => ({
    ...p,
    createdAt: new Date(now.getTime() - idx * 3600 * 1000).toISOString(),
    updatedAt: now.toISOString(),
  }));

  const demoCustomerHash = bcrypt.hashSync('Shop@123', 10);
  const demoAdminHash = bcrypt.hashSync('Admin@123', 10);

  const customerId = '65f1b0000000000000000001';
  const adminId = '65f1b0000000000000000002';

  memory.users = [
    {
      _id: customerId,
      name: 'Alex Sharma',
      email: 'customer@shopzone.com',
      password: demoCustomerHash,
      isAdmin: false,
      cart: [],
      createdAt: now.toISOString(),
    },
    {
      _id: adminId,
      name: 'ShopZone Admin',
      email: 'admin@shopzone.com',
      password: demoAdminHash,
      isAdmin: true,
      cart: [],
      createdAt: now.toISOString(),
    },
  ];

  memory.orders = [
    {
      _id: '65f1c0000000000000000001',
      user: { _id: customerId, name: 'Alex Sharma', email: 'customer@shopzone.com' },
      items: [
        {
          product: memory.products[0]._id,
          name: memory.products[0].name,
          price: memory.products[0].price,
          quantity: 1,
          image: memory.products[0].images[0],
        },
        {
          product: memory.products[7]._id,
          name: memory.products[7].name,
          price: memory.products[7].price,
          quantity: 1,
          image: memory.products[7].images[0],
        },
      ],
      shippingAddress: {
        street: '42 MG Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        zipCode: '560038',
        country: 'India',
      },
      paymentMethod: 'UPI',
      itemsPrice: 25489,
      shippingPrice: 0,
      taxPrice: 4588,
      totalPrice: 30077,
      isPaid: true,
      paidAt: new Date(now.getTime() - 86400 * 1000 * 2).toISOString(),
      isDelivered: false,
      status: 'shipped',
      createdAt: new Date(now.getTime() - 86400 * 1000 * 3).toISOString(),
    },
  ];
}

async function ensureReady() {
  const connected = await connectDB();
  if (connected) {
    if (!mongoSeedChecked) {
      mongoSeedChecked = true;
      const count = await Product.countDocuments();
      if (count === 0) {
        await Product.insertMany(seedCatalog);
        console.log(`Auto-seeded ${seedCatalog.length} products into MongoDB.`);
      }
    }
    return true;
  }
  ensureMemorySeeded();
  return false;
}

function toUserSummary(u) {
  if (!u) return null;
  return {
    _id: u._id.toString(),
    name: u.name,
    email: u.email,
    isAdmin: Boolean(u.isAdmin),
    createdAt: u.createdAt,
  };
}

// ---------- USERS ----------

async function findUserByEmail(email) {
  await ensureReady();
  const normalized = email.trim().toLowerCase();
  if (isMongoConnected()) {
    return User.findOne({ email: normalized });
  }
  return memory.users.find((u) => u.email === normalized) || null;
}

async function findUserById(id) {
  await ensureReady();
  if (isMongoConnected()) {
    return User.findById(id).select('-password');
  }
  const u = memory.users.find((user) => user._id === String(id));
  return u ? toUserSummary(u) : null;
}

async function createUser({ name, email, password, isAdmin = false }) {
  await ensureReady();
  const normalized = email.trim().toLowerCase();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  if (isMongoConnected()) {
    return User.create({
      name: name.trim(),
      email: normalized,
      password: hashedPassword,
      isAdmin,
    });
  }

  const user = {
    _id: genId(),
    name: name.trim(),
    email: normalized,
    password: hashedPassword,
    isAdmin,
    cart: [],
    createdAt: new Date().toISOString(),
  };
  memory.users.push(user);
  return user;
}

async function updateUserProfile(userId, { name, email, password }) {
  await ensureReady();
  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    if (name) user.name = name.trim();
    if (email) user.email = email.trim().toLowerCase();
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }
    return user.save();
  }

  const user = memory.users.find((u) => u._id === String(userId));
  if (!user) return null;
  if (name) user.name = name.trim();
  if (email) user.email = email.trim().toLowerCase();
  if (password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
  }
  return user;
}

// ---------- PRODUCTS ----------

async function listProducts({ category, search, sort, maxPrice, page = 1, limit = 12 } = {}) {
  await ensureReady();
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 12);

  if (isMongoConnected()) {
    const query = {};
    if (category) query.category = category;
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      query.price = { $lte: Number(maxPrice) };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { 'ratings.average': -1 };

    const skip = (pageNum - 1) * limitNum;
    const total = await Product.countDocuments(query);
    const products = await Product.find(query).sort(sortOption).skip(skip).limit(limitNum);
    const pages = Math.max(1, Math.ceil(total / limitNum));

    return { products, page: pageNum, pages, totalPages: pages, total };
  }

  let items = [...memory.products];
  if (category) {
    items = items.filter((p) => p.category === category);
  }
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    items = items.filter((p) => p.price <= Number(maxPrice));
  }
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }

  if (sort === 'price_asc') items.sort((a, b) => a.price - b.price);
  else if (sort === 'price_desc') items.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') items.sort((a, b) => (b.ratings?.average || 0) - (a.ratings?.average || 0));
  else items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / limitNum));
  const skip = (pageNum - 1) * limitNum;
  const products = items.slice(skip, skip + limitNum);

  return { products, page: pageNum, pages, totalPages: pages, total };
}

async function getAllProductsPlain() {
  await ensureReady();
  if (isMongoConnected()) {
    return Product.find({}).lean();
  }
  return memory.products;
}

async function findProductById(id) {
  await ensureReady();
  if (isMongoConnected()) {
    return Product.findById(id);
  }
  return memory.products.find((p) => p._id === String(id)) || null;
}

async function createProductRecord(data) {
  await ensureReady();
  if (isMongoConnected()) {
    return Product.create(data);
  }
  const now = new Date().toISOString();
  const created = {
    _id: genId(),
    name: data.name,
    description: data.description,
    price: Number(data.price),
    category: data.category,
    brand: data.brand || '',
    stock: Number(data.stock) || 0,
    images: Array.isArray(data.images) ? data.images : [],
    tags: Array.isArray(data.tags) ? data.tags : [],
    bestFor: data.bestFor || '',
    ratings: data.ratings || { average: 4.5, count: 1 },
    createdAt: now,
    updatedAt: now,
  };
  memory.products.unshift(created);
  return created;
}

async function updateProductRecord(id, data) {
  await ensureReady();
  if (isMongoConnected()) {
    return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }
  const idx = memory.products.findIndex((p) => p._id === String(id));
  if (idx === -1) return null;
  memory.products[idx] = {
    ...memory.products[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  return memory.products[idx];
}

async function deleteProductRecord(id) {
  await ensureReady();
  if (isMongoConnected()) {
    return Product.findByIdAndDelete(id);
  }
  const idx = memory.products.findIndex((p) => p._id === String(id));
  if (idx === -1) return null;
  const [removed] = memory.products.splice(idx, 1);
  return removed;
}

// ---------- CART ----------

function populateMemoryCart(user) {
  if (!user) return [];
  return user.cart
    .map((item) => {
      const prod = memory.products.find((p) => p._id === String(item.product));
      if (!prod) return null;
      return {
        _id: item._id || prod._id,
        product: prod,
        quantity: item.quantity,
      };
    })
    .filter(Boolean);
}

function getOrCreateMemoryUser(userContext) {
  let user = memory.users.find((u) => u._id === String(userContext._id));
  if (!user) {
    user = {
      _id: String(userContext._id),
      name: userContext.name || 'Shopper',
      email: userContext.email || 'user@shopzone.com',
      password: '',
      isAdmin: Boolean(userContext.isAdmin),
      cart: [],
      createdAt: new Date().toISOString(),
    };
    memory.users.push(user);
  }
  return user;
}

async function getUserCart(userContext) {
  await ensureReady();
  if (isMongoConnected()) {
    const user = await User.findById(userContext._id).populate('cart.product');
    return user ? user.cart : [];
  }
  const user = getOrCreateMemoryUser(userContext);
  return populateMemoryCart(user);
}

async function addItemToCart(userContext, productId, quantity = 1) {
  await ensureReady();
  const product = await findProductById(productId);
  if (!product) return { error: 'Product not found', status: 404 };
  if (product.stock < quantity) {
    return { error: `Insufficient stock. Only ${product.stock} available.`, status: 400 };
  }

  if (isMongoConnected()) {
    const user = await User.findById(userContext._id);
    const existingItem = user.cart.find((item) => item.product.toString() === String(productId));
    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (product.stock < newQty) {
        return { error: `Insufficient stock. Only ${product.stock} available.`, status: 400 };
      }
      existingItem.quantity = newQty;
    } else {
      user.cart.push({ product: productId, quantity });
    }
    await user.save();
    await user.populate('cart.product');
    return { cart: user.cart };
  }

  const user = getOrCreateMemoryUser(userContext);
  const existing = user.cart.find((item) => String(item.product) === String(productId));
  if (existing) {
    const newQty = existing.quantity + quantity;
    if (product.stock < newQty) {
      return { error: `Insufficient stock. Only ${product.stock} available.`, status: 400 };
    }
    existing.quantity = newQty;
  } else {
    user.cart.push({ _id: genId(), product: String(productId), quantity });
  }
  return { cart: populateMemoryCart(user) };
}

async function updateCartQuantity(userContext, productId, quantity) {
  await ensureReady();
  const product = await findProductById(productId);
  if (!product) return { error: 'Product not found', status: 404 };
  if (product.stock < quantity) {
    return { error: `Insufficient stock. Only ${product.stock} available.`, status: 400 };
  }

  if (isMongoConnected()) {
    const user = await User.findById(userContext._id);
    const cartItem = user.cart.find((item) => item.product.toString() === String(productId));
    if (!cartItem) return { error: 'Item not found in cart', status: 404 };
    cartItem.quantity = quantity;
    await user.save();
    await user.populate('cart.product');
    return { cart: user.cart };
  }

  const user = getOrCreateMemoryUser(userContext);
  const cartItem = user.cart.find((item) => String(item.product) === String(productId));
  if (!cartItem) return { error: 'Item not found in cart', status: 404 };
  cartItem.quantity = quantity;
  return { cart: populateMemoryCart(user) };
}

async function removeItemFromCart(userContext, productId) {
  await ensureReady();
  if (isMongoConnected()) {
    const user = await User.findById(userContext._id);
    user.cart = user.cart.filter((item) => item.product.toString() !== String(productId));
    await user.save();
    await user.populate('cart.product');
    return user.cart;
  }

  const user = getOrCreateMemoryUser(userContext);
  user.cart = user.cart.filter((item) => String(item.product) !== String(productId));
  return populateMemoryCart(user);
}

async function clearUserCart(userContext) {
  await ensureReady();
  if (isMongoConnected()) {
    await User.findByIdAndUpdate(userContext._id, { cart: [] });
    return;
  }
  const user = getOrCreateMemoryUser(userContext);
  user.cart = [];
}

// ---------- ORDERS ----------

async function createOrderRecord(userContext, { items, shippingAddress, paymentMethod, itemsPrice, shippingPrice, taxPrice, totalPrice }) {
  await ensureReady();
  if (isMongoConnected()) {
    const order = await Order.create({
      user: userContext._id,
      items,
      shippingAddress,
      paymentMethod: paymentMethod || 'Credit Card',
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });
    await User.findByIdAndUpdate(userContext._id, { cart: [] });
    return order;
  }

  const user = getOrCreateMemoryUser(userContext);
  user.cart = [];
  const order = {
    _id: genId(),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
    items,
    shippingAddress,
    paymentMethod: paymentMethod || 'Credit Card',
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    isPaid: paymentMethod !== 'Cash on Delivery',
    paidAt: paymentMethod !== 'Cash on Delivery' ? new Date().toISOString() : undefined,
    isDelivered: false,
    status: paymentMethod !== 'Cash on Delivery' ? 'processing' : 'pending',
    createdAt: new Date().toISOString(),
  };
  memory.orders.unshift(order);
  return order;
}

async function getOrdersForUser(userId) {
  await ensureReady();
  if (isMongoConnected()) {
    return Order.find({ user: userId }).sort({ createdAt: -1 });
  }
  return memory.orders
    .filter((o) => String(o.user?._id || o.user) === String(userId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function findOrderById(id) {
  await ensureReady();
  if (isMongoConnected()) {
    return Order.findById(id).populate('user', 'name email');
  }
  return memory.orders.find((o) => o._id === String(id)) || null;
}

async function markOrderPaid(id, userContext) {
  await ensureReady();
  if (isMongoConnected()) {
    const order = await Order.findById(id);
    if (!order) return { error: 'Order not found', status: 404 };
    if (order.user.toString() !== userContext._id.toString() && !userContext.isAdmin) {
      return { error: 'Not authorized', status: 403 };
    }
    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'processing';
    const updated = await order.save();
    return { order: updated };
  }

  const order = memory.orders.find((o) => o._id === String(id));
  if (!order) return { error: 'Order not found', status: 404 };
  const ownerId = String(order.user?._id || order.user);
  if (ownerId !== String(userContext._id) && !userContext.isAdmin) {
    return { error: 'Not authorized', status: 403 };
  }
  order.isPaid = true;
  order.paidAt = new Date().toISOString();
  order.status = 'processing';
  return { order };
}

async function changeOrderStatus(id, status) {
  await ensureReady();
  if (isMongoConnected()) {
    const order = await Order.findById(id).populate('user', 'name email');
    if (!order) return null;
    order.status = status;
    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    return order.save();
  }

  const order = memory.orders.find((o) => o._id === String(id));
  if (!order) return null;
  order.status = status;
  if (status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = new Date().toISOString();
  }
  return order;
}

async function listAllOrders() {
  await ensureReady();
  if (isMongoConnected()) {
    return Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
  }
  return [...memory.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

module.exports = {
  getJwtSecret,
  ensureReady,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile,
  listProducts,
  getAllProductsPlain,
  findProductById,
  createProductRecord,
  updateProductRecord,
  deleteProductRecord,
  getUserCart,
  addItemToCart,
  updateCartQuantity,
  removeItemFromCart,
  clearUserCart,
  createOrderRecord,
  getOrdersForUser,
  findOrderById,
  markOrderPaid,
  changeOrderStatus,
  listAllOrders,
};
