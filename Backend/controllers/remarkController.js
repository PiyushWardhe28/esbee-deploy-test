const mongoose = require('mongoose');
const MarketingInputRemark = require('../models/MarketingInputRemark');
const FeasibilityStudyRemark = require('../models/FeasibilityStudyRemark');
const UsersInfo = require('../models/UsersInfo');

const saveRemark = async (req, res, model) => {
    try {
        const { specificationType, remark, projectId } = req.body;

        const newRemark = new model({
            specificationType,
            remark,
            projectId,
            createdBy: req.user.id
        });

        await newRemark.save();
        return res.status(201).json(newRemark);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const getRemark = async (req, res, model) => {
    try {
        const { specificationType, projectId } = req.query;
        const remark = await model.findOne({
            specificationType,
            projectId,
            createdBy: req.user.id
        }).sort({ updatedAt: -1 });

        return res.status(200).json(remark || { remark: '' });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

// Get all remarks for a project/specification, with user info
const getAllRemarks = (model) => async (req, res) => {
    try {
        const { specificationType, projectId } = req.query;
        const remarks = await model.find({
            specificationType,
            projectId
        })
        .sort({ createdAt: -1 })
        .populate({ path: 'createdBy', select: 'username' });
        res.json(remarks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete a remark by id
const deleteRemark = (model) => async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 deleteRemark - id:', id);
        console.log('🔍 deleteRemark - model:', model.modelName);
        console.log('🔍 deleteRemark - req.params:', req.params);
        console.log('🔍 deleteRemark - req.user:', req.user);
        console.log('🔍 deleteRemark - req.body:', req.body);
        console.log('🔍 deleteRemark - req.query:', req.query);
        
        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.log('❌ deleteRemark - invalid ObjectId format:', id);
            return res.status(400).json({ error: 'Invalid remark ID format' });
        }
        
        const remark = await model.findById(id);
        console.log('🔍 deleteRemark - found remark:', remark);
        
        if (!remark) {
            console.log('❌ deleteRemark - remark not found');
            return res.status(404).json({ error: 'Remark not found' });
        }
        
        // Only allow the user who created the remark to delete it
        if (remark.createdBy.toString() !== req.user.id) {
            console.log('❌ deleteRemark - not authorized, remark.createdBy:', remark.createdBy, 'req.user.id:', req.user.id);
            return res.status(403).json({ error: 'Not authorized' });
        }
        
        console.log('✅ deleteRemark - deleting remark');
        await remark.deleteOne();
        res.json({ success: true });
    } catch (error) {
        console.error('❌ deleteRemark error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Update a remark by id
const updateRemark = (model) => async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 updateRemark - id:', id);
        console.log('🔍 updateRemark - model:', model.modelName);
        console.log('🔍 updateRemark - req.params:', req.params);
        console.log('🔍 updateRemark - req.body:', req.body);
        console.log('🔍 updateRemark - req.user:', req.user);
        
        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.log('❌ updateRemark - invalid ObjectId format:', id);
            return res.status(400).json({ error: 'Invalid remark ID format' });
        }
        
        const remark = await model.findById(id);
        console.log('🔍 updateRemark - found remark:', remark);
        
        if (!remark) {
            console.log('❌ updateRemark - remark not found');
            return res.status(404).json({ error: 'Remark not found' });
        }
        
        if (remark.createdBy.toString() !== req.user.id) {
            console.log('❌ updateRemark - not authorized, remark.createdBy:', remark.createdBy, 'req.user.id:', req.user.id);
            return res.status(403).json({ error: 'Not authorized' });
        }
        
        const { remark: newRemarkText } = req.body;
        remark.remark = newRemarkText;
        remark.updatedAt = new Date();
        await remark.save();
        console.log('✅ updateRemark - remark updated successfully');
        res.json(remark);
    } catch (error) {
        console.error('❌ updateRemark error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.saveMarketingInputRemark = (req, res) => saveRemark(req, res, MarketingInputRemark);
exports.getMarketingInputRemark = (req, res) => getRemark(req, res, MarketingInputRemark);
exports.saveFeasibilityStudyRemark = (req, res) => saveRemark(req, res, FeasibilityStudyRemark);
exports.getFeasibilityStudyRemark = (req, res) => getRemark(req, res, FeasibilityStudyRemark);

exports.getAllFeasibilityStudyRemarks = getAllRemarks(FeasibilityStudyRemark);
exports.getAllMarketingInputRemarks = getAllRemarks(MarketingInputRemark);
exports.deleteFeasibilityStudyRemark = deleteRemark(FeasibilityStudyRemark);
exports.deleteMarketingInputRemark = deleteRemark(MarketingInputRemark);
exports.updateFeasibilityStudyRemark = updateRemark(FeasibilityStudyRemark);
exports.updateMarketingInputRemark = updateRemark(MarketingInputRemark);