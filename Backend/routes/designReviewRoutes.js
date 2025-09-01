import express from 'express';
import DesignReview from '../models/DesignReview.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';

const router = express.Router();

// Get directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads/signatures');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'signature-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// ✅ Upload attendee signature
router.post('/upload-signature', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Return the signature URL
        res.json({
            success: true,
            signatureUrl: `/uploads/signatures/${req.file.filename}`,
            filename: req.file.originalname
        });

    } catch (err) {
        console.error('Error uploading signature:', err);
        res.status(500).json({ error: 'Failed to upload signature' });
    }
});

// ✅ Submit a design review
router.put('/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        const { type, attendees, reviewPoints, conclusion } = req.body;

        if (!type) return res.status(400).json({ error: 'type is required' });

        const reviewType = String(type).toLowerCase();

        // Find or create design review
        let designReview = await DesignReview.findOne({ activityId });

        if (!designReview) {
            // Create new if doesn't exist
            designReview = new DesignReview({
                activityId,
                projectId: req.body.projectId,
                type: reviewType.charAt(0).toUpperCase() + reviewType.slice(1),
                status: 'Pending'
            });
        }

        // Update the specific review type
        designReview[reviewType] = {
            attendees: attendees || [],
            reviewPoints: reviewPoints || [],
            conclusion: conclusion || '',
            status: 'Submitted'
        };

        await designReview.save();
        res.json(designReview);
    } catch (err) {
        console.error('Error submitting design review:', err);
        res.status(500).json({
            error: 'Failed to submit design review',
            details: err.message
        });
    }
});

// ✅ Get design review by activity ID
router.get('/activity/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        const designReview = await DesignReview.findOne({ activityId });

        if (!designReview) {
            return res.status(404).json({ error: 'Design review not found' });
        }

        res.json(designReview);
    } catch (err) {
        console.error('Error fetching design review:', err);
        res.status(500).json({ error: err.message });
    }
});

// ✅ Get all design reviews
router.get('/', async (req, res) => {
    try {
        const reviews = await DesignReview.find().sort({ createdAt: -1 }).lean();
        res.json(reviews);
    } catch (err) {
        console.error('Error fetching reviews:', err);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});

export default router;