// This part is where we connect the app to MongoDB using Mongoose,
// so users and movies are still saved after the server restarts.
const mongoose = require('mongoose');

async function connectDB(uri) {
  // This part is where we stop early if the database address is missing.
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
  }

  // This part is where we print a message when the database connects, fails or disconnects.
  mongoose.connection.on('connected', () => console.log('MongoDB connected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));

  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = connectDB;
