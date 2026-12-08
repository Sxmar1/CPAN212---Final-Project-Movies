// This part is where we check who is allowed to see a page.
// Guests and users who do not own a movie are blocked, even if they type the address directly.
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

// This part is where only logged-in users can continue.
// Guests are sent to the login page, and we remember the page they wanted.
function ensureLoggedIn(req, res, next) {
  if (req.session.user) return next();

  if (req.method === 'GET') {
    req.session.returnTo = req.originalUrl;
  }
  req.session.flash = { type: 'error', text: 'Please log in to continue.' };
  return res.redirect('/login');
}

// This part is where only guests can continue (used for the login and register pages).
function ensureGuest(req, res, next) {
  if (!req.session.user) return next();

  req.session.flash = { type: 'info', text: 'You are already logged in.' };
  return res.redirect('/movies');
}

// This part is where only the user who added the movie can edit or delete it.
// It finds the movie and saves it on req.movie so the route can use it.
async function ensureOwner(req, res, next) {
  try {
    const id = req.params.id;

    // This part is where we show "Movie not found" if the ID is not valid (like /movies/abc).
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.',
      });
    }

    // This part is where we show "Movie not found" if no movie has this ID.
    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).render('error', {
        title: 'Movie not found',
        message: 'We could not find that movie. It may have been deleted.',
      });
    }

    // This part is where we block the user if they did not add this movie.
    if (!movie.owner || movie.owner.toString() !== req.session.user.id) {
      req.session.flash = {
        type: 'error',
        text: 'You can only edit or delete movies that you added.',
      };
      return res.redirect('/movies/' + id);
    }

    req.movie = movie;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { ensureLoggedIn, ensureGuest, ensureOwner };
