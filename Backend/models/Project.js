// models/Project.js
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Appliances', 'Industrial', 'Automobile', 'Elevators']
  },
  commodity: {
    type: String,
    enum: ['Lighting', 'Sound', 'PBS', 'PCBA'],
    required: true
  },
  location: { type: String },
  projectPicture: { type: String },
  assignedEngineer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TeamDetails',
    required: true
  },
  // Keeping these existing fields but they won't be used in the new form
  startDate: { type: String },
  endDate: { type: String },
  description: { type: String },
  customerName: { type: String },
  projectId: { type: String },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'customerdetails'
  },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
});

module.exports = mongoose.model('Project', projectSchema);