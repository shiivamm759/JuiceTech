import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, getDBStatus } from './config/db.js';
import { isSupabaseReady, testSupabaseConnection } from './config/supabase.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import juiceRoutes from './routes/juiceRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import walletRoutes from './routes/walletRoutes.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB (if configured)
connectDB();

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

const PORT = process.env.PORT || 5001;

// Start standalone HTTP listener when not in Vercel serverless environment
if (process.env.VERCEL !== '1' && !process.env.VERCEL) {
  app.listen(PORT, async () => {
    console.log(`🚀 [JuiceTech Server] Running on http://localhost:${PORT}`);
    console.log(`📡 [API Health Check]: http://localhost:${PORT}/api/health`);
    if (isSupabaseReady()) {
      const check = await testSupabaseConnection();
      console.log(`💾 [Database Engine] Supabase Status: ${check.message}`);
    } else {
      console.log(`💾 [Database Engine] Using In-Memory Fallback Store (Set SUPABASE_URL in .env to connect Supabase)`);
    }
  });
}

export default app;
