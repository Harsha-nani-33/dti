const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const Admin = require('../models/Admin');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register (Farmer Registration)
router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('mobile').trim().matches(/^[0-9]{10}$/).withMessage('Valid 10-digit mobile number is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email address is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('state').trim().notEmpty().withMessage('State is required'),
    body('district').trim().notEmpty().withMessage('District is required'),
    body('village').trim().notEmpty().withMessage('Village is required'),
    body('landAreaAcres').isFloat({ gt: 0 }).withMessage('Land area must be greater than 0'),
    body('cropType').trim().notEmpty().withMessage('Crop type is required'),
    body('farmingExperience').isFloat({ min: 0 }).withMessage('Farming experience must be 0 or more')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }

      const {
        fullName,
        mobile,
        email,
        password,
        state,
        district,
        village,
        landAreaAcres,
        cropType,
        farmingExperience
      } = req.body;

      const existingUser = await User.findOne({ $or: [{ email }, { mobile }] });
      const existingFarmer = await Farmer.findOne({ $or: [{ email }, { mobile }] });
      if (existingUser || existingFarmer) {
        return res.status(409).json({
          success: false,
          message: 'A farmer account with this email or mobile number already exists.'
        });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const user = await User.create({
        name: fullName,
        email,
        mobile,
        passwordHash,
        role: 'farmer'
      });

      const farmer = await Farmer.create({
        userId: user._id,
        fullName,
        mobile,
        email,
        state,
        district,
        village,
        landAreaAcres: Number(landAreaAcres),
        cropType,
        farmingExperience: Number(farmingExperience),
        decomposerAdopted: false
      });

      const token = generateToken(user);

      res.status(201).json({
        success: true,
        message: 'Farmer registered successfully.',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role
        },
        profile: farmer
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login (Farmer or Admin login)
router.post(
  '/login',
  [
    body('identifier').trim().notEmpty().withMessage('Email or mobile number is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const { identifier, password, role } = req.body;
      const normalized = identifier.trim().toLowerCase();

      const user = await User.findOne({
        $or: [{ email: normalized }, { mobile: identifier.trim() }]
      }).select('+passwordHash');

      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      if (role && user.role !== role) {
        return res.status(403).json({
          success: false,
          message: role === 'admin' ? 'Admin access only. Please use Farmer Login.' : 'Please use the Admin Login portal.'
        });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      let profile = null;
      if (user.role === 'farmer') {
        profile = await Farmer.findOne({ userId: user._id });
      } else if (user.role === 'admin') {
        profile = await Admin.findOne({ userId: user._id });
      }

      const token = generateToken(user);

      res.json({
        success: true,
        message: 'Login successful.',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role
        },
        profile
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me
router.get('/me', protect, async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === 'farmer') {
      profile = await Farmer.findOne({ userId: req.user._id });
    } else if (req.user.role === 'admin') {
      profile = await Admin.findOne({ userId: req.user._id });
    }

    res.json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
        role: req.user.role
      },
      profile
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
