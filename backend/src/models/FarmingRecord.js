const mongoose = require('mongoose');

const farmingRecordSchema = new mongoose.Schema(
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
    season: {
      type: String,
      enum: ['Kharif', 'Rabi', 'Zaid'],
      default: 'Kharif'
    },
    cropType: {
      type: String,
      required: [true, 'Crop type is required'],
      trim: true,
      default: 'Paddy'
    },
    landAreaAcres: {
      type: Number,
      required: [true, 'Land area in acres is required'],
      min: [0.1, 'Land area must be greater than 0']
    },
    residueMethod: {
      type: String,
      enum: ['bio-decomposer', 'burning', 'other'],
      default: 'bio-decomposer'
    },
    decomposerPacketsUsed: {
      type: Number,
      default: 0,
      min: 0
    },
    preparationMethod: {
      type: String,
      enum: ['packet', 'homemade', 'none'],
      default: 'packet'
    },
    postBurningCostEstimate: {
      type: Number,
      default: 5000,
      min: 0
    },
    decomposerCostPerAcre: {
      type: Number,
      default: 50,
      min: 0
    },
    estimatedSavings: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['planned', 'applied', 'decomposed'],
      default: 'applied'
    },
    applicationDate: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true, collection: 'farmingrecords' }
);

farmingRecordSchema.pre('save', function (next) {
  if (this.residueMethod === 'bio-decomposer') {
    const postBurningTotal = this.landAreaAcres * this.postBurningCostEstimate;
    const decomposerTotal = this.landAreaAcres * this.decomposerCostPerAcre;
    this.estimatedSavings = Math.max(0, postBurningTotal - decomposerTotal);
  } else {
    this.estimatedSavings = 0;
  }
  next();
});

module.exports = mongoose.model('FarmingRecord', farmingRecordSchema);
