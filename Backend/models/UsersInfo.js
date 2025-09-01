const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UsersInfoSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    },
    forgotPasswordToken: {
        type: String,
        default: null
    }
});

// Encrypt password before saving
UsersInfoSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

UsersInfoSchema.methods.comparePassword = function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('UsersInfo', UsersInfoSchema);