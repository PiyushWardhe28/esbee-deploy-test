// // server.js
// const express = require('express');
// const mongoose = require('mongoose');
// const dotenv = require('dotenv');

// // Load environment variables from .env
// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Log Mongo URI for debugging (optional)
// console.log('Mongo URI:', process.env.MONGO_URI);

// // Middleware to parse JSON
// app.use(express.json());

// // ✅ Import project routes
// const projectRoutes = require('./routes/projectRoutes');
// app.use('/api/projects', projectRoutes);

// // ✅ Import and mount user input routes
// const userInputRoutes = require('./routes/userInputRoutes');
// app.use('/api/user-inputs', userInputRoutes);

// ✅ Import and mount feasibility study files routes
const feasibilityStudyFilesRoutes = require('./routes/feasibilityStudyFiles');
app.use('/api/feasibility-study-files', feasibilityStudyFilesRoutes);

// Test Route
// app.get('/', (req, res) => {
//   res.send('Hello from backend!');
// });

// // MongoDB Connection
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('✅ MongoDB connected'))
//   .catch(err => console.error('❌ MongoDB connection error:', err));

// // Start the server
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });
