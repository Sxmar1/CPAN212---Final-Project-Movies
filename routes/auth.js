// ============================================================
// Account routes                           Owner: Samar Chughtai
//   GET  /register   Show registration form   Guest only   (FR-07)
//   POST /register   Create account           Guest only   (FR-07)
//   GET  /login      Show login form          Guest only   (FR-08)
//   POST /login      Log in                   Guest only   (FR-08)
//   POST /logout     End session              Logged in    (FR-09)
// ============================================================
const express = require('express');
const User = require('../models/User');
const { ensureGuest, ensureLoggedIn } = require('../middleware/auth');
const { registerRules, loginRules, collectErrors } = require('../middleware/validation');

const router = express.Router();

// Start a fresh session for the user (prevents session fixation),
// then send them to the page they wanted or to the movie list.
function startSession(req, user, message, callback) {
  const returnTo = req.session.returnTo;
  req.session.regenerate((err) => {
    if (err) return callback(err);
    req.session.user = { id: user._id.toString(), username: user.username };
    req.session.flash = { type: 'success', text: message };
    return req.session.save((saveErr) => callback(saveErr, returnTo || '/movies'));
  });
}

// ---------- Register ----------
router.get('/register', ensureGuest, (req, res) => {
  res.render('auth/register', { title: 'Register', values: {}, errors: {} });
});

router.post('/register', ensureGuest, registerRules, async (req, res, next) => {
  const { username, email, password } = req.body;
  const values = { username, email }; // never send passwords back to the form
  const errors = collectErrors(req);

  try {
    // Duplicate checks (T07). Only run if the field itself was valid.
    if (!errors.email && (await User.exists({ email }))) {
      errors.email = 'An account with this email already exists.';
    }
    if (!errors.username && (await User.exists({ username }))) {
      errors.username = 'That username is taken. Please choose another.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).render('auth/register', { title: 'Register', values, errors });
    }

    const user = new User({ username, email });
    await user.setPassword(password);
    await user.save();

    return startSession(req, user, `Welcome, ${user.username}! Your account has been created.`, (err, redirectTo) => {
      if (err) return next(err);
      return res.redirect(redirectTo);
    });
  } catch (err) {
    // Two people registering the same details at the same moment.
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'email';
      errors[field] = field === 'username'
        ? 'That username is taken. Please choose another.'
        : 'An account with this email already exists.';
      return res.status(400).render('auth/register', { title: 'Register', values, errors });
    }
    return next(err);
  }
});

// ---------- Login ----------
router.get('/login', ensureGuest, (req, res) => {
  res.render('auth/login', { title: 'Login', values: {}, errors: {} });
});

router.post('/login', ensureGuest, loginRules, async (req, res, next) => {
  const { email, password } = req.body;
  const values = { email };
  const errors = collectErrors(req);

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('auth/login', { title: 'Login', values, errors });
  }

  try {
    const user = await User.findOne({ email });
    const ok = user ? await user.checkPassword(password) : false;

    // Same message whether the email or the password was wrong (T05).
    if (!ok) {
      return res.status(401).render('auth/login', {
        title: 'Login',
        values,
        errors: { password: 'Invalid credentials.' },
      });
    }

    return startSession(req, user, `Welcome back, ${user.username}!`, (err, redirectTo) => {
      if (err) return next(err);
      return res.redirect(redirectTo);
    });
  } catch (err) {
    return next(err);
  }
});

// ---------- Logout ----------
// Destroys the logged-in session (and its record in MongoDB), starts an
// empty guest session that only carries the goodbye message, and returns
// to the movie list as a guest (T09).
router.post('/logout', ensureLoggedIn, (req, res, next) => {
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.flash = { type: 'success', text: 'You have been logged out.' };
    return res.redirect('/movies');
  });
});

module.exports = router;
