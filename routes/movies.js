const express = require('express');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const { ensureLoggedIn, ensureOwner } = require('../middleware/auth');
const { movieRules, collectErrors } = require('../middleware/validation');

const router = express.Router();
const genres = Movie.genres;

// Sort choices for the filter sidebar: value -> label shown in the dropdown
const sortOptions = {
  newest: 'Recently added',
  'rating-high': 'Rating: high to low',
  'rating-low': 'Rating: low to high',
  'year-new': 'Release: newest first',
  'year-old': 'Release: oldest first'
};

const sortQueries = {
  newest: { createdAt: -1 },
  'rating-high': { rating: -1, createdAt: -1 },
  'rating-low': { rating: 1, createdAt: -1 },
  'year-new': { year: -1, createdAt: -1 },
  'year-old': { year: 1, createdAt: -1 }
};

// GET /movies
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    const q = req.query.q || '';
    const genre = req.query.genre || '';
    const sort = sortQueries[req.query.sort] ? req.query.sort : 'newest';

    if (typeof q === 'string' && q.trim()) {
      const search = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.name = { $regex: search, $options: 'i' };
    }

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

// GET /movies/add
router.get('/add', ensureLoggedIn, (req, res) => {
  res.render('movies/add', {
    title: 'Add Movie',
    genres,
    movie: {},
    errors: {}
  });
});

// POST /movies/add
router.post('/add', ensureLoggedIn, movieRules, async (req, res, next) => {
  try {
    const errors = collectErrors(req);

    if (Object.keys(errors).length > 0) {
      return res.status(400).render('movies/add', {
        title: 'Add Movie',
        genres,
        movie: req.body,
        errors
      });
    }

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

// GET /movies/:id
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.'
      });
    }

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

// GET /movies/:id/edit
router.get('/:id/edit', ensureLoggedIn, ensureOwner, (req, res) => {
  res.render('movies/edit', {
    title: 'Edit Movie',
    genres,
    movie: req.movie,
    errors: {}
  });
});

// POST /movies/:id/edit
router.post('/:id/edit', ensureLoggedIn, ensureOwner, movieRules, async (req, res, next) => {
  try {
    const errors = collectErrors(req);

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

// POST /movies/:id/delete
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
