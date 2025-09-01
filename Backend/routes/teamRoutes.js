const express = require('express');
const router = express.Router();
const TeamDetails = require('../models/TeamDetails');

// ✅ GET all engineers
router.get('/', async (req, res) => {
    try {
        const teamMembers = await TeamDetails.find()
            .select('name engineerId department mobile email _id'); // ✅ Added missing fields
        res.json(teamMembers);
    } catch (err) {
        console.error('❌ Error fetching team members:', err);
        res.status(500).json({ error: 'Failed to load team members' });
    }
});

// ✅ POST new engineer
router.post('/', async (req, res) => {
    try {
        const newEngineer = new TeamDetails(req.body);
        await newEngineer.save();
        res.status(201).json(newEngineer);
    } catch (err) {
        console.error('❌ Error creating engineer:', err);
        res.status(400).json({ error: 'Failed to create engineer' });
    }
});

// ✅ PUT update engineer details by ID
router.put('/:id', async (req, res) => {
    try {
        const updatedEngineer = await TeamDetails.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (!updatedEngineer) {
            return res.status(404).json({ error: 'Engineer not found' });
        }
        res.json(updatedEngineer);
    } catch (err) {
        console.error('❌ Error updating engineer:', err);
        res.status(400).json({ error: 'Failed to update engineer' });
    }
});

// ✅ DELETE engineer by ID
router.delete('/:id', async (req, res) => {
    try {
        const deletedEngineer = await TeamDetails.findByIdAndDelete(req.params.id);
        if (!deletedEngineer) {
            return res.status(404).json({ error: 'Engineer not found' });
        }
        res.json({ message: `Engineer ${deletedEngineer.name} removed successfully` });
    } catch (err) {
        console.error('❌ Error deleting engineer:', err);
        res.status(400).json({ error: 'Failed to delete engineer' });
    }
});

module.exports = router;
