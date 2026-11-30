import app from './app.js';
import { connectDB } from './config/db.js';
import { isSupabaseReady, testSupabaseConnection } from './config/supabase.js';

// Connect to MongoDB (if configured)
connectDB();

const PORT = process.env.PORT || 5001;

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

export default app;
