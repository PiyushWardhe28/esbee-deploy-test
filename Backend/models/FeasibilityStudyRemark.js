// models/FeasibilityStudyRemark.js
const mongoose = require('mongoose');

const FeasibilityStudyRemarkSchema = new mongoose.Schema({
    specificationType: {
        type: String,
        required: true,
        enum: ['General', 'Technical', 'Test']
    },
    remark: {
        type: String,
        required: true
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'UsersInfo'
    }
});

module.exports = mongoose.model('FeasibilityStudyRemark', FeasibilityStudyRemarkSchema);