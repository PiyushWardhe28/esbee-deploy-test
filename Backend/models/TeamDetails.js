const mongoose = require('mongoose');
const { isEmail } = require('validator');

const teamDetailsSchema = new mongoose.Schema({
    name: { type: String, required: true },
    engineerId: { type: String, required: true },
    department: { type: String, required: true },
    mobile: { type: String, required: true },
    email: {
        type: String,
        required: true,
        validate: [isEmail, 'Invalid email format'],
        lowercase: true
    },
    role: {
        type: String,
        enum: ['Engineer', 'Sub-engineer', 'Manager'],
        default: 'Engineer'
    }
}, { timestamps: true });

module.exports = mongoose.model('TeamDetails', teamDetailsSchema);