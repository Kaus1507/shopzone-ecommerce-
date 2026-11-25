const mongoose = require('mongoose');

let cachedPromise = null;
let mongoConnected = false;
let loggedFallback = false;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    mongoConnected = true;
    return true;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    mongoConnected = false;
    if (!loggedFallback) {
      loggedFallback = true;
      console.log('MONGODB_URI not set — running with built-in demo store (set MONGODB_URI for persistent MongoDB)');
    }
    return false;
  }

  try {
    if (!cachedPromise) {
      cachedPromise = mongoose.connect(uri, {
        serverSelectionTimeoutMS: 3000,
        socketTimeoutMS: 10000,
      });
    }
    const conn = await cachedPromise;
    mongoConnected = conn.connection.readyState === 1;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return mongoConnected;
  } catch (error) {
    cachedPromise = null;
    mongoConnected = false;
    console.warn(`MongoDB unavailable (${error.message}) — falling back to built-in demo store`);
    return false;
  }
};

const isMongoConnected = () => mongoose.connection.readyState === 1 && mongoConnected;

module.exports = connectDB;
module.exports.isMongoConnected = isMongoConnected;
