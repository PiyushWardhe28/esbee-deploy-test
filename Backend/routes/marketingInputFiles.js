const express = require('express');
const router = express.Router();
const multer = require('multer');
const MarketingInputFile = require('../models/MarketingInputFile');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// POST /api/marketing-input-files/upload
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { activityId } = req.body;

        if (!activityId) {
            // Clean up the uploaded file if activityId is missing
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: 'activityId is required' });
        }

        const newFile = new MarketingInputFile({
            activityId,
            originalname: req.file.originalname,
            filename: req.file.filename,
            path: `/uploads/${req.file.filename}`,  // Store web-accessible path only
            systemPath: req.file.path,  // Keep original path for internal use
            size: req.file.size,
            mimetype: req.file.mimetype,
            uploadDate: new Date()
        });

        const savedFile = await newFile.save();
        res.status(201).json(savedFile);
    } catch (error) {
        console.error('❌ Error uploading file:', error);
        if (req.file) {
            fs.unlinkSync(req.file.path); // Clean up if error occurs
        }
        res.status(500).json({ message: 'Server error', error });
    }
});

// GET /api/marketing-input-files/:activityId
router.get('/:activityId', async (req, res) => {
    try {
        const { activityId } = req.params;
        const files = await MarketingInputFile.find({ activityId });
        res.json(files);
    } catch (error) {
        console.error('Error fetching files:', error);
        res.status(500).json({ message: 'Server error', error });
    }
});

// DELETE /api/marketing-input-files/:id
router.delete('/:id', async (req, res) => {
    try {
        const file = await MarketingInputFile.findById(req.params.id);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        // Delete file from filesystem
        fs.unlinkSync(file.systemPath);

        // Delete record from database
        await MarketingInputFile.findByIdAndDelete(req.params.id);

        res.json({ message: 'File deleted successfully' });
    } catch (error) {
        console.error('Error deleting file:', error);
        res.status(500).json({ message: 'Server error', error });
    }
});

module.exports = router;