const mongoose = require('mongoose');

const userInputSchema = new mongoose.Schema({
  activityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Activity',
    required: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  data: {
    type: Object,
    required: true
  },
  files: {
    pdfPath: {
      type: String,
      default: ''
    },
    excelPath: {
      type: String,
      default: ''
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true }); // <-- added timestamps support

module.exports = mongoose.model('UserInput', userInputSchema);
