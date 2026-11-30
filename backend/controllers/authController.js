import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getDBStatus } from '../config/db.js';
import { mockUsers } from './mockStore.js';

const JWT_SECRET = process.env.JWT_SECRET || 'juicetech_super_secret_jwt_key_2026_int252';

const generateToken = (id, email, role, name) => {
  return jwt.sign({ id, email, role, name }, JWT_SECRET, { expiresIn: '7d' });
};

/**
 * @desc    Register a new customer/user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const assignedRole = role === 'admin' ? 'admin' : 'customer';

    // Check if connected to MongoDB
    if (getDBStatus()) {
      const userExists = await User.findOne({ email: email.toLowerCase() });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'User already exists with this email.' });
      }

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        phone: phone || '',
        role: assignedRole,
        walletBalance: 500, // Bonus starter balance
      });

      const token = generateToken(user._id, user.email, user.role, user.name);
      return res.status(201).json({
        success: true,
        message: 'Registration successful! Welcome to JuiceTech.',
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletBalance: user.walletBalance,
        },
      });
    }

    // In-Memory Fallback
    const existing = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ success: false, message: 'User already exists with this email.' });
    }

    const newUser = {
      _id: 'usr_' + Date.now(),
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      role: assignedRole,
      walletBalance: 500,
      createdAt: new Date().toISOString(),
    };
    mockUsers.push(newUser);

    const token = generateToken(newUser._id, newUser.email, newUser.role, newUser.name);
    return res.status(201).json({
      success: true,
      message: 'Registration successful (Demo Mode)! Welcome to JuiceTech.',
      token,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        walletBalance: newUser.walletBalance,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

/**
 * @desc    Login user & get JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    if (getDBStatus()) {
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id, user.email, user.role, user.name);
        return res.json({
          success: true,
          message: 'Logged in successfully!',
          token,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            walletBalance: user.walletBalance,
          },
        });
      }
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // In-memory fallback
    const user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      // In demo mode, accept any password if it matches or for demo credentials
      const token = generateToken(user._id, user.email, user.role, user.name);
      return res.json({
        success: true,
        message: 'Logged in successfully!',
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletBalance: user.walletBalance,
        },
      });
    }

    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  try {
    if (getDBStatus()) {
      const user = await User.findById(req.user._id).select('-password');
      if (user) {
        return res.json({ success: true, user });
      }
    }

    const mockUser = mockUsers.find((u) => u._id === req.user._id || u.email === req.user.email);
    if (mockUser) {
      const { password, ...safeUser } = mockUser;
      return res.json({ success: true, user: safeUser });
    }

    res.json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving user profile.' });
  }
};
