import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { supabase, isSupabaseReady } from '../config/supabase.js';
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

    // 1. Try finding in Supabase PostgreSQL
    if (isSupabaseReady()) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', decoded.id)
          .maybeSingle();

        if (profile) {
          req.user = {
            _id: profile.id,
            id: profile.id,
            name: profile.name,
            email: profile.email,
            role: profile.role,
            phone: profile.phone,
            address: {
              street: profile.street,
              city: profile.city,
              state: profile.state,
              pincode: profile.pincode,
            },
            walletBalance: Number(profile.wallet_balance),
          };
          return next();
        }
      } catch (err) {
        // Fall through to next providers
      }
    }

    // 2. Try finding in MongoDB
    try {
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        return next();
      }
    } catch {
      // Fallback mode check below
    }

    // 3. Fallback: check in-memory store
    const mockUser = mockUsers.find((u) => u._id === decoded.id || u.email === decoded.email);
    if (mockUser) {
      req.user = mockUser;
      return next();
    }

    // Default authenticated payload fallback
    req.user = {
      _id: decoded.id,
      id: decoded.id,
      email: decoded.email,
      role: decoded.role || 'customer',
      name: decoded.name || 'User',
      walletBalance: 500,
    };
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
