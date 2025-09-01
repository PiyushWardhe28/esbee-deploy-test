const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Setup Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Activity file upload endpoint
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        const { activityId } = req.body;
        const filePath = req.file.path;

        // Save filePath to your DB (example with MongoDB)
        const db = require('../db'); // replace with your DB handler
        await db.activities.updateOne({ _id: activityId }, { $set: { file: filePath } });

        res.json({ message: 'File uploaded successfully', filePath });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to upload file' });
    }
});

module.exports = router;
