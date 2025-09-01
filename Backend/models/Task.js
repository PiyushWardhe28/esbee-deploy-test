const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    date: {
        type: Date,
        default: Date.now
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    engineer: {
        type: String,
        required: true
    },
    subEngineer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TeamDetails',
        required: true
    },
    taskDetails: {
        type: String,
        required: true
    },
    status: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);