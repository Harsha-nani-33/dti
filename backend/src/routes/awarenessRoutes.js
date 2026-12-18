const express = require('express');
const AwarenessContent = require('../models/AwarenessContent');

const router = express.Router();

// GET /api/awareness
router.get('/', async (req, res, next) => {
  try {
    const query = { isPublished: true };
    if (req.query.category && req.query.category !== 'all') {
      query.category = req.query.category;
    }
    const items = await AwarenessContent.find(query).sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
