const express = require('express');
const { body, validationResult } = require('express-validator');
const Feedback = require('../models/Feedback');
const Farmer = require('../models/Farmer');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/feedback
router.post(
  '/',
  optionalAuth,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('message').trim().isLength({ min: 5 }).withMessage('Feedback message must be at least 5 characters')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const { name, email, village = '', rating, category = 'decomposer-method', message } = req.body;
      let farmerId = null;
      if (req.user && req.user.role === 'farmer') {
        const farmer = await Farmer.findOne({ userId: req.user._id });
        if (farmer) farmerId = farmer._id;
      }

      const feedback = await Feedback.create({
        userId: req.user ? req.user._id : null,
        farmerId,
        name,
        email,
        village,
        rating: Number(rating),
        category,
        message
      });

      res.status(201).json({
        success: true,
        message: 'Thank you! Your feedback has been saved.',
        feedback
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/feedback/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, feedbacks });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
