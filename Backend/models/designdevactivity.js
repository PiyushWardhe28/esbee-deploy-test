const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  originalname: String,
  filename: String,
  path: String,
  size: Number,
  mimetype: String,
  uploadDate: { type: Date, default: Date.now }
}, { _id: false });

const designDevActivitySchema = new mongoose.Schema({
  activityName: { type: String, required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  phase: String,
  interface: String,
  targetDate: Date,
  finishDate: Date,
  finishRemark: String,
  review1Date: Date,
  review1Remark: String,
  review2Date: Date,
  review2Remark: String,
  attachment: {
    originalname: String,
    filename: String,
    path: String,
    size: Number,
    mimetype: String,
    uploadDate: { type: Date, default: Date.now }
  },
  files: [fileSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('DesignDevActivity', designDevActivitySchema); 