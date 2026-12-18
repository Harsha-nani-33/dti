const express = require('express');
const { body, validationResult } = require('express-validator');
const Farmer = require('../models/Farmer');
const User = require('../models/User');
const FarmingRecord = require('../models/FarmingRecord');
const DecomposerUsage = require('../models/DecomposerUsage');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorizeRoles('farmer'));

// GET /api/farmers/profile
router.get('/profile', async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ userId: req.user._id });
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer profile not found.' });
    }

    const records = await FarmingRecord.find({ farmerId: farmer._id }).sort({ applicationDate: -1 });
    const usages = await DecomposerUsage.find({ farmerId: farmer._id }).sort({ applicationDate: -1 });

    const totalRecords = records.length;
    const totalAcresManaged = records.reduce((sum, r) => sum + (r.landAreaAcres || 0), 0);
    const totalPacketsUsed = usages.reduce((sum, u) => sum + (u.packetsUsed || 0), 0);
    const totalEstimatedSavings = records.reduce((sum, r) => sum + (r.estimatedSavings || 0), 0);

    res.json({
      success: true,
      farmer,
      stats: {
        totalRecords,
        totalAcresManaged: Number(totalAcresManaged.toFixed(2)),
        totalPacketsUsed,
        totalEstimatedSavings: Math.round(totalEstimatedSavings),
        decomposerRecordsCount: records.filter((r) => r.residueMethod === 'bio-decomposer').length
      }
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/farmers/profile
router.put(
  '/profile',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('mobile').trim().matches(/^[0-9]{10}$/).withMessage('Valid 10-digit mobile number is required'),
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
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const farmer = await Farmer.findOne({ userId: req.user._id });
      if (!farmer) {
        return res.status(404).json({ success: false, message: 'Farmer profile not found.' });
      }

      const {
        fullName,
        mobile,
        state,
        district,
        village,
        landAreaAcres,
        cropType,
        farmingExperience,
        decomposerAdopted
      } = req.body;

      if (mobile !== farmer.mobile) {
        const duplicate = await Farmer.findOne({ mobile, _id: { $ne: farmer._id } });
        if (duplicate) {
          return res.status(409).json({ success: false, message: 'Mobile number already registered to another account.' });
        }
      }

      farmer.fullName = fullName;
      farmer.mobile = mobile;
      farmer.state = state;
      farmer.district = district;
      farmer.village = village;
      farmer.landAreaAcres = Number(landAreaAcres);
      farmer.cropType = cropType;
      farmer.farmingExperience = Number(farmingExperience);
      if (typeof decomposerAdopted === 'boolean') {
        farmer.decomposerAdopted = decomposerAdopted;
      }

      await farmer.save();

      await User.findByIdAndUpdate(req.user._id, {
        name: fullName,
        mobile
      });

      res.json({
        success: true,
        message: 'Profile updated successfully.',
        farmer
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
