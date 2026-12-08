// This part is where we import mongoose.
const mongoose = require('mongoose');

// This part is where we describe what a user looks like in the database.
// The password field only holds the hashed password, never the real one.
let userSchema = mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  }
});

// This part is where we create the User model so other files can use it.
let User = module.exports = mongoose.model('User', userSchema);
