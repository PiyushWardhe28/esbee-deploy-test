// routes/marketingInput.js
const express = require('express');
const router = express.Router();
const MarketingInput = require('../models/MarketingInput');
const checkFrozenActivity = require('../middleware/checkFrozenActivity');

// POST /api/marketing-inputs
router.post('/', checkFrozenActivity, async (req, res) => {
    try {
        const { specType, data, activityId } = req.body;
        console.log('[POST /api/marketing-input] activityId:', activityId, 'specType:', specType, 'data:', data);
        console.log('[POST /api/marketing-input] Full request body:', req.body);

        if (!specType || !data || !activityId) {
            return res.status(400).json({ message: 'Missing specType, data, or activityId in request' });
        }

        // Create the appropriate specification object based on specType
        const specData = {
            specType,
            activityId,
            data,
            [specType + 'Specification']: data
        };

        const newInput = new MarketingInput(specData);
        const savedInput = await newInput.save();

        res.status(201).json(savedInput);
    } catch (error) {
        console.error('❌ Error saving marketing input:', error);
        res.status(500).json({ message: 'Server error', error });
    }
});

// GET /api/marketing-input/:activityId
router.get('/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        console.log('[GET /api/marketing-input/:activityId] activityId:', activityId);

        const specifications = await MarketingInput.find({ activityId });

        // Combine all specifications into one object
        const result = {
            general: null,
            technical: null,
            test: null
        };

        specifications.forEach(spec => {
            if (spec.specType === 'general') {
                result.general = spec.generalSpecification || spec.data;
            } else if (spec.specType === 'technical') {
                result.technical = spec.technicalSpecification || spec.data;
            } else if (spec.specType === 'test') {
                result.test = spec.testSpecification || spec.data;
            }
        });

        res.json(result);
    } catch (error) {
        console.error('Error fetching specifications:', error);
        res.status(500).json({ message: 'Server error', error });
    }
});

module.exports = router;