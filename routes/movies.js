// This part is where we import what the movie routes need.
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { check, validationResult } = require('express-validator');
let Movie = require('../models/movie');

// This part is where we list the genres a user can pick from.
const genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Animation', 'Documentary'];

// This part is where we list the "Sort by" choices and how MongoDB should sort for each one.
// -1 means highest or newest first, 1 means lowest or oldest first.
const sortOptions = {
  'newest': { label: 'Recently added', sort: { createdAt: -1 } },
  'rating-high': { label: 'Rating: high to low', sort: { rating: -1 } },
  'rating-low': { label: 'Rating: low to high', sort: { rating: 1 } },
  'year-new': { label: 'Release: newest first', sort: { year: -1 } },
  'year-old': { label: 'Release: oldest first', sort: { year: 1 } }
};

// This part is where only logged-in users can continue. Guests go to the login page.
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  req.session.message = { type: 'error', text: 'Please log in to continue.' };
  res.redirect('/users/login');
}

// This part is where we show the "Movie not found" page.
function notFound(res) {
  res.status(404).render('error', {
    title: 'Movie not found',
    text: 'We could not find that movie. It may have been deleted.'
  });
}

// This part is where we check everything the user typed in the movie form.
async function checkMovie(req) {
  // This part is where we make genres always a list, because one ticked box is sent as plain text.
  let picked = req.body.genres || [];
  if (typeof picked === 'string') {
    picked = [picked];
  }
  req.body.genres = picked;

  await check('name', 'Movie name must be 1 to 100 characters.').trim().isLength({ min: 1, max: 100 }).run(req);
  await check('description', 'Description must be 10 to 1000 characters.').trim().isLength({ min: 10, max: 1000 }).run(req);
  await check('year', 'Release year must be between 1888 and this year.')
    .isInt({ min: 1888, max: new Date().getFullYear() }).run(req);
  await check('genres', 'Please select at least one genre.')
    .custom(function (value) {
      return value.length > 0 && value.every(function (genre) { return genres.includes(genre); });
    }).run(req);
  await check('rating', 'Rating must be a number from 0 to 10 with at most one decimal (e.g. 7.5).')
    .isFloat({ min: 0, max: 10 }).matches(/^\d+(\.\d)?$/).run(req);
  await check('director', 'Director name must be 100 characters or fewer.').optional({ values: 'falsy' })
    .trim().isLength({ max: 100 }).run(req);
  await check('imageUrl', 'Please enter a valid image URL (starting with http or https).').optional({ values: 'falsy' })
    .trim().isURL({ protocols: ['http', 'https'], require_protocol: true }).run(req);

  return validationResult(req).mapped();
}

// This part is where we copy the form values onto the movie.
function fillMovie(movie, body) {
  movie.name = body.name;
  movie.description = body.description;
  movie.year = body.year;
  movie.genres = body.genres;
  movie.rating = body.rating;
  movie.director = body.director || undefined;
  movie.imageUrl = body.imageUrl || undefined;
}

// This part is where we show the movie list with search, genre filter and sorting.
router.get('/', async function (req, res, next) {
  try {
    let q = req.query.q || '';
    let genre = req.query.genre || '';
    let sort = req.query.sort || 'newest';
    if (!sortOptions[sort]) {
      sort = 'newest';
    }

    let query = {};

    // This part is where we search by movie name (part of the name is fine, capitals do not matter).
    // The replace() line makes symbols like ( or ? count as normal letters.
    if (q.trim() !== '') {
      let search = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.name = { $regex: search, $options: 'i' };
    }

    // This part is where we only show movies of the chosen genre.
    if (genres.includes(genre)) {
      query.genres = genre;
    }

    let movies = await Movie.find(query).sort(sortOptions[sort].sort);

    res.render('movies', {
      title: 'Movie List',
      movies: movies,
      genres: genres,
      sortOptions: sortOptions,
      q: q,
      genre: genre,
      sort: sort
    });
  } catch (err) {
    next(err);
  }
});

// This part is where we show the Add Movie form and save a new movie (logged-in users only).
router.route('/add')
  .get(ensureAuthenticated, function (req, res) {
    res.render('add_movie', { title: 'Add Movie', genres: genres, movie: {}, errors: {} });
  })
  .post(ensureAuthenticated, async function (req, res, next) {
    try {
      let errors = await checkMovie(req);

      // This part is where we show the form again with the error messages.
      if (Object.keys(errors).length > 0) {
        return res.render('add_movie', { title: 'Add Movie', genres: genres, movie: req.body, errors: errors });
      }

      // This part is where we save the movie with the logged-in user as the owner.
      let movie = new Movie();
      fillMovie(movie, req.body);
      movie.owner = req.user._id;
      await movie.save();

      req.session.message = { type: 'success', text: 'Movie added.' };
      res.redirect('/movies/' + movie._id);
    } catch (err) {
      next(err);
    }
  });

// This part is where we show the Edit Movie form and save the changes (owner only).
router.route('/edit/:id')
  .get(ensureAuthenticated, async function (req, res, next) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return notFound(res);
      }
      let movie = await Movie.findById(req.params.id);
      if (!movie) {
        return notFound(res);
      }

      // This part is where we block users who did not add this movie.
      if (!movie.owner.equals(req.user._id)) {
        req.session.message = { type: 'error', text: 'You can only edit or delete movies that you added.' };
        return res.redirect('/movies/' + movie._id);
      }

      res.render('edit_movie', { title: 'Edit Movie', genres: genres, movie: movie, errors: {} });
    } catch (err) {
      next(err);
    }
  })
  .post(ensureAuthenticated, async function (req, res, next) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return notFound(res);
      }
      let movie = await Movie.findById(req.params.id);
      if (!movie) {
        return notFound(res);
      }

      // This part is where we block users who did not add this movie.
      if (!movie.owner.equals(req.user._id)) {
        req.session.message = { type: 'error', text: 'You can only edit or delete movies that you added.' };
        return res.redirect('/movies/' + movie._id);
      }

      let errors = await checkMovie(req);

      // This part is where we show the form again with the error messages.
      if (Object.keys(errors).length > 0) {
        req.body._id = movie._id;
        return res.render('edit_movie', { title: 'Edit Movie', genres: genres, movie: req.body, errors: errors });
      }

      // This part is where we update the movie and save it.
      fillMovie(movie, req.body);
      await movie.save();

      req.session.message = { type: 'success', text: 'Movie updated.' };
      res.redirect('/movies/' + movie._id);
    } catch (err) {
      next(err);
    }
  });

// This part is where we show the details of one movie, and delete it with an AJAX DELETE request.
router.route('/:id')
  .get(async function (req, res, next) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return notFound(res);
      }

      // This part is where we find the movie and also get the username of the user who added it.
      let movie = await Movie.findById(req.params.id).populate('owner', 'username');
      if (!movie) {
        return notFound(res);
      }

      res.render('movie', { title: movie.name, movie: movie });
    } catch (err) {
      next(err);
    }
  })
  .delete(async function (req, res, next) {
    try {
      // This part is where we stop guests and users who did not add this movie.
      if (!req.isAuthenticated()) {
        return res.status(401).send('Please log in to continue.');
      }
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).send('Movie not found.');
      }
      let movie = await Movie.findById(req.params.id);
      if (!movie) {
        return res.status(404).send('Movie not found.');
      }
      if (!movie.owner.equals(req.user._id)) {
        return res.status(403).send('You can only delete movies that you added.');
      }

      await Movie.deleteOne({ _id: movie._id });

      req.session.message = { type: 'success', text: 'Movie deleted.' };
      res.send('Successfully Deleted');
    } catch (err) {
      next(err);
    }
  });

module.exports = router;
