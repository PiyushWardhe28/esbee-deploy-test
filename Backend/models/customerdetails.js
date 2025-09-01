const mongoose = require('mongoose');

const customerDetailsSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    customerId: {
        type: String,
        required: true,
        unique: true,
    },
    mobile: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    customerType: {
        type: String,
        enum: ['Local', 'Export', 'Special'],
        default: 'Local'
    },
}, { timestamps: true });

// ✅ Capitalize model name so you use 'CustomerDetails' consistently in populate()
module.exports = mongoose.model('customerdetails', customerDetailsSchema);
