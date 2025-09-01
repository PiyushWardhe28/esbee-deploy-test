import express from 'express';
import multer from 'multer';
import DesignReviewFile from '../models/DesignReviewFile.js';

const router = express.Router();

// Configure multer to use memory storage instead of disk storage
const upload = multer({
    storage: multer.memoryStorage(), // Store file in memory as buffer
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    }
});

// Upload endpoint - Modified to store file data in MongoDB
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        const { activityId } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Create a virtual path for compatibility (not used for actual storage)
        const virtualPath = `mongodb://${req.file.originalname}`;

        const file = new DesignReviewFile({
            filename: req.file.originalname, // Use original name as filename
            originalName: req.file.originalname,
            path: virtualPath, // Virtual path for compatibility
            size: req.file.size,
            mimetype: req.file.mimetype,
            activityId: activityId,
            // Store the file buffer data in a new field
            fileData: req.file.buffer, // This stores the actual file content
        });

        await file.save();
        res.json({
            message: 'File uploaded successfully to database',
            filename: file.filename,
            originalName: file.originalName,
            size: file.size,
            activityId: file.activityId,
            uploadedAt: file.uploadedAt,
            _id: file._id
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get files by activityId - Updated to exclude fileData for performance
// routes/designReviewFiles.js - Update the GET endpoint
router.get('/:activityId', async (req, res) => {
    try {
        const files = await DesignReviewFile.find(
            { activityId: req.params.activityId },
            { fileData: 0 } // Exclude the large fileData field for listing
        ).sort({ uploadedAt: -1 }); // Sort by upload date, newest first

        res.json(files);
    } catch (error) {
        console.error('Files retrieval error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Download file - Modified to serve file from MongoDB
router.get('/download/:id', async (req, res) => {
    try {
        const file = await DesignReviewFile.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        if (!file.fileData) {
            return res.status(404).json({ error: 'File data not found' });
        }

        // Set appropriate headers for file download
        res.set({
            'Content-Type': file.mimetype,
            'Content-Disposition': `attachment; filename="${encodeURIComponent(file.originalName)}"`,
            'Content-Length': file.size
        });

        // Send the file data stored in MongoDB
        res.send(file.fileData);
    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({ error: 'Failed to download file' });
    }
});

// Export the router
export default router;