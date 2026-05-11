import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export async function connectDB() {
  const dbUri = process.env.MONGO_URI || process.env.DB_URI;
  if (!dbUri) {
    throw new Error('MONGO_URI or DB_URI is not defined in environment variables');
  }

  try {
    await mongoose.connect(dbUri);
    console.log('MongoDB connection established');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }
}

export default mongoose.connection;