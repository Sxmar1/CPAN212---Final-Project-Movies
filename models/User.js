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

const SALT_ROUNDS = 10;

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

// Hash a plain-text password and store only the hash.
userSchema.methods.setPassword = async function setPassword(plainPassword) {
  this.passwordHash = await bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// Compare a login attempt against the stored hash.
userSchema.methods.checkPassword = function checkPassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

// Never send the hash out if a user document is ever turned into JSON.
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
