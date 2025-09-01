const Activity = require('../models/Activity');
const UsersInfo = require('../models/UsersInfo');

// Helper: Authenticate admin
async function authenticateAdmin(username, password) {
  const user = await UsersInfo.findOne({ username });
  if (!user) return false;
  const isMatch = await user.comparePassword(password);
  if (!isMatch) return false;
  if (user.role !== 'admin') return false;
  return true;
}

// Freeze Activity
exports.freezeActivity = async (req, res) => {
  const { username, password } = req.body;
  const { id } = req.params;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  const isAdmin = await authenticateAdmin(username, password);
  if (!isAdmin) {
    return res.status(403).json({ error: 'Admin authentication failed' });
  }
  const activity = await Activity.findByIdAndUpdate(id, { frozen: true }, { new: true });
  if (!activity) {
    return res.status(404).json({ error: 'Activity not found' });
  }
  res.json({ message: 'Activity frozen', activity });
};

// Unfreeze Activity
exports.unfreezeActivity = async (req, res) => {
  const { username, password } = req.body;
  const { id } = req.params;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  const isAdmin = await authenticateAdmin(username, password);
  if (!isAdmin) {
    return res.status(403).json({ error: 'Admin authentication failed' });
  }
  const activity = await Activity.findByIdAndUpdate(id, { frozen: false }, { new: true });
  if (!activity) {
    return res.status(404).json({ error: 'Activity not found' });
  }
  res.json({ message: 'Activity unfrozen', activity });
};

// Admin Auth (no state change)
exports.adminAuth = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  const user = await UsersInfo.findOne({ username });
  if (!user) return res.status(403).json({ error: 'Invalid credentials' });
  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(403).json({ error: 'Invalid credentials' });
  if (user.role !== 'admin') return res.status(403).json({ error: 'Not an admin' });
  return res.json({ success: true });
}; 