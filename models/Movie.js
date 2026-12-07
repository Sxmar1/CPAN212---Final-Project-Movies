// ============================================================
// Movie model                       Owner: Kristopher Baijnauth
//
// >>> KRIS: finish this model (FR-01 to FR-06). <<<
//
// Only the `owner` field is filled in so far, because Samar's
// ownership middleware (middleware/auth.js -> ensureOwner) reads it.
// Please keep `owner` exactly as it is.
//
// Add these fields from Part 1, Section 4:
//   name         String    required, trimmed, 1-100 characters
//   description  String    required, trimmed, 10-1000 characters
//   year         Number    required, whole number, 1888 to current year
//   genres       [String]  required, at least one, from a fixed list
//   rating       Number    required, 0-10, one decimal allowed
//   createdAt    Date      automatic (timestamps option below)
// ============================================================
const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    // KRIS: add name, description, year, genres, rating here.

    // Set from the logged-in user in the route (req.session.user.id),
    // never from the form.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Movie', movieSchema);
