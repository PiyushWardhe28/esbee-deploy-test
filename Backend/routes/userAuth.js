const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const UsersInfo = require('../models/UsersInfo');

// Login route
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // Check if user exists
        let user = await UsersInfo.findOne({ username });
        // If not, create Admin user on first login
        if (!user && username === 'Admin') {
            user = new UsersInfo({ username: 'Admin', password: 'admin@1234' });
            await user.save();
        }
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        // Generate JWT
        const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, username: user.username, userId: user._id });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

module.exports = router;