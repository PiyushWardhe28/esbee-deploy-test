// models/Activity.js
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  sequence: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    required: false
  },
  assignedEngineer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TeamDetails'
  },
  // ✅ Added fields to match your submitted form:
  startDate: {
    type: Date,
    required: false
  },
  endDate: {
    type: Date,
    required: false
  },
  productType: {
    type: String,
    required: false
  },
  productCategory: {
    type: String,
    required: false
  },
  application: {
    type: String,
    required: false
  },
  proposedVolume: {
    type: String, // storing as string because your form input might not be a strict number
    required: false
  },
  customerName: {
    type: String,
    required: false
  },
  formSchema: {
    type: Object,
    default: {}
  },
  responses: {
    type: [Object],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  frozen: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('Activity', activitySchema);
