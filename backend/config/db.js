import mongoose from 'mongoose';

/**
 * MongoDB Connection Handler
 * Connects to MongoDB Atlas or local MongoDB using Mongoose.
 * Implements graceful fallback to ensure the app continues to operate for viva/demo.
 */
let isConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/juicetech';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000, // Quick timeout to avoid blocking server if offline
    });
    isConnected = true;
    console.log(`✅ [MongoDB Connected]: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.warn(`⚠️ [MongoDB Warning]: Unable to connect to MongoDB (${error.message}).`);
    console.warn(`💡 [Fallback Mode]: Backend will operate in memory-mock mode for viva demonstration!`);
    isConnected = false;
  }
};

export const getDBStatus = () => {
  return isConnected && mongoose.connection.readyState === 1;
};
