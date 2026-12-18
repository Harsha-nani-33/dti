require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const FarmingRecord = require('../models/FarmingRecord');
const DecomposerUsage = require('../models/DecomposerUsage');
const Feedback = require('../models/Feedback');
const { ensureDefaultAdminAndContent } = require('./initDefaults');

// Optional seed script for quick DTI demo setup (does not run automatically on server start except default admin & awareness)
const runSeed = async () => {
  await connectDB();
  await ensureDefaultAdminAndContent();

  const sampleFarmers = [
    {
      fullName: 'Ramesh Reddy',
      mobile: '9876543210',
      email: 'ramesh@farmer.in',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      village: 'Tenali',
      landAreaAcres: 4.5,
      cropType: 'Paddy',
      farmingExperience: 12,
      decomposerAdopted: true
    },
    {
      fullName: 'Suresh Kumar',
      mobile: '9876543211',
      email: 'suresh@farmer.in',
      state: 'Telangana',
      district: 'Nalgonda',
      village: 'Miryalaguda',
      landAreaAcres: 3,
      cropType: 'Paddy',
      farmingExperience: 8,
      decomposerAdopted: true
    },
    {
      fullName: 'Harpreet Singh',
      mobile: '9876543212',
      email: 'harpreet@farmer.in',
      state: 'Punjab',
      district: 'Ludhiana',
      village: 'Jagraon',
      landAreaAcres: 6,
      cropType: 'Paddy',
      farmingExperience: 15,
      decomposerAdopted: false
    }
  ];

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Farmer@123', salt);

  for (const data of sampleFarmers) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create({
        name: data.fullName,
        email: data.email,
        mobile: data.mobile,
        passwordHash,
        role: 'farmer'
      });
    }

    let farmer = await Farmer.findOne({ userId: user._id });
    if (!farmer) {
      farmer = await Farmer.create({ userId: user._id, ...data });

      const record = await FarmingRecord.create({
        farmerId: farmer._id,
        userId: user._id,
        season: 'Kharif',
        cropType: data.cropType,
        landAreaAcres: data.landAreaAcres,
        residueMethod: data.decomposerAdopted ? 'bio-decomposer' : 'burning',
        decomposerPacketsUsed: data.decomposerAdopted ? Math.ceil(data.landAreaAcres) : 0,
        preparationMethod: data.decomposerAdopted ? 'packet' : 'none',
        postBurningCostEstimate: 5000,
        decomposerCostPerAcre: 50,
        status: data.decomposerAdopted ? 'decomposed' : 'applied',
        notes: data.decomposerAdopted
          ? 'Applied bio-decomposer mixture evenly over paddy straw.'
          : 'Pre-adoption baseline record.'
      });

      if (data.decomposerAdopted) {
        await DecomposerUsage.create({
          farmerId: farmer._id,
          userId: user._id,
          recordId: record._id,
          packetsUsed: Math.ceil(data.landAreaAcres),
          areaCoveredAcres: data.landAreaAcres,
          preparationMethod: 'packet',
          decompositionDays: 20,
          soilMoistureObserved: 'improved',
          remarks: 'Soil moisture maintained and straw decomposed well.'
        });
      }
    }
  }

  const fbCount = await Feedback.countDocuments();
  if (fbCount === 0) {
    await Feedback.create({
      name: 'Ramesh Reddy',
      email: 'ramesh@farmer.in',
      village: 'Tenali',
      rating: 5,
      category: 'decomposer-method',
      message: 'The ₹50 bio-decomposer packet worked effectively on 4.5 acres of paddy residue and kept the soil moist.'
    });
  }

  console.log('Sample DTI data seeded successfully.');
  await mongoose.disconnect();
  process.exit(0);
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
