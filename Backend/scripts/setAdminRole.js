const mongoose = require('mongoose');
const UsersInfo = require('../models/UsersInfo');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ppd_project';

async function setAdminRole() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const admin = await UsersInfo.findOne({ username: 'Admin' });
  if (!admin) {
    console.log('No user with username "Admin" found.');
    process.exit(1);
  }
  admin.role = 'admin';
  await admin.save();
  console.log('Admin user role set to admin successfully.');
  process.exit(0);
}

setAdminRole().catch(err => { console.error(err); process.exit(1); }); 