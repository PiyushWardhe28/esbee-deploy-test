const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const FeasibilityStudyFiles = require('../models/FeasibilityStudyFiles');

// Ensure uploads/feasibility-studies directory exists
const uploadDir = path.join(process.cwd(), 'uploads', 'feasibility-studies');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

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

// POST /api/feasibility-study-files/upload
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        const { feasibilityStudyId } = req.body;
        if (!req.file || !feasibilityStudyId) {
            // Clean up the uploaded file if feasibilityStudyId is missing
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: 'File and feasibilityStudyId are required' });
        }
        const newFile = new FeasibilityStudyFiles({
            feasibilityStudyId,
            filename: req.file.filename,
            path: `/uploads/feasibility-studies/${req.file.filename}`,
            mimetype: req.file.mimetype,
            size: req.file.size,
        });
        const savedFile = await newFile.save();
        res.status(201).json(savedFile);
    } catch (error) {
        console.error('Error uploading file:', error);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ message: 'File upload failed', error: error.message });
    }
});

// GET /api/feasibility-study-files/:feasibilityStudyId
router.get('/:feasibilityStudyId', async (req, res) => {
    try {
        const { feasibilityStudyId } = req.params;
        const files = await FeasibilityStudyFiles.find({ feasibilityStudyId });
        res.json(files);
    } catch (error) {
        console.error('Error fetching files:', error);
        res.status(500).json({ message: 'Error fetching files', error: error.message });
    }
});

// DELETE /api/feasibility-study-files/:id
router.delete('/:id', async (req, res) => {
    try {
        const file = await FeasibilityStudyFiles.findById(req.params.id);
        if (!file) return res.status(404).json({ message: 'File not found' });
        // Delete file from filesystem
        fs.unlinkSync(path.join(process.cwd(), file.path));
        await FeasibilityStudyFiles.findByIdAndDelete(req.params.id);
        res.json({ message: 'File deleted successfully' });
    } catch (error) {
        console.error('Error deleting file:', error);
        res.status(500).json({ message: 'Error deleting file', error: error.message });
    }
});

module.exports = router; 