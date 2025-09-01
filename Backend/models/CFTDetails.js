const mongoose = require('mongoose');

const CFTDetailsSchema = new mongoose.Schema({
    prefix: {
        type: String,
        required: [true, 'Prefix is required'],
        enum: {
            values: ['Mr.', 'Mrs.', 'Miss'],
            message: 'Prefix must be either Mr., Mrs., or Miss'
        }
    },
    name: {
        type: String,
        required: [true, 'Name is required']
    },
    engineerId: {
        type: String,
        required: [true, 'Engineer ID is required'],
        unique: true
    },
    department: {
        type: String,
        required: [true, 'Department is required']
    },
    mobile: {
        type: String,
        required: [true, 'Mobile number is required']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('CFTDetails', CFTDetailsSchema);