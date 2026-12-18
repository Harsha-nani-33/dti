const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      default: null
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true
    },
    village: {
      type: String,
      trim: true,
      default: ''
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    category: {
      type: String,
      enum: ['decomposer-method', 'calculator', 'portal-usability', 'awareness', 'other'],
      default: 'decomposer-method'
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'resolved'],
      default: 'new'
    },
    adminReply: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true, collection: 'feedbacks' }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
