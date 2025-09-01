import mongoose from 'mongoose';

const DesignReviewFileSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true,
    },
    originalName: {
        type: String,
        required: true,
    },
    path: {
        type: String,
        required: true,
    },
    size: {
        type: Number,
        required: true,
    },
    mimetype: {
        type: String,
        required: true,
    },
    activityId: {
        type: String,
        required: true,
    },
    uploadedAt: {
        type: Date,
        default: Date.now,
    },
    fileData: {
        type: Buffer, // This field will store the actual file content
        required: true,
    },
});

export default mongoose.model('DesignReviewFile', DesignReviewFileSchema);