// ============================================================
// User model                               Owner: Samar Chughtai
// Fields follow Part 1, Section 4 (database design):
//   username      String  required, unique, 3-30 chars, letters/numbers/underscores
//   email         String  required, unique, valid format, stored lowercase
//   passwordHash  String  required, hash only (plain password is never saved)
//   createdAt     Date    automatic
// ============================================================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// How many times bcrypt scrambles the password. 10 is the usual choice.
const SALT_ROUNDS = 10;

// Note: [true, 'message'] means "this rule, and this message if it fails".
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
  // Adds createdAt automatically when a user is made.
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Our own methods. Every user from the database can call these,
// for example: await user.setPassword('abc12345')
// (They use "function" instead of "=>" so that "this" means the user.)

// Turn the plain password into a hash and save only the hash.
userSchema.methods.setPassword = async function (plainPassword) {
  this.passwordHash = await bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// Check a login attempt against the saved hash. Gives back true or false.
userSchema.methods.checkPassword = async function (plainPassword) {
  return await bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
