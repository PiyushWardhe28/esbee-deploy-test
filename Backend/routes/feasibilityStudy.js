const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();
const FeasibilityStudy = require('../models/FeasibilityStudy');
const MarketingInput = require('../models/MarketingInput');
const Activity = require('../models/Activity');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const checkFrozenActivity = require('../middleware/checkFrozenActivity');

// Configure file upload
const uploadDir = path.join(__dirname, '../../uploads/feasibility-studies');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// Create a new feasibility study (always insert, never update)
router.post('/', async (req, res) => {
    try {
        const { activityId, status = { general: 'Pending', technical: 'Pending', test: 'Pending' }, isAcknowledged = false } = req.body;

        if (!activityId) {
            return res.status(400).json({
                message: 'Validation Error',
                details: 'activityId is required'
            });
        }

        const validStatuses = ['Pending', 'Approved', 'Rejected', 'Needs Review'];
        // Validate status object
        if (!status || typeof status !== 'object' || !validStatuses.includes(status.general) || !validStatuses.includes(status.technical) || !validStatuses.includes(status.test)) {
            return res.status(400).json({
                message: 'Validation Error',
                details: `Invalid status object. Each of general, technical, test must be one of: ${validStatuses.join(', ')}`
            });
        }

        const study = new FeasibilityStudy({
            activityId,
            status,
            isAcknowledged,
            generalSpecs: {},
            technicalSpecs: {},
            testSpecs: {},
            files: []
        });
        await study.save();
        res.status(201).json(study);
    } catch (err) {
        console.error('Server error:', err);
        res.status(500).json({
            message: 'Server Error',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// Get feasibility study data
router.get('/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        console.log('Fetching feasibility study data for activityId:', activityId);
        
        // First, get the activity to find the projectId
        const activity = await Activity.findById(activityId);
        if (!activity) {
            console.log('❌ Activity not found:', activityId);
            return res.status(404).json({ message: 'Activity not found' });
        }
        
        console.log('📋 Activity found - projectId:', activity.projectId);
        
        // Find all activities in the same project
        const projectActivities = await Activity.find({ projectId: activity.projectId });
        console.log('📋 Found project activities:', projectActivities.map(a => ({ id: a._id, name: a.name })));
        
        // Get all activity IDs for this project
        const projectActivityIds = projectActivities.map(a => a._id);
        console.log('📋 Project activity IDs:', projectActivityIds);
        
        // Find marketing inputs from ALL activities in this project
        const marketingInputs = await MarketingInput.find({ activityId: { $in: projectActivityIds } });
        console.log('Found marketing inputs:', marketingInputs.length);
        console.log('Marketing inputs data:', JSON.stringify(marketingInputs, null, 2));
        
        if (marketingInputs.length === 0) {
            console.log('⚠️ No marketing inputs found for any activity in project:', activity.projectId);
        }
        
        const feasibilityStudy = await FeasibilityStudy.findOne({ activityId });
        console.log('Found feasibility study:', feasibilityStudy ? 'Yes' : 'No');

        // Helper to merge two objects: prefer overrideObj's values if present, else baseObj
        function mergeFields(baseObj = {}, overrideObj = {}) {
            const result = { ...baseObj };
            for (const key of Object.keys(overrideObj)) {
                if (overrideObj[key] !== undefined && overrideObj[key] !== null && overrideObj[key] !== "") {
                    result[key] = overrideObj[key];
                }
            }
            return result;
        }

        // Prepare merged data for all three spec types
        const mergedData = {
            general: {},
            technical: {},
            test: {}
        };

        // Gather all marketing input data by specType
        const marketingData = { general: {}, technical: {}, test: {} };
        marketingInputs.forEach(input => {
            console.log('Processing marketing input:', input.specType, input.data);
            if (input.specType === 'general') {
                // Use the data field directly, as it contains the actual form data
                marketingData.general = { ...input.data };
            } else if (input.specType === 'technical') {
                marketingData.technical = { ...input.data };
            } else if (input.specType === 'test') {
                marketingData.test = { ...input.data };
            }
        });

        console.log('Marketing data gathered:', marketingData);

        // Merge feasibility study data over marketing input data for each spec
        mergedData.general = mergeFields(marketingData.general, feasibilityStudy?.generalSpecs);
        mergedData.technical = mergeFields(marketingData.technical, feasibilityStudy?.technicalSpecs);
        mergedData.test = mergeFields(marketingData.test, feasibilityStudy?.testSpecs);

        console.log('Final merged data:', mergedData);

        res.json(mergedData);
    } catch (err) {
        console.error('Error in feasibility study GET route:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get the latest feasibility study for an activity
router.get('/latest/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        const latestStudy = await FeasibilityStudy.findOne({ activityId })
            .sort({ createdAt: -1 });
        if (!latestStudy) {
            return res.status(404).json({ message: 'No feasibility study found for this activity.' });
        }
        res.json(latestStudy);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all feasibility study submissions for an activity
router.get('/all/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        const studies = await FeasibilityStudy.find({ activityId }).sort({ createdAt: -1 });
        res.json(studies);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all files for a study
router.get('/:activityId/files', async (req, res) => {
    try {
        const { activityId } = req.params;
        const study = await FeasibilityStudy.findOne({ activityId });

        if (!study) {
            return res.status(404).json({ message: 'Study not found' });
        }

        res.json({ files: study.files || [] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get specific file by ID
router.get('/files/:fileId', async (req, res) => {
    try {
        const { fileId } = req.params;
        const study = await FeasibilityStudy.findOne({
            'files._id': new mongoose.Types.ObjectId(fileId)
        });

        if (!study) {
            return res.status(404).json({ message: 'File not found' });
        }

        const file = study.files.find(f => f._id.toString() === fileId);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        res.json(file);
    } catch (err) {
        console.error('File fetch error:', err);
        res.status(500).json({
            message: 'Error fetching file',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// File upload
router.post('/:activityId/upload', checkFrozenActivity, upload.single('file'), async (req, res) => {
    try {
        const { activityId } = req.params;

        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const fileData = {
            _id: new mongoose.Types.ObjectId(),
            filename: req.file.filename,
            originalname: req.file.originalname,
            path: req.file.path,
            size: req.file.size,
            uploadedAt: new Date()
        };

        const updatedStudy = await FeasibilityStudy.findOneAndUpdate(
            { activityId },
            { $push: { files: fileData } },
            { new: true, upsert: true }
        );

        res.status(201).json({
            message: 'File uploaded successfully',
            file: fileData,
            study: updatedStudy
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'File upload failed', error: error.message });
    }
});

// Update feasibility study
router.put('/:activityId', checkFrozenActivity, async (req, res) => {
    try {
        const { activityId } = req.params;
        const updateData = req.body;

        console.log('Update request for activityId:', activityId);
        console.log('Update data:', updateData);

        // Find existing feasibility study or create new one
        let feasibilityStudy = await FeasibilityStudy.findOne({ activityId });
        
        if (!feasibilityStudy) {
            // Create new feasibility study if it doesn't exist
            feasibilityStudy = new FeasibilityStudy({
                activityId,
                status: { general: 'Pending', technical: 'Pending', test: 'Pending' },
                acknowledged: { general: false, technical: false, test: false },
                generalSpecs: {},
                technicalSpecs: {},
                testSpecs: {},
                files: []
            });
        }

        // Update only the fields that are provided in updateData
        Object.keys(updateData).forEach(key => {
            if (key === 'generalSpecs' || key === 'technicalSpecs' || key === 'testSpecs') {
                // Merge the specs instead of replacing
                feasibilityStudy[key] = { ...feasibilityStudy[key], ...updateData[key] };
                console.log(`Updated ${key}:`, feasibilityStudy[key]);
            } else if (key === 'acknowledged') {
                // Handle acknowledged field updates
                feasibilityStudy.acknowledged = { ...feasibilityStudy.acknowledged, ...updateData[key] };
                console.log(`Updated ${key}:`, feasibilityStudy[key]);
            }
            // Don't update status unless explicitly provided
        });

        // Save the updated study
        await feasibilityStudy.save();
        console.log('Feasibility study saved successfully');

        res.status(200).json(feasibilityStudy);
    } catch (err) {
        console.error('Update error:', err);
        res.status(500).json({
            message: 'Update failed',
            details: err.message
        });
    }
});

module.exports = router;