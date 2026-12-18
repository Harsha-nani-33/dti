const express = require('express');
const { body, validationResult } = require('express-validator');
const Farmer = require('../models/Farmer');
const FarmingRecord = require('../models/FarmingRecord');
const DecomposerUsage = require('../models/DecomposerUsage');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorizeRoles('farmer'));

// GET /api/records
router.get('/', async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ userId: req.user._id });
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer profile not found.' });
    }

    const query = { farmerId: farmer._id };
    if (req.query.season && req.query.season !== 'all') {
      query.season = req.query.season;
    }
    if (req.query.residueMethod && req.query.residueMethod !== 'all') {
      query.residueMethod = req.query.residueMethod;
    }
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [{ cropType: regex }, { notes: regex }, { season: regex }];
    }

    const records = await FarmingRecord.find(query).sort({ applicationDate: -1, createdAt: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
});

// POST /api/records
router.post(
  '/',
  [
    body('cropType').trim().notEmpty().withMessage('Crop type is required'),
    body('landAreaAcres').isFloat({ gt: 0 }).withMessage('Land area must be greater than 0'),
    body('residueMethod').isIn(['bio-decomposer', 'burning', 'other']).withMessage('Invalid residue method'),
    body('season').optional().isIn(['Kharif', 'Rabi', 'Zaid'])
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
        season = 'Kharif',
        cropType,
        landAreaAcres,
        residueMethod,
        decomposerPacketsUsed,
        preparationMethod = 'packet',
        postBurningCostEstimate = 5000,
        decomposerCostPerAcre = 50,
        status = 'applied',
        applicationDate,
        notes = ''
      } = req.body;

      const area = Number(landAreaAcres);
      const packets =
        residueMethod === 'bio-decomposer'
          ? Number(decomposerPacketsUsed !== undefined && decomposerPacketsUsed !== '' ? decomposerPacketsUsed : Math.ceil(area))
          : 0;

      const record = await FarmingRecord.create({
        farmerId: farmer._id,
        userId: req.user._id,
        season,
        cropType,
        landAreaAcres: area,
        residueMethod,
        decomposerPacketsUsed: packets,
        preparationMethod: residueMethod === 'bio-decomposer' ? preparationMethod : 'none',
        postBurningCostEstimate: Number(postBurningCostEstimate),
        decomposerCostPerAcre: Number(decomposerCostPerAcre),
        status,
        applicationDate: applicationDate ? new Date(applicationDate) : new Date(),
        notes
      });

      if (residueMethod === 'bio-decomposer') {
        await DecomposerUsage.create({
          farmerId: farmer._id,
          userId: req.user._id,
          recordId: record._id,
          packetsUsed: packets,
          areaCoveredAcres: area,
          preparationMethod: preparationMethod === 'homemade' ? 'homemade' : 'packet',
          applicationDate: record.applicationDate,
          remarks: notes
        });

        if (!farmer.decomposerAdopted) {
          farmer.decomposerAdopted = true;
          await farmer.save();
        }
      }

      res.status(201).json({
        success: true,
        message: 'Farming record added successfully.',
        record
      });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/records/:id
router.put(
  '/:id',
  [
    body('cropType').trim().notEmpty().withMessage('Crop type is required'),
    body('landAreaAcres').isFloat({ gt: 0 }).withMessage('Land area must be greater than 0'),
    body('residueMethod').isIn(['bio-decomposer', 'burning', 'other']).withMessage('Invalid residue method')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const record = await FarmingRecord.findOne({ _id: req.params.id, userId: req.user._id });
      if (!record) {
        return res.status(404).json({ success: false, message: 'Farming record not found.' });
      }

      const {
        season,
        cropType,
        landAreaAcres,
        residueMethod,
        decomposerPacketsUsed,
        preparationMethod,
        postBurningCostEstimate,
        decomposerCostPerAcre,
        status,
        applicationDate,
        notes
      } = req.body;

      const area = Number(landAreaAcres);
      const packets =
        residueMethod === 'bio-decomposer'
          ? Number(decomposerPacketsUsed !== undefined && decomposerPacketsUsed !== '' ? decomposerPacketsUsed : Math.ceil(area))
          : 0;

      if (season) record.season = season;
      record.cropType = cropType;
      record.landAreaAcres = area;
      record.residueMethod = residueMethod;
      record.decomposerPacketsUsed = packets;
      record.preparationMethod = residueMethod === 'bio-decomposer' ? (preparationMethod || 'packet') : 'none';
      if (postBurningCostEstimate !== undefined) record.postBurningCostEstimate = Number(postBurningCostEstimate);
      if (decomposerCostPerAcre !== undefined) record.decomposerCostPerAcre = Number(decomposerCostPerAcre);
      if (status) record.status = status;
      if (applicationDate) record.applicationDate = new Date(applicationDate);
      if (notes !== undefined) record.notes = notes;

      await record.save();

      if (residueMethod === 'bio-decomposer') {
        await DecomposerUsage.findOneAndUpdate(
          { recordId: record._id },
          {
            farmerId: record.farmerId,
            userId: req.user._id,
            recordId: record._id,
            packetsUsed: packets,
            areaCoveredAcres: area,
            preparationMethod: record.preparationMethod === 'homemade' ? 'homemade' : 'packet',
            applicationDate: record.applicationDate,
            remarks: record.notes
          },
          { upsert: true, new: true }
        );
      } else {
        await DecomposerUsage.deleteMany({ recordId: record._id });
      }

      res.json({
        success: true,
        message: 'Farming record updated successfully.',
        record
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/records/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const record = await FarmingRecord.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ success: false, message: 'Farming record not found.' });
    }

    await DecomposerUsage.deleteMany({ recordId: record._id });

    res.json({
      success: true,
      message: 'Farming record deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
