import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod = null;

/**
 * Connects to MongoDB.
 * - If MONGO_URI is a real URI, uses it directly.
 * - Otherwise spins up an in-memory MongoDB instance for local development.
 */
const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    const isPlaceholder =
      !uri ||
      uri === 'your_mongodb_uri' ||
      (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://'));

    if (isPlaceholder) {
      console.log('⚠️  No valid MONGO_URI found — starting in-memory MongoDB for local dev...');
      mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      console.log(`🧪 In-memory MongoDB URI: ${uri}`);
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
