// ============================================================
// Access-control middleware                Owner: Samar Chughtai
// FR-10: restrict add, edit and delete. Guests and non-owners are
// blocked, even when they type the URL in directly.
//
// How Kris uses these in routes/movies.js:
//   router.get('/add',          ensureLoggedIn, ...)
//   router.post('/add',         ensureLoggedIn, ...)
//   router.get('/:id/edit',     ensureLoggedIn, ensureOwner, ...)
//   router.post('/:id/edit',    ensureLoggedIn, ensureOwner, ...)
//   router.post('/:id/delete',  ensureLoggedIn, ensureOwner, ...)
//
// ensureOwner loads the movie and puts it on req.movie, so the
// route does not need to look it up again.
// ============================================================
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

// Only logged-in users get through. Guests go to the login page and
// come back to the page they wanted after logging in.
function ensureLoggedIn(req, res, next) {
  if (req.session.user) return next();

  if (req.method === 'GET') {
    req.session.returnTo = req.originalUrl;
  }
  req.session.flash = { type: 'error', text: 'Please log in to continue.' };
  return res.redirect('/login');
}

// Only guests get through (login and register pages).
function ensureGuest(req, res, next) {
  if (!req.session.user) return next();

  req.session.flash = { type: 'info', text: 'You are already logged in.' };
  return res.redirect('/movies');
}

// Only the user who added the movie gets through.
// Use after ensureLoggedIn.
async function ensureOwner(req, res, next) {
  try {
    const { id } = req.params;

    // Invalid ID like /movies/abc -> friendly Not Found page, no crash (T11).
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.',
      });
    }

    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.',
      });
    }

    if (!movie.owner || movie.owner.toString() !== req.session.user.id) {
      req.session.flash = {
        type: 'error',
        text: 'You can only edit or delete movies that you added.',
      };
      return res.redirect(`/movies/${id}`);
    }

    req.movie = movie;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { ensureLoggedIn, ensureGuest, ensureOwner };
