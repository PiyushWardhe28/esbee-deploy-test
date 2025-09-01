const express = require('express');
const router = express.Router();
const Customer = require('../models/customerdetails');

// GET all
router.get('/', async (req, res) => {
    const customers = await Customer.find();
    res.json(customers);
});

// POST new
router.post('/', async (req, res) => {
    try {
        const newCustomer = new Customer(req.body);
        const saved = await newCustomer.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// PUT update
router.put('/:id', async (req, res) => {
    try {
        const updated = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE
router.delete('/:id', async (req, res) => {
    try {
        await Customer.findByIdAndDelete(req.params.id);
        res.json({ message: 'Customer deleted' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
