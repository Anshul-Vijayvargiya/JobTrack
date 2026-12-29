import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB, getDBStatus } from './config/db.js';
import { isCloudinaryConfigured } from './config/cloudinary.js';
import applicationRoutes from './routes/applicationRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import followUpRoutes from './routes/followUpRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import authRoutes from './routes/authRoutes.js';
import gmailRoutes from './routes/gmailRoutes.js';
import { requireAuth } from './middleware/auth.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    // Allow requests without an Origin header (e.g. curl, health checks) or matching allowedOrigins
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

// Serve locally uploaded resume PDFs when Cloudinary is not configured
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbConnected: getDBStatus(),
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
});

app.use('/api/auth', authRoutes);

// Ensure database is connected before handling CRUD routes
function requireDB(req, res, next) {
  if (!getDBStatus()) {
    return res.status(503).json({
      message:
        'Database not connected. Configure MONGODB_URI in server/.env and restart the server.',
    });
  }
  next();
}

app.use('/api/applications', requireDB, requireAuth, applicationRoutes);
app.use('/api/interviews', requireDB, requireAuth, interviewRoutes);
app.use('/api/followups', requireDB, requireAuth, followUpRoutes);
app.use('/api/resumes', requireDB, requireAuth, resumeRoutes);
app.use('/api/gmail', requireDB, gmailRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

function startServer() {
  app.listen(PORT, () => {
    console.log(`JobTrack server listening on http://localhost:${PORT}`);
  });
  // Connect to MongoDB in the background so port binding is never delayed
  connectDB();
}

startServer();
