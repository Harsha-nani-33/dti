const express = require('express');
const { body, validationResult } = require('express-validator');
const Farmer = require('../models/Farmer');
const DecomposerUsage = require('../models/DecomposerUsage');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorizeRoles('farmer'));

// GET /api/decomposer
router.get('/', async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ userId: req.user._id });
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer profile not found.' });
    }

    const usages = await DecomposerUsage.find({ farmerId: farmer._id }).sort({ applicationDate: -1, createdAt: -1 });
    const totalPackets = usages.reduce((sum, u) => sum + (u.packetsUsed || 0), 0);
    const totalArea = usages.reduce((sum, u) => sum + (u.areaCoveredAcres || 0), 0);

    res.json({
      success: true,
      usages,
      summary: {
        totalEntries: usages.length,
        totalPackets,
        totalArea: Number(totalArea.toFixed(2))
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/decomposer
router.post(
  '/',
  [
    body('packetsUsed').isFloat({ min: 0 }).withMessage('Packets used must be 0 or more'),
    body('areaCoveredAcres').isFloat({ gt: 0 }).withMessage('Area covered must be greater than 0'),
    body('preparationMethod').isIn(['packet', 'homemade']).withMessage('Invalid preparation method')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const farmer = await Farmer.findOne({ userId: req.user._id });
      if (!farmer) {
        return res.status(404).json({ success: false, message: 'Farmer profile not found.' });
      }

      const {
        packetsUsed,
        areaCoveredAcres,
        preparationMethod,
        applicationDate,
        decompositionDays = 20,
        soilMoistureObserved = 'improved',
        remarks = ''
      } = req.body;

      const usage = await DecomposerUsage.create({
        farmerId: farmer._id,
        userId: req.user._id,
        packetsUsed: Number(packetsUsed),
        areaCoveredAcres: Number(areaCoveredAcres),
        preparationMethod,
        applicationDate: applicationDate ? new Date(applicationDate) : new Date(),
        decompositionDays: Number(decompositionDays),
        soilMoistureObserved,
        remarks
      });

      if (!farmer.decomposerAdopted) {
        farmer.decomposerAdopted = true;
        await farmer.save();
      }

      res.status(201).json({
        success: true,
        message: 'Decomposer usage logged successfully.',
        usage
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/decomposer/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const usage = await DecomposerUsage.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!usage) {
      return res.status(404).json({ success: false, message: 'Usage entry not found.' });
    }
    res.json({ success: true, message: 'Usage entry deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
