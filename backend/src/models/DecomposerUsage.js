const mongoose = require('mongoose');

const decomposerUsageSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    recordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FarmingRecord',
      default: null
    },
    packetsUsed: {
      type: Number,
      required: true,
      min: 0
    },
    areaCoveredAcres: {
      type: Number,
      required: true,
      min: 0.1
    },
    preparationMethod: {
      type: String,
      enum: ['packet', 'homemade'],
      default: 'packet'
    },
    applicationDate: {
      type: Date,
      default: Date.now
    },
    decompositionDays: {
      type: Number,
      default: 20,
      min: 1
    },
    soilMoistureObserved: {
      type: String,
      enum: ['improved', 'maintained', 'dry'],
      default: 'improved'
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true, collection: 'decomposerusages' }
);

module.exports = mongoose.model('DecomposerUsage', decomposerUsageSchema);
