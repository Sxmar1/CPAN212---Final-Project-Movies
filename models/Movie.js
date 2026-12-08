// This part is where we describe how a movie is saved in MongoDB.
const mongoose = require('mongoose');

// This part is where we list the genres a user can pick from.
const genres = [
  'Action',
  'Comedy',
  'Drama',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'Animation',
  'Documentary'
];

// This part is where we set the fields of a movie and the rules for each one.
const movieSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000
    },

    // This part is where the year must be a whole number and not in the future.
    year: {
      type: Number,
      required: true,
      min: 1888,
      validate: {
        validator: value => Number.isInteger(value) && value <= new Date().getFullYear(),
        message: 'Release year must be a whole number and not in the future.'
      }
    },

    genres: {
      type: [String],
      required: true,
      enum: genres,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: 'Select at least one genre.'
      }
    },

    // This part is where the rating must be 0 to 10 with only one decimal place.
    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      validate: {
        validator: function (value) {
          return Number.isInteger(value * 10);
        },
        message: 'Rating can have only one decimal place.'
      }
    },

    director: {
      type: String,
      trim: true,
      maxlength: 100
    },

    imageUrl: {
      type: String,
      trim: true
    },

    // This part is where we save which user added the movie.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Movie', movieSchema);
module.exports.genres = genres;
