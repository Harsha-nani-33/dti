const express = require('express');
const { body, validationResult } = require('express-validator');
const ContactMessage = require('../models/ContactMessage');

const router = express.Router();

// POST /api/contact
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().isLength({ min: 5 }).withMessage('Message must be at least 5 characters')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const { name, email, mobile = '', subject, message } = req.body;
      const contact = await ContactMessage.create({
        name,
        email,
        mobile,
        subject,
        message
      });

      res.status(201).json({
        success: true,
        message: 'Your message has been submitted successfully.',
        contact
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
