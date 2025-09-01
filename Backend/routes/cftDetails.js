const express = require('express');
const router = express.Router();
const CFTDetails = require('../models/CFTDetails');

// GET all CFT members
router.get('/', async (req, res) => {
    try {
        const cftMembers = await CFTDetails.find();
        res.json(cftMembers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST new CFT member
router.post('/', async (req, res) => {
    try {
        // Validate required fields
        if (!req.body.prefix || !req.body.name || !req.body.engineerId ||
            !req.body.department || !req.body.mobile || !req.body.email) {
            return res.status(400).json({
                message: 'All fields are required',
                requiredFields: ['prefix', 'name', 'engineerId', 'department', 'mobile', 'email']
            });
        }

        const member = new CFTDetails({
            prefix: req.body.prefix,
            name: req.body.name,
            engineerId: req.body.engineerId,
            department: req.body.department,
            mobile: req.body.mobile,
            email: req.body.email
        });

        const newMember = await member.save();
        res.status(201).json(newMember);
    } catch (err) {
        console.error('Error creating CFT member:', err);
        res.status(400).json({
            message: err.message,
            error: err.errors
        });
    }
});

// PUT update CFT member
router.put('/:id', async (req, res) => {
    try {
        const updatedMember = await CFTDetails.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(updatedMember);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE CFT member
router.delete('/:id', async (req, res) => {
    try {
        await CFTDetails.findByIdAndDelete(req.params.id);
        res.json({ message: 'CFT member deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;