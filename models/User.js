// This part is where we describe how a user is saved in MongoDB.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// This part is where we set how strong the password hashing is. 10 is the usual choice.
const SALT_ROUNDS = 10;

// This part is where we set the fields of a user and the message to show if a rule fails.
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required.'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters.'],
      maxlength: [30, 'Username must be 30 characters or fewer.'],
      match: [/^[A-Za-z0-9_]+$/, 'Username can only use letters, numbers and underscores.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address.'],
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// This part is where we turn the plain password into a hash and save only the hash.
userSchema.methods.setPassword = async function (plainPassword) {
  this.passwordHash = await bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// This part is where we check a login password against the saved hash (gives true or false).
userSchema.methods.checkPassword = async function (plainPassword) {
  return await bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
