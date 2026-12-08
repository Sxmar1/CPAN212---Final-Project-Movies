// This part is where we handle all the movie pages: list, details, add, edit and delete.
const express = require('express');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const { ensureLoggedIn, ensureOwner } = require('../middleware/auth');
const { movieRules, collectErrors } = require('../middleware/validation');

const router = express.Router();
const genres = Movie.genres;

// This part is where we list the sort choices shown in the "Sort by" dropdown.
const sortOptions = {
  newest: 'Recently added',
  'rating-high': 'Rating: high to low',
  'rating-low': 'Rating: low to high',
  'year-new': 'Release: newest first',
  'year-old': 'Release: oldest first'
};

// This part is where each sort choice is turned into a MongoDB sort order.
const sortQueries = {
  newest: { createdAt: -1 },
  'rating-high': { rating: -1, createdAt: -1 },
  'rating-low': { rating: 1, createdAt: -1 },
  'year-new': { year: -1, createdAt: -1 },
  'year-old': { year: 1, createdAt: -1 }
};

// This part is where we show the movie list with search, genre filter and sorting.
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    const q = req.query.q || '';
    const genre = req.query.genre || '';
    const sort = sortQueries[req.query.sort] ? req.query.sort : 'newest';

    // This part is where we search by movie name (not case sensitive, part of the name is fine).
    if (typeof q === 'string' && q.trim()) {
      const search = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.name = { $regex: search, $options: 'i' };
    }

    // This part is where we only show movies of the chosen genre.
    if (genres.includes(genre)) {
      filter.genres = genre;
    }

    const movies = await Movie.find(filter).sort(sortQueries[sort]);

    res.render('movies/index', {
      title: 'Movie List',
      movies,
      genres,
      sortOptions,
      q,
      genre,
      sort
    });
  } catch (err) {
    next(err);
  }
});

// This part is where we show the empty Add Movie form (logged-in users only).
router.get('/add', ensureLoggedIn, (req, res) => {
  res.render('movies/add', {
    title: 'Add Movie',
    genres,
    movie: {},
    errors: {}
  });
});

// This part is where we save a new movie from the Add Movie form.
router.post('/add', ensureLoggedIn, movieRules, async (req, res, next) => {
  try {
    const errors = collectErrors(req);

    // This part is where we show the form again if something is wrong.
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('movies/add', {
        title: 'Add Movie',
        genres,
        movie: req.body,
        errors
      });
    }

    // This part is where we create the movie and set the logged-in user as the owner.
    const movie = await Movie.create({
      name: req.body.name,
      description: req.body.description,
      year: req.body.year,
      genres: req.body.genres,
      rating: req.body.rating,
      director: req.body.director || undefined,
      imageUrl: req.body.imageUrl || undefined,
      owner: req.session.user.id
    });

    req.session.flash = {
      type: 'success',
      text: 'Movie added.'
    };

    res.redirect('/movies/' + movie._id);
  } catch (err) {
    next(err);
  }
});

// This part is where we show the details page for one movie.
router.get('/:id', async (req, res, next) => {
  try {
    // This part is where we show "Movie not found" if the ID is not valid.
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.'
      });
    }

    // This part is where we find the movie and also get the owner's username.
    const movie = await Movie.findById(req.params.id)
      .populate('owner', 'username');

    if (!movie) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.'
      });
    }

    res.render('movies/details', {
      title: movie.name,
      movie
    });
  } catch (err) {
    next(err);
  }
});

// This part is where we show the Edit Movie form (only the owner can open it).
router.get('/:id/edit', ensureLoggedIn, ensureOwner, (req, res) => {
  res.render('movies/edit', {
    title: 'Edit Movie',
    genres,
    movie: req.movie,
    errors: {}
  });
});

// This part is where we save the changes from the Edit Movie form.
router.post('/:id/edit', ensureLoggedIn, ensureOwner, movieRules, async (req, res, next) => {
  try {
    const errors = collectErrors(req);

    // This part is where we show the form again if something is wrong.
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('movies/edit', {
        title: 'Edit Movie',
        genres,
        movie: {
          ...req.body,
          _id: req.movie._id
        },
        errors
      });
    }

    // This part is where we update the movie with the new values and save it.
    const movie = req.movie;

    movie.name = req.body.name;
    movie.description = req.body.description;
    movie.year = req.body.year;
    movie.genres = req.body.genres;
    movie.rating = req.body.rating;
    movie.director = req.body.director || undefined;
    movie.imageUrl = req.body.imageUrl || undefined;

    await movie.save();

    req.session.flash = {
      type: 'success',
      text: 'Movie updated.'
    };

    res.redirect('/movies/' + movie._id);
  } catch (err) {
    next(err);
  }
});

// This part is where we delete a movie (only the owner can do this).
router.post('/:id/delete', ensureLoggedIn, ensureOwner, async (req, res, next) => {
  try {
    await req.movie.deleteOne();

    req.session.flash = {
      type: 'success',
      text: 'Movie deleted.'
    };

    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
