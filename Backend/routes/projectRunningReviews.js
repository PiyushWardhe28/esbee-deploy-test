const express = require('express');
const router = express.Router();
const ProjectRunningReview = require('../models/ProjectRunningReview');
const Project = require('../models/Project'); // Assuming you have a Project model

// Get all project running reviews
router.get('/', async (req, res) => {
    try {
        const reviews = await ProjectRunningReview.find()
            .populate('projectId')
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get review by project ID
router.get('/project/:projectId', async (req, res) => {
    try {
        const review = await ProjectRunningReview.findOne({
            projectId: req.params.projectId
        }).populate('projectId');

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        res.json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create or update project running review
router.post('/', async (req, res) => {
    try {
        const {
            projectId,
            projectName,
            engineerName,
            customerName,
            startDate,
            endDate,
            productCategory,
            status,
            dateEntries,
            hodRemark
        } = req.body;

        // Check if review already exists
        let review = await ProjectRunningReview.findOne({ projectId });

        if (review) {
            // Update existing review
            review.projectName = projectName;
            review.engineerName = engineerName;
            review.customerName = customerName;
            review.startDate = startDate;
            review.endDate = endDate;
            review.productCategory = productCategory;
            review.status = status;
            review.dateEntries = dateEntries;
            review.hodRemark = hodRemark;
        } else {
            // Create new review
            review = new ProjectRunningReview({
                projectId,
                projectName,
                engineerName,
                customerName,
                startDate,
                endDate,
                productCategory,
                status,
                dateEntries,
                hodRemark
            });
        }

        const savedReview = await review.save();
        res.status(201).json(savedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Add date entry to existing review
router.post('/:reviewId/date-entries', async (req, res) => {
    try {
        const review = await ProjectRunningReview.findById(req.params.reviewId);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        review.dateEntries.push(req.body);
        const updatedReview = await review.save();

        res.json(updatedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update completion status for a date entry
router.patch('/:reviewId/date-entries/:entryIndex', async (req, res) => {
    try {
        const { completionStatus } = req.body;
        const review = await ProjectRunningReview.findById(req.params.reviewId);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (req.params.entryIndex >= review.dateEntries.length) {
            return res.status(404).json({ message: 'Date entry not found' });
        }

        review.dateEntries[req.params.entryIndex].completionStatus = completionStatus;
        const updatedReview = await review.save();

        res.json(updatedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete route
// Delete a project running review
router.delete('/:id', async (req, res) => {
    try {
        const review = await ProjectRunningReview.findByIdAndDelete(req.params.id);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update or Edit Route
// Update a project running review
router.put('/:id', async (req, res) => {
    try {
        const {
            projectName,
            engineerName,
            customerName,
            startDate,
            endDate,
            productCategory,
            status,
            dateEntries,
            hodRemark
        } = req.body;

        const updatedReview = await ProjectRunningReview.findByIdAndUpdate(
            req.params.id,
            {
                projectName,
                engineerName,
                customerName,
                startDate,
                endDate,
                productCategory,
                status,
                dateEntries,
                hodRemark
            },
            { new: true, runValidators: true }
        );

        if (!updatedReview) {
            return res.status(404).json({ message: 'Review not found' });
        }

        res.json(updatedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;