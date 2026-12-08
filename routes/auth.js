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

// Log the user in by saving them in the session, then redirect.
//
// req.session.regenerate() throws away the old session and makes a new
// one with a new ID. This stops "session fixation" (someone planting a
// session ID before you log in). It uses a callback, so the redirect
// happens inside it.
function logUserIn(req, res, next, user, message) {
  // Remember where the user was trying to go before logging in.
  // We read it now because regenerate() wipes the old session.
  let goTo = '/movies';
  if (req.session.returnTo) {
    goTo = req.session.returnTo;
  }

  req.session.regenerate((err) => {
    if (err) {
      return next(err);
    }

    req.session.user = {
      id: user._id.toString(),
      username: user.username,
    };
    req.session.flash = { type: 'success', text: message };

    // Make sure the session is saved before we leave the page.
    req.session.save((saveErr) => {
      if (saveErr) {
        return next(saveErr);
      }
      res.redirect(goTo);
    });
  });
}

// ---------- Register ----------
router.get('/register', ensureGuest, (req, res) => {
  res.render('auth/register', { title: 'Register', values: {}, errors: {} });
});

router.post('/register', ensureGuest, registerRules, async (req, res, next) => {
  const username = req.body.username;
  const email = req.body.email;
  const password = req.body.password;

  // Values to put back in the form if there is an error.
  // We never send the password back.
  const values = { username: username, email: email };

  // Errors from registerRules (middleware/validation.js).
  const errors = collectErrors(req);

  try {
    // Is the email already used? (T07) Only check if the email itself was valid.
    if (!errors.email) {
      const emailTaken = await User.exists({ email: email });
      if (emailTaken) {
        errors.email = 'An account with this email already exists.';
      }
    }

    // Is the username already used?
    if (!errors.username) {
      const usernameTaken = await User.exists({ username: username });
      if (usernameTaken) {
        errors.username = 'That username is taken. Please choose another.';
      }
    }

    // If there are any errors, show the form again with the messages.
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('auth/register', { title: 'Register', values: values, errors: errors });
    }

    // Create the user. setPassword() saves a hash, not the real password.
    const user = new User({ username: username, email: email });
    await user.setPassword(password);
    await user.save();

    logUserIn(req, res, next, user, 'Welcome, ' + user.username + '! Your account has been created.');
  } catch (err) {
    // Error code 11000 means MongoDB found a duplicate.
    // This only happens if two people sign up with the same details at the same moment.
    if (err.code === 11000) {
      if (err.keyPattern && err.keyPattern.username) {
        errors.username = 'That username is taken. Please choose another.';
      } else {
        errors.email = 'An account with this email already exists.';
      }
      return res.status(400).render('auth/register', { title: 'Register', values: values, errors: errors });
    }

    next(err);
  }
});

// ---------- Login ----------
router.get('/login', ensureGuest, (req, res) => {
  res.render('auth/login', { title: 'Login', values: {}, errors: {} });
});

router.post('/login', ensureGuest, loginRules, async (req, res, next) => {
  const email = req.body.email;
  const password = req.body.password;
  const values = { email: email };

  // Errors from loginRules (empty email, bad email format, empty password).
  const errors = collectErrors(req);
  if (Object.keys(errors).length > 0) {
    return res.status(400).render('auth/login', { title: 'Login', values: values, errors: errors });
  }

  try {
    const user = await User.findOne({ email: email });

    let passwordIsCorrect = false;
    if (user) {
      passwordIsCorrect = await user.checkPassword(password);
    }

    // Show the same message whether the email or the password was wrong,
    // so nobody can find out which emails have accounts (T05).
    if (!passwordIsCorrect) {
      return res.status(401).render('auth/login', {
        title: 'Login',
        values: values,
        errors: { password: 'Invalid credentials.' },
      });
    }

    logUserIn(req, res, next, user, 'Welcome back, ' + user.username + '!');
  } catch (err) {
    next(err);
  }
});

// ---------- Logout ----------
// Throws away the logged-in session and starts a new empty one that only
// holds the goodbye message, then goes back to the movie list (T09).
router.post('/logout', ensureLoggedIn, (req, res, next) => {
  req.session.regenerate((err) => {
    if (err) {
      return next(err);
    }
    req.session.flash = { type: 'success', text: 'You have been logged out.' };
    res.redirect('/movies');
  });
});

module.exports = router;
