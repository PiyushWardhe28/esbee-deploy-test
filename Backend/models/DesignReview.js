const mongoose = require('mongoose');

const attendeeSchema = new mongoose.Schema({
    personPresent: { type: String, required: true },
    department: { type: String, required: true },
    signature: {
        type: String, // Store file path or URL
        default: null
    },
    signatureFile: { type: String } // Store original filename
});

const reviewSchema = new mongoose.Schema({
    attendees: [attendeeSchema],
    reviewPoints: [{ type: String }],
    conclusion: { type: String },
    comments: { type: String },
    status: { type: String, default: 'Pending' }
});

const DesignReviewSchema = new mongoose.Schema({
    activityId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Activity',
        required: true
    },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    type: { type: String, enum: ['Initial', 'Intermediate', 'Final'], required: true },
    initial: reviewSchema,
    intermediate: reviewSchema,
    final: reviewSchema,
    status: { type: String, default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('DesignReview', DesignReviewSchema);