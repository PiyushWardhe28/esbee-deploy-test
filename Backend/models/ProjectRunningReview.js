const mongoose = require('mongoose');

const remarkSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const hodRemarkSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true
    },
    remark: {
        type: remarkSchema,
        required: true
    }
});

const dateEntrySchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true
    },
    remarks: [remarkSchema],
    completionStatus: {
        type: String,
        enum: ['Completed', 'Not Completed'],
        default: 'Not Completed'
    }
});

const projectRunningReviewSchema = new mongoose.Schema({
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    projectName: {
        type: String,
        required: true
    },
    engineerName: {
        type: String,
        required: true
    },
    customerName: {
        type: String,
        required: true
    },
    startDate: {
        type: Date
    },
    endDate: {
        type: Date
    },
    productCategory: {
        type: String
    },
    status: {
        type: String,
        enum: ['Inforce', 'Hold', 'Completed'],
        default: 'Inforce'
    },
    dateEntries: [dateEntrySchema],
    hodRemark: {
        type: hodRemarkSchema
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt field before saving
projectRunningReviewSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('ProjectRunningReview', projectRunningReviewSchema);