import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getDBStatus } from './config/db.js';
import { isSupabaseReady, testSupabaseConnection } from './config/supabase.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import juiceRoutes from './routes/juiceRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import helpdeskRoutes from './routes/helpdeskRoutes.js';

dotenv.config();

const app = express();

// Middlewares
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

// API Request Logger for Viva demonstration
app.use((req, res, next) => {
  console.log(`[API ${req.method}] ${req.url}`);
  next();
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/juices', juiceRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/helpdesk', helpdeskRoutes);

// Health check endpoint with database reporting
app.get('/api/health', async (req, res) => {
  let dbEngine = 'In-Memory Fallback Store (Viva Offline)';
  let dbStatus = 'healthy_fallback';

  if (isSupabaseReady()) {
    const test = await testSupabaseConnection();
    dbEngine = 'Supabase (PostgreSQL)';
    dbStatus = test.ready ? 'connected' : 'error: ' + test.message;
  } else if (getDBStatus()) {
    dbEngine = 'MongoDB (Atlas/Mongoose)';
    dbStatus = 'connected';
  }

  res.json({
    status: 'online',
    project: 'JuiceTech - Fruit Juice Subscription Platform',
    course: 'INT252 - Web App Development with ReactJS',
    university: 'Lovely Professional University',
    databaseEngine: dbEngine,
    databaseStatus: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// Global 404 handler for unknown routes
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found on server.` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

export default app;
