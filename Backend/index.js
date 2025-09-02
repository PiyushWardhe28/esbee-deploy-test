import dotenv from 'dotenv';
dotenv.config(); // Must be at the top before using process.env

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS middleware - allow your Vite frontend on localhost:5173 AND Vercel deployment
const allowedOrigins = [
  'http://localhost:5173', // Local development
  process.env.FRONTEND_URL, // Your Vercel URL will go here
  'https://*.vercel.app' // Allow all Vercel deployments
].filter(Boolean); // Remove any undefined values

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.some(allowedOrigin => {
      return origin === allowedOrigin ||
        (allowedOrigin.includes('*') && origin.endsWith(allowedOrigin.split('*')[1]));
    })) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
  allowedHeaders: ['Authorization', 'Content-Type']
}));

// Built-in middleware to parse JSON bodies
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const designReviewDir = path.join(uploadDir, 'design-reviews');
if (!fs.existsSync(designReviewDir)) {
  fs.mkdirSync(designReviewDir, { recursive: true });
}

const projectsUploadDir = path.join(uploadDir, 'projects');
if (!fs.existsSync(projectsUploadDir)) {
  fs.mkdirSync(projectsUploadDir);
}

// Serve uploaded files from /uploads as static assets
app.use('/uploads', express.static(uploadDir));

// Import route modules
import userInputRoutes from './routes/userInputRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import marketingInputRoutes from './routes/marketingInput.js';
import customerRoutes from './routes/customerdetails.js';
import marketingInputFilesRouter from './routes/marketingInputFiles.js';
import cftDetailsRoutes from './routes/cftDetails.js';
import feasibilityStudyRoutes from './routes/feasibilityStudy.js';
import remarkRoutes from './routes/remarkRoutes.js';
import userAuthRoutes from './routes/userAuth.js';
import feasibilityStudyFilesRoutes from './routes/feasibilityStudyFiles.js';
import taskRoutes from './routes/taskRoutes.js';
import designReviewRoutes from './routes/designReviewRoutes.js';
import designReviewFiles from './routes/designReviewFiles.js';
import projectRunningReviewRoutes from './routes/projectRunningReviews.js';

// Mount routes on API paths
app.use('/api/user-inputs', userInputRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/marketing-input', marketingInputRoutes);
app.use('/api/customerdetails', customerRoutes);
app.use('/api/marketing-input-files', marketingInputFilesRouter);
app.use('/api/cft-details', cftDetailsRoutes);
app.use('/api/feasibility-study', feasibilityStudyRoutes);
app.use('/api/feasibility-study-files', feasibilityStudyFilesRoutes);
app.use('/api/remarks', remarkRoutes);
app.use('/api/auth', userAuthRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/design-review', designReviewRoutes);
app.use('/api/design-review-files', designReviewFiles);
app.use('/api/project-running-reviews', projectRunningReviewRoutes);

// Handle unhandled routes with clear JSON 404 (good for frontend debugging)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Connect to MongoDB with fallback URI if .env MONGO_URI is not set
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ppd_project';

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ MongoDB connected');
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
}).catch(err => console.error('❌ MongoDB connection error:', err));

console.log('JWT Secret:', process.env.JWT_SECRET ? 'Loaded successfully' : 'NOT LOADED!');
export default app;