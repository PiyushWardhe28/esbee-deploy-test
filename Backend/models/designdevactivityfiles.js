const mongoose = require('mongoose');

const DesignNDevActivityFilesSchema = new mongoose.Schema({
  activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'designdevactivity', required: true },
  signature1: { type: String }, // file path or URL
  signature2: { type: String }
});

module.exports = mongoose.model('designdevactivityfiles', DesignNDevActivityFilesSchema); 