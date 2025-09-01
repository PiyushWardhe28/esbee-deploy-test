const express = require('express');
const router = express.Router();
const UserInput = require('../models/UserInput');

// ✅ Add these
const generatePDF = require('../utils/generatePDF');
const generateExcel = require('../utils/generateExcel');

// POST: Create user input
router.post('/', async (req, res) => {
    try {
        const { activityId, data, projectId } = req.body;

        // Save input first
        const newInput = new UserInput({
            activityId,
            data,
            projectId,
            createdAt: new Date()
        });

        await newInput.save();

        // ✅ Generate PDF and Excel files
        const pdfPath = await generatePDF(data, newInput._id);
        const excelPath = await generateExcel(data, newInput._id);

        // ✅ Save paths to document
        newInput.files = { pdfPath, excelPath };
        await newInput.save();

        res.status(201).json({
            message: 'Saved',
            files: newInput.files,
            data: newInput
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error saving input' });
    }
});

// GET: All user inputs
router.get('/', async (req, res) => {
    try {
        const inputs = await UserInput.find();
        res.json(inputs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
