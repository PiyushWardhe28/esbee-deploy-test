const Activity = require('../models/Activity');

// Middleware to check if activity is frozen
const checkFrozenActivity = async (req, res, next) => {
    try {
        // For remark routes, the ID in params is the remark ID, not the activity ID
        // We need to get the activityId from body or query parameters
        let activityId = null;
        
        // Safely check req.body and req.query
        if (req.body && req.body.activityId) {
            activityId = req.body.activityId;
        } else if (req.query && req.query.activityId) {
            activityId = req.query.activityId;
        }
        
        // Only use params.activityId if it's explicitly set (for other routes)
        if (!activityId && req.params && req.params.activityId) {
            activityId = req.params.activityId;
        }
        
        console.log('🔍 checkFrozenActivity - activityId:', activityId);
        console.log('🔍 checkFrozenActivity - req.params:', req.params);
        console.log('🔍 checkFrozenActivity - req.body:', req.body);
        console.log('🔍 checkFrozenActivity - req.query:', req.query);
        console.log('🔍 checkFrozenActivity - req.method:', req.method);
        
        if (!activityId) {
            console.log('❌ No activityId found, blocking request');
            return res.status(400).json({ error: 'Activity ID is required for frozen activity check' });
        }

        const activity = await Activity.findById(activityId);
        
        if (!activity) {
            console.log('⚠️ Activity not found for ID:', activityId, '- allowing request to proceed');
            // Don't block the request if activity doesn't exist
            // Let the actual remark operations handle their own validation
            req.activity = null;
            next();
            return;
        }

        console.log('✅ Activity found, frozen status:', activity.frozen);

        // Check if activity is frozen
        if (activity.frozen) {
            console.log('❌ Activity is frozen, blocking request');
            return res.status(403).json({ 
                error: 'Activity is frozen and cannot be modified. Please unfreeze the activity first.',
                frozen: true,
                activityId: activityId
            });
        }

        console.log('✅ Activity is not frozen, allowing request');
        // Add activity to request for use in other middleware or routes
        req.activity = activity;
        next();
    } catch (error) {
        console.error('❌ Error in checkFrozenActivity:', error);
        return res.status(500).json({ error: 'Server error while checking activity status' });
    }
};

module.exports = checkFrozenActivity; 