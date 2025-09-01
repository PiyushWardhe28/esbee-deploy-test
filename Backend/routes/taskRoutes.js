const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Project = require('../models/Project');
const TeamDetails = require('../models/TeamDetails');
const mongoose = require('mongoose');
const { sendTaskAssignmentEmail } = require('../utils/taskEmailService');

// ✅ Create new task
router.post('/', async (req, res) => {
    try {
        const { projectId, subEngineerId, taskDetails } = req.body;

        // Validate required fields
        if (!projectId || !subEngineerId || !taskDetails) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Get project to extract engineer
        const project = await Project.findById(projectId).populate('assignedEngineer');
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        // Verify sub-engineer exists
        const subEngineer = await TeamDetails.findById(subEngineerId);
        if (!subEngineer) {
            return res.status(404).json({ error: 'Sub-engineer not found' });
        }

        const newTask = new Task({
            date: new Date(),
            project: projectId,
            engineer: project.assignedEngineer.name,
            subEngineer: subEngineerId,
            taskDetails,
            status: false
        });

        await newTask.save();
        res.status(201).json(newTask);
    } catch (err) {
        console.error('❌ Error creating task:', err);
        res.status(500).json({ error: 'Failed to create task' });
    }
});

// ✅ Get all tasks (For future use)
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate('project', 'name _id')
            .populate('subEngineer', 'name _id department')
            .lean(); // Convert to plain JS objects

        // Transform data to ensure consistent structure
        const formattedTasks = tasks.map(task => ({
            ...task,
            project: task.project ? {
                _id: task.project._id,
                name: task.project.name
            } : null,
            subEngineer: task.subEngineer ? {
                _id: task.subEngineer._id,
                name: task.subEngineer.name,
                department: task.subEngineer.department
            } : null
        }));

        res.json(formattedTasks);
    } catch (err) {
        console.error('❌ Error fetching tasks:', err);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );
        res.json(task);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update task' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.error('❌ Error deleting task:', err);
        res.status(500).json({ error: 'Failed to delete task' });
    }
});

// ✅ Update task (for editing)
router.put('/:id', async (req, res) => {
    try {
        const { projectId, subEngineerId, taskDetails } = req.body;

        // Enhanced validation
        if (!projectId || !subEngineerId || !taskDetails) {
            return res.status(400).json({
                error: 'Missing required fields',
                received: { projectId, subEngineerId, taskDetails }
            });
        }

        // Validate projectId format
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                error: 'Invalid project ID format',
                received: projectId
            });
        }

        // Check if project exists
        const project = await Project.findById(projectId).populate('assignedEngineer');
        if (!project) {
            return res.status(404).json({
                error: 'Project not found',
                projectId: projectId
            });
        }

        // Check if sub-engineer exists
        const subEngineer = await TeamDetails.findById(subEngineerId);
        if (!subEngineer) {
            return res.status(404).json({
                error: 'Sub-engineer not found',
                subEngineerId: subEngineerId
            });
        }

        // Update the task
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            {
                project: projectId,
                engineer: project.assignedEngineer?.name || 'Unassigned',
                subEngineer: subEngineerId,
                taskDetails,
            },
            { new: true }
        ).populate('project', 'name')
            .populate('subEngineer', 'name role');

        if (!updatedTask) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Enhanced response
        res.json({
            ...updatedTask._doc,
            project: updatedTask.project?.name || project.name,
            projectId: projectId, // Explicitly include ID
            subEngineer: updatedTask.subEngineer?.name || subEngineer.name,
            subEngineerId: subEngineerId // Explicitly include ID
        });
    } catch (err) {
        console.error('Error updating task:', {
            message: err.message,
            stack: err.stack,
            body: req.body
        });
        res.status(500).json({
            error: 'Failed to update task',
            details: err.message
        });
    }
});

// For trigger task assign-mail

router.post('/send-assignment-email', async (req, res) => {
    try {
        console.log('Email request received:', {
            to: req.body.subEngineerEmail,
            project: req.body.projectName
        });

        const emailResult = await sendTaskAssignmentEmail(req.body);

        if (!emailResult.success) {
            console.error('Email failed:', emailResult.error);
            return res.status(400).json({
                success: false,
                error: emailResult.error,
                type: emailResult.error.split(':')[0] // Extract error type
            });
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Email route crashed:', err);
        res.status(500).json({
            success: false,
            error: 'SERVER_ERROR: Failed to process email',
            details: err.message
        });
    }
});

module.exports = router;