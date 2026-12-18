const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const FarmingRecord = require('../models/FarmingRecord');
const DecomposerUsage = require('../models/DecomposerUsage');
const Feedback = require('../models/Feedback');
const ContactMessage = require('../models/ContactMessage');
const AwarenessContent = require('../models/AwarenessContent');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [
      totalFarmers,
      adoptedFarmers,
      totalRecords,
      totalFeedback,
      totalContacts,
      allRecords,
      allUsages,
      allFarmers
    ] = await Promise.all([
      Farmer.countDocuments(),
      Farmer.countDocuments({ decomposerAdopted: true }),
      FarmingRecord.countDocuments(),
      Feedback.countDocuments(),
      ContactMessage.countDocuments(),
      FarmingRecord.find(),
      DecomposerUsage.find(),
      Farmer.find()
    ]);

    const totalAcresCovered = allRecords.reduce((sum, r) => sum + (r.landAreaAcres || 0), 0);
    const totalDecomposerAcres = allRecords
      .filter((r) => r.residueMethod === 'bio-decomposer')
      .reduce((sum, r) => sum + (r.landAreaAcres || 0), 0);
    const totalPacketsUsed = allUsages.reduce((sum, u) => sum + (u.packetsUsed || 0), 0);
    const totalEstimatedSavings = allRecords.reduce((sum, r) => sum + (r.estimatedSavings || 0), 0);
    const totalRegisteredLandAcres = allFarmers.reduce((sum, f) => sum + (f.landAreaAcres || 0), 0);

    const methodCounts = {
      'bio-decomposer': 0,
      burning: 0,
      other: 0
    };
    const methodAcres = {
      'bio-decomposer': 0,
      burning: 0,
      other: 0
    };
    allRecords.forEach((r) => {
      const m = r.residueMethod || 'other';
      methodCounts[m] = (methodCounts[m] || 0) + 1;
      methodAcres[m] = Number(((methodAcres[m] || 0) + (r.landAreaAcres || 0)).toFixed(2));
    });

    const stateMap = {};
    allFarmers.forEach((f) => {
      const st = f.state || 'Unknown';
      if (!stateMap[st]) stateMap[st] = { state: st, farmers: 0, acres: 0 };
      stateMap[st].farmers += 1;
      stateMap[st].acres = Number((stateMap[st].acres + (f.landAreaAcres || 0)).toFixed(2));
    });

    const prepCounts = { packet: 0, homemade: 0 };
    allUsages.forEach((u) => {
      const p = u.preparationMethod || 'packet';
      prepCounts[p] = (prepCounts[p] || 0) + 1;
    });

    res.json({
      success: true,
      stats: {
        totalFarmers,
        adoptedFarmers,
        totalRecords,
        totalAcresCovered: Number(totalAcresCovered.toFixed(2)),
        totalDecomposerAcres: Number(totalDecomposerAcres.toFixed(2)),
        totalRegisteredLandAcres: Number(totalRegisteredLandAcres.toFixed(2)),
        totalPacketsUsed,
        totalEstimatedSavings: Math.round(totalEstimatedSavings),
        totalFeedback,
        totalContacts,
        methodBreakdown: [
          { method: 'Bio-Decomposer', key: 'bio-decomposer', count: methodCounts['bio-decomposer'], acres: methodAcres['bio-decomposer'] },
          { method: 'Burning', key: 'burning', count: methodCounts.burning, acres: methodAcres.burning },
          { method: 'Other', key: 'other', count: methodCounts.other, acres: methodAcres.other }
        ],
        preparationBreakdown: [
          { method: 'Decomposer Packet', key: 'packet', count: prepCounts.packet },
          { method: 'Homemade Mixture', key: 'homemade', count: prepCounts.homemade }
        ],
        stateDistribution: Object.values(stateMap)
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/farmers
router.get('/farmers', async (req, res, next) => {
  try {
    const query = {};
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { fullName: regex },
        { email: regex },
        { mobile: regex },
        { village: regex },
        { district: regex },
        { state: regex },
        { cropType: regex }
      ];
    }
    if (req.query.state && req.query.state !== 'all') {
      query.state = req.query.state;
    }

    const farmers = await Farmer.find(query).sort({ createdAt: -1 });
    const records = await FarmingRecord.find();

    const enriched = farmers.map((f) => {
      const farmerRecords = records.filter((r) => String(r.farmerId) === String(f._id));
      const managedAcres = farmerRecords.reduce((sum, r) => sum + (r.landAreaAcres || 0), 0);
      return {
        ...f.toObject(),
        recordCount: farmerRecords.length,
        managedAcres: Number(managedAcres.toFixed(2))
      };
    });

    res.json({ success: true, farmers: enriched });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/farmers/:id
router.get('/farmers/:id', async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id);
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found.' });
    }
    const [records, usages] = await Promise.all([
      FarmingRecord.find({ farmerId: farmer._id }).sort({ applicationDate: -1 }),
      DecomposerUsage.find({ farmerId: farmer._id }).sort({ applicationDate: -1 })
    ]);
    res.json({ success: true, farmer, records, usages });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/farmers/:id
router.put(
  '/farmers/:id',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('mobile').trim().matches(/^[0-9]{10}$/).withMessage('Valid 10-digit mobile number is required'),
    body('state').trim().notEmpty().withMessage('State is required'),
    body('district').trim().notEmpty().withMessage('District is required'),
    body('village').trim().notEmpty().withMessage('Village is required'),
    body('landAreaAcres').isFloat({ gt: 0 }).withMessage('Land area must be greater than 0'),
    body('cropType').trim().notEmpty().withMessage('Crop type is required'),
    body('farmingExperience').isFloat({ min: 0 }).withMessage('Experience must be 0 or more')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const farmer = await Farmer.findById(req.params.id);
      if (!farmer) {
        return res.status(404).json({ success: false, message: 'Farmer not found.' });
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
        const dup = await Farmer.findOne({ mobile, _id: { $ne: farmer._id } });
        if (dup) {
          return res.status(409).json({ success: false, message: 'Mobile number already exists.' });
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
      await User.findByIdAndUpdate(farmer.userId, { name: fullName, mobile });

      res.json({ success: true, message: 'Farmer details updated.', farmer });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/admin/farmers/:id
router.delete('/farmers/:id', async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id);
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found.' });
    }

    await Promise.all([
      FarmingRecord.deleteMany({ farmerId: farmer._id }),
      DecomposerUsage.deleteMany({ farmerId: farmer._id }),
      Feedback.updateMany({ farmerId: farmer._id }, { $set: { farmerId: null } }),
      User.findByIdAndDelete(farmer.userId),
      Farmer.findByIdAndDelete(farmer._id)
    ]);

    res.json({ success: true, message: 'Farmer and associated records deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/records
router.get('/records', async (req, res, next) => {
  try {
    const query = {};
    if (req.query.residueMethod && req.query.residueMethod !== 'all') {
      query.residueMethod = req.query.residueMethod;
    }
    if (req.query.season && req.query.season !== 'all') {
      query.season = req.query.season;
    }
    const records = await FarmingRecord.find(query)
      .populate('farmerId', 'fullName mobile state district village')
      .sort({ applicationDate: -1, createdAt: -1 });
    res.json({ success: true, records });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/records/:id
router.delete('/records/:id', async (req, res, next) => {
  try {
    const record = await FarmingRecord.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    await DecomposerUsage.deleteMany({ recordId: record._id });
    res.json({ success: true, message: 'Farming record deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/feedback
router.get('/feedback', async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json({ success: true, feedbacks });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/feedback/:id
router.put('/feedback/:id', async (req, res, next) => {
  try {
    const { status, adminReply } = req.body;
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback not found.' });
    }
    if (status) feedback.status = status;
    if (adminReply !== undefined) feedback.adminReply = adminReply;
    await feedback.save();
    res.json({ success: true, message: 'Feedback updated.', feedback });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/contacts
router.get('/contacts', async (req, res, next) => {
  try {
    const contacts = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, contacts });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/contacts/:id
router.put('/contacts/:id', async (req, res, next) => {
  try {
    const contact = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status || 'responded' },
      { new: true }
    );
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact inquiry not found.' });
    }
    res.json({ success: true, contact });
  } catch (err) {
    next(err);
  }
});

// Awareness Content Management
router.get('/awareness', async (req, res, next) => {
  try {
    const items = await AwarenessContent.find().sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/awareness',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('summary').trim().notEmpty().withMessage('Summary is required'),
    body('category').isIn(['problem', 'method', 'benefits', 'field-tips']).withMessage('Invalid category')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }
      const item = await AwarenessContent.create({
        ...req.body,
        createdBy: req.user._id
      });
      res.status(201).json({ success: true, message: 'Awareness content created.', item });
    } catch (err) {
      next(err);
    }
  }
);

router.put('/awareness/:id', async (req, res, next) => {
  try {
    const item = await AwarenessContent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Awareness item not found.' });
    }
    res.json({ success: true, message: 'Awareness content updated.', item });
  } catch (err) {
    next(err);
  }
});

router.delete('/awareness/:id', async (req, res, next) => {
  try {
    const item = await AwarenessContent.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Awareness item not found.' });
    }
    res.json({ success: true, message: 'Awareness content deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports
router.get('/reports', async (req, res, next) => {
  try {
    const [farmers, records, usages] = await Promise.all([
      Farmer.find().sort({ createdAt: -1 }),
      FarmingRecord.find().populate('farmerId', 'fullName mobile state district village').sort({ applicationDate: -1 }),
      DecomposerUsage.find().populate('farmerId', 'fullName village district').sort({ applicationDate: -1 })
    ]);

    res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      farmers,
      records,
      usages
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
