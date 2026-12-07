// ============================================================
// MongoDB connection (Mongoose)            Owner: Samar Chughtai
// Requirement FR-11: users and movies are stored in MongoDB so
// data is still there after the server restarts.
// ============================================================
const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
  }

  mongoose.connection.on('connected', () => console.log('MongoDB connected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));

  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = connectDB;
