const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user || user.isDeleted) return res.status(401).json({ message: 'Unauthorized' });
      req.user = user;
      next();
    } catch (err) {
      console.error(err);
      return res.status(401).json({ message: 'Token invalid/expired' });
    }
  } else {
    return res.status(401).json({ message: 'No token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') return next();
  return res.status(403).json({ message: 'Requires admin role' });
};

module.exports = { protect, admin };
