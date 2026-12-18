const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true
    },
    village: {
      type: String,
      required: [true, 'Village is required'],
      trim: true
    },
    landAreaAcres: {
      type: Number,
      required: [true, 'Land area in acres is required'],
      min: [0.1, 'Land area must be greater than 0']
    },
    cropType: {
      type: String,
      required: [true, 'Crop type is required'],
      trim: true
    },
    farmingExperience: {
      type: Number,
      required: [true, 'Farming experience is required'],
      min: [0, 'Farming experience cannot be negative']
    },
    decomposerAdopted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true, collection: 'farmers' }
);

module.exports = mongoose.model('Farmer', farmerSchema);
