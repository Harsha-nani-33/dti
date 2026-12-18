const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    department: {
      type: String,
      default: 'Department of Agricultural Residue Management'
    },
    designation: {
      type: String,
      default: 'System Administrator'
    },
    employeeId: {
      type: String,
      required: true,
      unique: true
    }
  },
  { timestamps: true, collection: 'admins' }
);

module.exports = mongoose.model('Admin', adminSchema);
