const mongoose = require('mongoose');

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

    year: {
      type: Number,
      required: true,
      min: 1888,
      validate: {
        // Checked each time, so the newest allowed year updates by itself.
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
