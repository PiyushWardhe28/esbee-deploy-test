// controllers/marketingInputController.js
const MarketingInput = require('../models/MarketingInput');

exports.submitSpecification = async (req, res) => {
    try {
        const newInput = new MarketingInput(req.body);
        await newInput.save();
        res.status(200).json({ message: 'Specification saved successfully!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save specification' });
    }
};
