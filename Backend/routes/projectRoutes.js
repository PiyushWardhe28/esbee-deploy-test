// routes/projectRoutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Project = require('../models/Project');
const Activity = require('../models/Activity');
const CustomerDetails = require('../models/customerdetails');
const { sendAlertEmail } = require('../utils/emailService');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/projects/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Add ObjectId validation middleware
router.param('projectId', (req, res, next, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid project ID format' });
  }
  next();
});

// ✅ Moved to top to avoid route conflicts
router.get('/for-tasks', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('assignedEngineer', 'name _id')
      .select('name assignedEngineer');

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// Create new project with file upload
router.post('/', upload.single('projectPicture'), async (req, res) => {
  try {
    const { name, category, commodity, assignedEngineer, customer, location, startDate, endDate } = req.body;

    const projectData = {
      name,
      category,
      commodity,
      assignedEngineer,
      customer,
      location,
      startDate,
      endDate
    };

    if (req.file) {
      projectData.projectPicture = `/uploads/projects/${req.file.filename}`;
    }

    const newProject = new Project(projectData);
    await newProject.save();

    // Automatically create 3 predefined activities for the new project
    const predefinedActivities = [
      {
        projectId: newProject._id,
        name: 'Marketing Input',
        description: 'Marketing input and analysis for the project',
        sequence: 1
      },
      {
        projectId: newProject._id,
        name: 'Feasibility Study',
        description: 'Feasibility study and analysis',
        sequence: 2
      },
      {
        projectId: newProject._id,
        name: 'Design and Development Plan',
        description: 'Design and development planning phase',
        sequence: 3
      }
    ];

    try {
      await Activity.insertMany(predefinedActivities);
      console.log('✅ Created 3 predefined activities for project:', newProject._id);
    } catch (activityError) {
      console.error('❌ Error creating predefined activities:', activityError);
      // Don't fail the project creation if activity creation fails
    }

    res.status(201).json(newProject);
  } catch (err) {
    console.error("❌ Error adding project:", err);
    res.status(400).json({ error: err.message });
  }
});

// Get all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate({
        path: 'customer',
        select: 'name email mobile customerType'
      })
      .populate({
        path: 'assignedEngineer',
        select: 'name email'
      });

    // Fetch marketing input data for each project to get customer type
    const projectsWithMarketingData = await Promise.all(
      projects.map(async (project) => {
        try {
          // Find activities for this project
          const activities = await Activity.find({ projectId: project._id });

          // Find marketing input data for the marketing activity
          let marketingCustomerType = null;
          for (const activity of activities) {
            if (activity.name === 'Marketing Input') {
              const marketingInput = await require('../models/MarketingInput').findOne({
                activityId: activity._id,
                specType: 'general'
              });
              if (marketingInput && marketingInput.generalSpecification) {
                marketingCustomerType = marketingInput.generalSpecification.customerType;
                break;
              }
            }
          }

          return {
            ...project.toObject(),
            marketingCustomerType
          };
        } catch (err) {
          console.error(`Error fetching marketing data for project ${project._id}:`, err);
          return {
            ...project.toObject(),
            marketingCustomerType: null
          };
        }
      })
    );

    res.status(200).json(projectsWithMarketingData);
  } catch (err) {
    console.error("❌ Error fetching projects:", err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get single project by ID
router.get('/:projectId', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate({
        path: 'customer',
        select: 'name email mobile'
      })
      .populate({
        path: 'assignedEngineer',
        select: 'name email'
      });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.status(200).json(project);
  } catch (err) {
    console.error("❌ Error fetching project:", err);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// Get activities for a project (NEW consistent endpoint)
router.get('/:projectId/activities', async (req, res) => {
  try {
    const activities = await Activity.find({ projectId: req.params.projectId }).sort({ sequence: 1 });
    res.json(activities);
  } catch (err) {
    console.error("❌ Error fetching project activities:", err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new activity
router.post('/:projectId/activities', async (req, res) => {
  const {
    name,
    description,
    startDate,
    endDate,
    productType,
    productCategory,
    application,
    proposedVolume
  } = req.body;

  try {
    const newActivity = new Activity({
      projectId: req.params.projectId,
      name,
      description,
      startDate,
      endDate,
      productType,
      productCategory,
      application,
      proposedVolume,
    });

    await newActivity.save();
    res.status(201).json(newActivity);
  } catch (error) {
    console.error('❌ Failed to save activity:', error);
    res.status(500).json({ error: 'Failed to save activity' });
  }
});

// Send alert email to engineer
router.post('/:projectId/send-alert', async (req, res) => {
  const { engineerEmail, engineerName, pendingActivities } = req.body;

  console.log('--- /projects/:projectId/send-alert called ---');
  console.log('projectId:', req.params.projectId);
  console.log('engineerEmail:', engineerEmail);
  console.log('engineerName:', engineerName);
  console.log('pendingActivities:', pendingActivities);

  if (!req.params.projectId || req.params.projectId === 'undefined' || req.params.projectId === 'null') {
    return res.status(400).json({ error: 'Invalid or missing projectId in URL.' });
  }

  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const result = await sendAlertEmail(engineerEmail, engineerName, project.name, pendingActivities);

    if (result.success) {
      res.status(200).json({ message: 'Alert email sent successfully', messageId: result.messageId });
    } else {
      console.error('❌ sendAlertEmail failed:', result);
      res.status(500).json({ error: 'Failed to send alert email', details: result.error, fullError: result.fullError });
    }
  } catch (error) {
    console.error('❌ Error sending alert email:', error, error && error.stack);
    res.status(500).json({ error: 'Failed to send alert email', fullError: error });
  }
});

module.exports = router;