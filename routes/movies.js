// ============================================================
// Movie routes                      Owner: Kristopher Baijnauth
//
// >>> KRIS: build your routes here (FR-01 to FR-06). <<<
//
// Samar's middleware is already imported for you. Use it exactly as
// shown in the comments below so the route restrictions (FR-10) work.
//
//   Method + route           Purpose           Middleware to add
//   GET  /movies             Movie list        (none - public)
//   GET  /movies/add         Show Add form     ensureLoggedIn
//   POST /movies/add         Save new movie    ensureLoggedIn, movieRules
//   GET  /movies/:id         Movie details     (none - public)
//   GET  /movies/:id/edit    Show Edit form    ensureLoggedIn, ensureOwner
//   POST /movies/:id/edit    Save changes      ensureLoggedIn, ensureOwner, movieRules
//   POST /movies/:id/delete  Delete movie      ensureLoggedIn, ensureOwner
//
// IMPORTANT: put GET /add ABOVE GET /:id, otherwise Express treats
// "add" as an id.
//
// Handy things you get from Samar's code:
//   req.session.user        -> { id, username } of the logged-in user (or undefined)
//   currentUser (in Pug)    -> same object, for showing Edit/Delete buttons to the owner
//   req.movie               -> the movie, already loaded by ensureOwner
//   req.session.flash = { type: 'success', text: 'Movie added.' }
//                           -> shows a friendly message on the next page (FR-12)
//   res.status(404).render('error', { title: 'Movie not found', message: '...' })
//                           -> friendly Not Found page (T11)
//
// When saving a new movie, set the owner from the session, never the form:
//   owner: req.session.user.id
// ============================================================
const express = require('express');
// const Movie = require('../models/Movie');
const { ensureLoggedIn, ensureOwner } = require('../middleware/auth'); // eslint-disable-line no-unused-vars
// const { movieRules, collectErrors } = require('../middleware/validation');

const router = express.Router();

// ---------- GET /movies (FR-01) ----------
// PLACEHOLDER so the app runs and login/logout have somewhere to land.
// KRIS: replace with a real query, e.g. const movies = await Movie.find().sort({ createdAt: -1 });
// The navbar search box sends ?q=... here, so you can filter by name.
router.get('/', (req, res) => {
  res.render('movies/index', { title: 'Movie List', movies: [] });
});

// ---------- GET  /movies/add       (FR-03) ----------  KRIS: add here, ensureLoggedIn
// ---------- POST /movies/add       (FR-03, FR-04) ---  KRIS: add here, ensureLoggedIn
// ---------- GET  /movies/:id       (FR-02) ----------  KRIS: add here, public
// ---------- GET  /movies/:id/edit  (FR-05) ----------  KRIS: add here, ensureLoggedIn, ensureOwner
// ---------- POST /movies/:id/edit  (FR-05) ----------  KRIS: add here, ensureLoggedIn, ensureOwner
// ---------- POST /movies/:id/delete (FR-06) ---------  KRIS: add here, ensureLoggedIn, ensureOwner

module.exports = router;
