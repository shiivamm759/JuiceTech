import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { mockUsers } from '../controllers/mockStore.js';

const JWT_SECRET = process.env.JWT_SECRET || 'juicetech_super_secret_jwt_key_2026_int252';

/**
 * Protect routes: requires valid JWT in Authorization: Bearer <token>
 */
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Try finding in MongoDB
    try {
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        return next();
      }
    } catch {
      // Fallback mode check below
    }

    // Fallback: check in-memory store
    const mockUser = mockUsers.find((u) => u._id === decoded.id || u.email === decoded.email);
    if (mockUser) {
      req.user = mockUser;
      return next();
    }

    // Default authenticated payload fallback
    req.user = { _id: decoded.id, email: decoded.email, role: decoded.role || 'customer', name: decoded.name || 'User' };
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token is invalid or expired. Please log in again.' });
  }
};

/**
 * Restrict to Admin users only
 */
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied: Requires Admin privileges.' });
  }
};
