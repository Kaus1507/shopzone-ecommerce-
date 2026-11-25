const jwt = require('jsonwebtoken');
const { findUserById, getJwtSecret } = require('../services/dataStore');
const { isMongoConnected } = require('../config/db');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided, authorization denied' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    let user = await findUserById(decoded.id);
    if (!user && !isMongoConnected() && decoded.email) {
      // Reconstruct verified user context across stateless serverless containers in demo mode
      user = {
        _id: decoded.id,
        name: decoded.name || 'Shopper',
        email: decoded.email,
        isAdmin: Boolean(decoded.isAdmin),
      };
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found, token invalid' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

const isAdmin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
  }
  next();
};

module.exports = { verifyToken, isAdmin };
