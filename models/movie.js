// This part is where we import mongoose.
const mongoose = require('mongoose');

// This part is where we describe what a movie looks like in the database.
let movieSchema = mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  genres: {
    type: [String],
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 0,
    max: 10
  },
  director: {
    type: String
  },
  imageUrl: {
    type: String
  },
  // This part is where we save the id of the user who added the movie.
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // This part is where we save the date the movie was added (used for sorting).
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// This part is where we create the Movie model so other files can use it.
let Movie = module.exports = mongoose.model('Movie', movieSchema);
