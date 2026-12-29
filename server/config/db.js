import mongoose from 'mongoose';

let isConnected = false;

mongoose.connection.on('connected', () => {
  isConnected = true;
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
});

mongoose.connection.on('error', () => {
  isConnected = false;
});

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn(
      'MONGODB_URI is not set in server/.env. Running without MongoDB connection.'
    );
    isConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('Connected to MongoDB Atlas');
    return true;
  } catch (error) {
    isConnected = false;
    console.error('MongoDB connection error:', error.message);
    return false;
  }
}

export function getDBStatus() {
  return isConnected && mongoose.connection.readyState === 1;
}
