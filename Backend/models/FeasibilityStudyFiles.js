const mongoose = require('mongoose');

const feasibilityStudyFilesSchema = new mongoose.Schema({
    feasibilityStudyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeasibilityStudy',
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    mimetype: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('FeasibilityStudyFiles', feasibilityStudyFilesSchema);