const mongoose = require('mongoose');

const awarenessContentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    titleTe: {
      type: String,
      trim: true,
      default: ''
    },
    titleHi: {
      type: String,
      trim: true,
      default: ''
    },
    summary: {
      type: String,
      required: [true, 'Content summary is required'],
      trim: true
    },
    summaryTe: {
      type: String,
      trim: true,
      default: ''
    },
    summaryHi: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      enum: ['problem', 'method', 'benefits', 'field-tips'],
      default: 'method'
    },
    isPublished: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true, collection: 'awarenesscontents' }
);

module.exports = mongoose.model('AwarenessContent', awarenessContentSchema);
