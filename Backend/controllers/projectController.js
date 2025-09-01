const path = require('path');
const fs = require('fs-extra');
const mongoose = require('mongoose');

const Project = require('../models/Project');
const Activity = require('../models/Activity'); // ✅ Import Activity model
const DesignDevActivity = require('../models/designdevactivity');

const generatePDF = require('../utils/generatePDF');
const generateExcel = require('../utils/generateExcel');

// ✅ Get all projects
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find();
    res.status(200).json(projects);
  } catch (err) {
    console.error("❌ Error fetching projects:", err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ✅ Create a new project
const createProject = async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const project = new Project({ name, description, status });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get activities for a specific project ID
const getActivitiesByProjectId = async (req, res) => {
  try {
    const { projectId } = req.params;
    const activities = await Activity.find({ projectId });

    if (!activities || activities.length === 0) {
      return res.status(404).json({ message: 'No activities found for this project' });
    }

    res.status(200).json(activities);
  } catch (err) {
    console.error("❌ Error fetching activities:", err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ✅ Create a new activity and generate PDF/Excel
const createActivity = async (req, res) => {
  const { projectId } = req.params;
  const activityData = req.body;

  try {
    // 1. Save activity in DB
    const newActivity = await Activity.create({ ...activityData, projectId });
    const activityId = newActivity._id.toString();

    // 2. Create upload path
    const rootDir = path.join(__dirname, '..', '..'); // resolves to project root
    const uploadDir = path.join(rootDir, 'uploads', projectId, activityId);
    fs.mkdirSync(folderPath, { recursive: true });

    // 3. Generate PDF
    const pdfPath = path.join(uploadDir, 'activity.pdf');
    await generatePDF(activityData, pdfPath);

    // 4. Generate Excel
    const excelPath = path.join(uploadDir, 'activity.xlsx');
    await generateExcel(activityData, excelPath);

    res.status(201).json({ message: 'Activity created and files generated', newActivity });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: 'Server error while creating activity' });
  }
};

// ✅ Get latest activity for a specific project ID
const getLatestActivityForProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const latestActivity = await Activity.findOne({ projectId })
      .sort({ createdAt: -1 });
    if (!latestActivity) {
      return res.status(404).json({ message: 'No activities found for this project' });
    }
    res.status(200).json(latestActivity);
  } catch (err) {
    console.error('❌ Error fetching latest activity:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET: All Design & Development Activities (sorted by order)
function getAllDesignDevActivities(req, res) {
    const { projectId } = req.query;
    
    let query = {};
    if (projectId) {
        query.projectId = projectId;
    }
    
    console.log('🔍 Fetching design & dev activities with query:', query);
    
    DesignDevActivity.find(query).sort({ order: 1 })
        .then(activities => {
            console.log('✅ Found activities:', activities.length);
            res.status(200).json(activities);
        })
        .catch(err => {
            console.error('❌ Error fetching design & dev activities:', err);
            res.status(500).json({ error: err.message });
        });
}

// ✅ Export all controllers
module.exports = {
  getAllProjects,
  createProject,
  getActivitiesByProjectId,
  createActivity, // ✅ Add this to export
  getLatestActivityForProject, // ✅ Export the new controller
  getAllDesignDevActivities // <-- add this line
};
