const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const activityController = require('../controllers/projectController');
const DesignDevActivity = require('../models/designdevactivity');
const DesignDevActivityFiles = require('../models/designdevactivityfiles');
const checkFrozenActivity = require('../middleware/checkFrozenActivity');
const DesignReview = require('../models/DesignReview');

const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');

// ✅ Setup multer storage config at the top
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });
const uploadMiddleware = upload.none();

// ✅ NUCLEAR OPTION: Atomic duplicate prevention WITHOUT transaction locking
const checkDuplicateAtomic = async (req, res, next) => {
    try {
        const { name, projectId } = req.body;

        if (!name || !projectId) {
            return next();
        }

        // ATOMIC CHECK: Check for duplicates without transactions
        const existingActivity = await Activity.findOne({
            name: name.trim(),
            projectId: projectId
        }).collation({ locale: 'en', strength: 2 });

        if (existingActivity) {
            console.log("💥 NUCLEAR DUPLICATE BLOCKED:", {
                name,
                projectId,
                existingId: existingActivity._id
            });

            return res.status(409).json({
                error: `${name} activity already exists for this project`,
                existingActivityId: existingActivity._id,
                duplicate: true
            });
        }

        next();
    } catch (err) {
        console.error("💥 ATOMIC CHECK ERROR:", err);
        next();
    }
};

// ✅ BLOODY HELL DESIGN REVIEW SPECIFIC CHECK
const checkDesignReviewNuclear = async (req, res, next) => {
    try {
        const { name, projectId } = req.body;

        if (name && name.trim().toLowerCase() === 'design review' && projectId) {
            // ULTRA-AGGRESSIVE duplicate check
            const existingDesignReview = await Activity.findOne({
                $or: [
                    { name: 'Design Review', projectId },
                    { name: 'design review', projectId },
                    { name: 'DESIGN REVIEW', projectId }
                ]
            }).collation({ locale: 'en', strength: 2 });

            if (existingDesignReview) {
                console.log("💥 BLOODY HELL: Design Review already exists!", {
                    projectId,
                    existingId: existingDesignReview._id,
                    existingName: existingDesignReview.name
                });

                return res.status(409).json({
                    error: "Design Review activity already exists for this project",
                    existingActivityId: existingDesignReview._id,
                    duplicate: true
                });
            }
        }
        next();
    } catch (err) {
        console.error("💥 DESIGN REVIEW CHECK ERROR:", err);
        next();
    }
};

// ✅ POST: Create activity using projectId in the route (new format)
router.post('/projects/:projectId/activities', activityController.createActivity);

// ✅ POST: Create activity via request body - WITH NUCLEAR DUPLICATE PROTECTION
router.post('/', checkDuplicateAtomic, checkDesignReviewNuclear, async (req, res) => {
    try {
        console.log("🚨 ATOMIC ACTIVITY CREATION:", req.body);
        const { name, projectId, ...otherFields } = req.body;

        if (!name || !projectId) {
            return res.status(400).json({ error: "Name and projectId are required" });
        }

        // FINAL ATOMIC CHECK (paranoia mode)
        const finalCheck = await Activity.findOne({
            name: name.trim(),
            projectId: projectId
        }).collation({ locale: 'en', strength: 2 });

        if (finalCheck) {
            return res.status(409).json({
                error: `${name} activity already exists`,
                existingActivityId: finalCheck._id,
                duplicate: true
            });
        }

        const newActivity = new Activity({
            name: name.trim(),
            projectId,
            ...otherFields,
            createdAt: new Date()
        });

        await newActivity.save();

        console.log("✅ ATOMIC ACTIVITY CREATED:", newActivity);
        res.status(201).json(newActivity);

    } catch (err) {
        console.error("💥 ATOMIC CREATION FAILED:", err);
        res.status(500).json({ error: err.message });
    }
});

// ✅ DELETE: Activity by ID (for cleaning duplicates)
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Activity.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Activity not found' });

        console.log("✅ DUPLICATE DELETED:", deleted._id);
        res.status(200).json({ message: 'Activity deleted', deletedId: deleted._id });
    } catch (err) {
        console.error("❌ DELETE ERROR:", err);
        res.status(500).json({ error: err.message });
    }
});

// POST: Create a single Design & Development Activity
router.post('/designdevactivities', async (req, res) => {
    try {
        console.log('🔍 Creating single design & development activity:', req.body);

        // Get the current highest order value
        const maxOrder = await DesignDevActivity.findOne().sort({ order: -1 }).select('order');
        const newOrder = (maxOrder?.order || -1) + 1;

        // Extract only the fields that the model expects
        const { activityId, ...validFields } = req.body;

        const activityData = {
            ...validFields,
            order: newOrder
        };

        console.log('🔍 Processed activity data:', activityData);

        const newActivity = new DesignDevActivity(activityData);
        const saved = await newActivity.save();

        console.log('✅ Single design & development activity created:', saved);
        res.status(201).json(saved);
    } catch (err) {
        console.error('❌ Error creating single design & development activity:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST: Bulk insert Design & Development Activities
router.post('/designdevactivities/bulk', async (req, res) => {
    try {
        const activities = req.body.activities;
        if (!Array.isArray(activities)) {
            return res.status(400).json({ error: 'activities must be an array' });
        }

        // Get the current highest order value
        const maxOrder = await DesignDevActivity.findOne().sort({ order: -1 }).select('order');
        const startOrder = (maxOrder?.order || -1) + 1;

        // Add order field to each activity
        const activitiesWithOrder = activities.map((activity, index) => ({
            ...activity,
            order: startOrder + index
        }));

        const saved = await DesignDevActivity.insertMany(activitiesWithOrder);
        res.status(201).json(saved);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST: Upload signature file for a design & development activity
router.post('/designdevactivities/:activityId/upload-signature', checkFrozenActivity, upload.single('file'), async (req, res) => {
    const { activityId } = req.params;
    const { field } = req.body;
    const filePath = req.file?.path;
    if (!filePath || !['signature1', 'signature2'].includes(field)) {
        return res.status(400).json({ error: 'File upload failed or invalid field' });
    }
    try {
        let fileDoc = await DesignDevActivityFiles.findOne({ activityId });
        if (!fileDoc) {
            fileDoc = new DesignDevActivityFiles({ activityId });
        }
        fileDoc[field] = filePath;
        await fileDoc.save();
        res.status(200).json({ message: 'Signature uploaded', file: fileDoc });
    } catch (err) {
        console.error('❌ Error uploading signature file:', err);
        res.status(500).json({ error: 'Server error uploading signature' });
    }
});

// POST: Upload attachment for a design & development activity
router.post('/designdevactivities/upload-attachment', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const { originalname, filename, path: filePath, size, mimetype } = req.file;
    const attachment = {
        originalname,
        filename,
        path: filePath,
        size,
        mimetype,
        uploadDate: new Date()
    };
    res.status(200).json({ attachment });
});

// PUT: Update a design & development activity by ID
router.put('/designdevactivities/:id', async (req, res) => {
    try {
        console.log('🔍 Updating design & development activity:', req.params.id, req.body);
        const updated = await DesignDevActivity.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updated) return res.status(404).json({ error: 'Activity not found' });
        console.log('✅ Activity updated successfully:', updated);
        res.status(200).json(updated);
    } catch (err) {
        console.error('❌ Error updating design & development activity:', err);
        res.status(500).json({ error: err.message });
    }
});

// PUT: Update a design & development activity by ID
router.put('/designdevactivities/reorder', async (req, res) => {
    console.log("Received reorder request with body:", req.body);
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds)) {
        return res.status(400).json({ error: 'orderedIds must be an array' });
    }

    try {
        // 1. Validate all IDs
        const invalidIds = orderedIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
        if (invalidIds.length > 0) {
            return res.status(400).json({
                error: 'Invalid activity IDs',
                invalidIds
            });
        }

        // 2. Update all documents in order (simplified without transactions)
        await Promise.all(orderedIds.map((id, index) =>
            DesignDevActivity.findByIdAndUpdate(id, { order: index }, { new: false })
        ));

        // 3. Return the newly ordered list
        const updatedActivities = await DesignDevActivity.find().sort({ order: 1 });

        res.status(200).json({
            message: 'Order updated successfully',
            activities: updatedActivities
        });
    } catch (err) {
        console.error('❌ Reorder Error:', err.stack);
        res.status(500).json({
            error: 'Failed to update order',
            details: err.message
        });
    }
});

// PUT: Submit/Update Design Review (only update provided fields)
router.put('/:activityId/design-review', upload.any(), async (req, res) => {
    try {
        const { activityId } = req.params;

        console.log('🔍 Received form data:', req.body);

        // Parse the form data - CAPITALIZE the type first!
        let { type, attendees, reviewPoints, conclusion } = req.body;

        // CAPITALIZE the type to match enum
        type = type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();

        if (!type) {
            return res.status(400).json({ error: 'Type is required' });
        }

        // Validate the type with CORRECT enum values
        const validTypes = ['Initial', 'Intermediate', 'Final'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                error: 'Valid type (Initial, Intermediate, or Final) is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(activityId)) {
            return res.status(400).json({ error: 'Invalid activity ID' });
        }

        // Get the activity
        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        // Parse JSON data
        const parsedAttendees = attendees ? JSON.parse(attendees) : [];
        const parsedReviewPoints = reviewPoints ? JSON.parse(reviewPoints) : [];

        // Handle file uploads
        const signatureFiles = {};
        req.files.forEach((file, index) => {
            if (file.fieldname.startsWith('signature')) {
                signatureFiles[file.fieldname] = {
                    data: file.buffer,
                    contentType: file.mimetype
                };
            }
        });

        // Prepare review data
        const reviewData = {
            attendees: parsedAttendees.map((attendee, index) => ({
                ...attendee,
                signature: signatureFiles[`signature${index}`] || null
            })),
            reviewPoints: parsedReviewPoints,
            conclusion: conclusion || '',
            status: 'Completed'
        };

        // Handle approval signature
        if (type.toLowerCase() === 'final') {
            const approvalFile = req.files.find(file => file.fieldname === 'approvalSignature');
            if (approvalFile) {
                reviewData.approvalSignature = {
                    data: approvalFile.buffer,
                    contentType: approvalFile.mimetype
                };
            }
        }

        // Find or create design review
        let designReview = await DesignReview.findOne({ activityId });

        if (designReview) {
            // Update BOTH the type field AND the specific review section
            designReview.set({
                type: type,
                [type.toLowerCase()]: reviewData
            });
            await designReview.save();
            console.log('✅ Design Review updated for type:', type, designReview);
        } else {
            // Create new review
            designReview = new DesignReview({
                activityId,
                projectId: activity.projectId,
                type: type,
                [type.toLowerCase()]: reviewData
            });
            await designReview.save();
            console.log('✅ Design Review created for type:', type, designReview);
        }

        res.status(200).json(designReview);
    } catch (err) {
        console.error('❌ Error updating design review:', err);
        if (err instanceof SyntaxError) {
            return res.status(400).json({ error: 'Invalid JSON data in form fields' });
        }
        res.status(500).json({ error: err.message });
    }
});

// DELETE: Delete a design & development activity by ID
router.delete('/designdevactivities/:id', async (req, res) => {
    try {
        console.log('🔍 Deleting design & development activity:', req.params.id);
        const deleted = await DesignDevActivity.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Activity not found' });
        console.log('✅ Activity deleted successfully:', deleted);
        res.status(200).json({ message: 'Activity deleted' });
    } catch (err) {
        console.error('❌ Error deleting design & development activity:', err);
        res.status(500).json({ error: err.message });
    }
});

// ✅ POST: Upload file for an activity
router.post('/:activityId/upload', checkFrozenActivity, upload.single('file'), async (req, res) => {
    const { activityId } = req.params;
    const filePath = req.file?.path;

    if (!filePath) {
        return res.status(400).json({ error: 'File upload failed' });
    }

    try {
        const updatedActivity = await Activity.findByIdAndUpdate(
            activityId,
            { file: filePath },
            { new: true }
        );

        if (!updatedActivity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        res.status(200).json({
            message: 'File uploaded and activity updated successfully',
            activity: updatedActivity,
        });
    } catch (err) {
        console.error('❌ Error updating activity with file:', err);
        res.status(500).json({ error: 'Server error updating activity' });
    }
});

// Freeze an activity
router.post('/:id/freeze', require('../controllers/freezeController').freezeActivity);

// Unfreeze an activity
router.post('/:id/unfreeze', require('../controllers/freezeController').unfreezeActivity);

// Admin authentication check (no state change)
router.post('/admin-auth', require('../controllers/freezeController').adminAuth);

// ✅ GET: Get a specific activity by ID (for Design Review page) - ADDED THIS ROUTE
router.get('/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(activityId)) {
            return res.status(400).json({ error: 'Invalid activity ID' });
        }

        // Find the activity
        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        res.status(200).json(activity);
    } catch (err) {
        console.error('❌ Error fetching activity:', err);
        res.status(500).json({ error: 'Server error fetching activity' });
    }
});

// ✅ GET: Activities by project ID - UPDATED TO SORT BY CREATEDAT
router.get('/project/:projectId', async (req, res) => {
    try {
        console.log(`🔎 Fetching activities for projectId: ${req.params.projectId}`);
        const activities = await Activity.find({ projectId: req.params.projectId })
            .sort({ createdAt: 1 });
        res.json(activities);
    } catch (err) {
        console.error("❌ Error fetching activities by project ID:", err);
        res.status(500).json({ message: err.message });
    }
});

// GET: All Design & Development Activities (sorted by order)
router.get('/designdevactivities', require('../controllers/projectController').getAllDesignDevActivities);

// GET: Fetch signature files for a list of activity IDs (comma-separated)
router.get('/designdevactivities/files', async (req, res) => {
    const ids = req.query.ids;
    if (!ids) return res.status(400).json({ error: 'No activity IDs provided' });
    const idArr = ids.split(',');
    try {
        const files = await DesignDevActivityFiles.find({ activityId: { $in: idArr } });
        res.status(200).json(files);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ GET: Single activity by ID WITHOUT populate
router.get('/:id', async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid activity ID' });
    }
    try {
        const activity = await Activity.findById(req.params.id);
        if (!activity) return res.status(404).json({ error: 'Activity not found' });
        res.json(activity);
    } catch (err) {
        console.error('❌ Error fetching activity by ID:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET: Get all design reviews for an activity
router.get('/:activityId/design-reviews', async (req, res) => {
    try {
        const { activityId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(activityId)) {
            return res.status(400).json({ error: 'Invalid activity ID' });
        }

        const designReview = await DesignReview.findOne({ activityId });

        if (!designReview) {
            return res.status(404).json({ error: 'No design reviews found for this activity' });
        }

        res.status(200).json(designReview);
    } catch (err) {
        console.error('❌ Error fetching design reviews:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET: Get design review by activity ID - ADDED THIS ROUTE
router.get('/:activityId/design-review', async (req, res) => {
    try {
        const { activityId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(activityId)) {
            return res.status(400).json({ error: 'Invalid activity ID' });
        }

        const designReview = await DesignReview.findOne({ activityId });

        if (!designReview) {
            return res.status(404).json({ error: 'Design review not found' });
        }

        res.status(200).json(designReview);
    } catch (err) {
        console.error('❌ Error fetching design review:', err);
        res.status(500).json({ error: 'Server error fetching design review' });
    }
});

// GET: Get specific review type for an activity
router.get('/:activityId/design-review/:reviewType', async (req, res) => {
    try {
        const { activityId, reviewType } = req.params;

        if (!mongoose.Types.ObjectId.isValid(activityId)) {
            return res.status(400).json({ error: 'Invalid activity ID' });
        }

        // Validate review type
        const validTypes = ['initial', 'intermediate', 'final'];
        if (!validTypes.includes(reviewType.toLowerCase())) {
            return res.status(400).json({ error: 'Invalid review type' });
        }

        const designReview = await DesignReview.findOne({ activityId });

        if (!designReview) {
            return res.status(404).json({ error: 'No design reviews found' });
        }

        // Get the specific review type data
        const reviewData = designReview[reviewType];

        if (!reviewData) {
            return res.status(404).json({ error: `${reviewType} review not found` });
        }

        res.status(200).json(reviewData);
    } catch (err) {
        console.error('❌ Error fetching design review:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;