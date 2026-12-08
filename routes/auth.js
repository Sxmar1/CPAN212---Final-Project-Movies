// This part is where we handle the account pages: register, login and logout.
const express = require('express');
const User = require('../models/User');
const { ensureGuest, ensureLoggedIn } = require('../middleware/auth');
const { registerRules, loginRules, collectErrors } = require('../middleware/validation');

const router = express.Router();

// This part is where we log the user in by saving them in a new session, then redirect.
// A new session is made on login to keep the account safe.
function logUserIn(req, res, next, user, message) {
  // This part is where we remember the page the user wanted before logging in.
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

    // This part is where we save the session first, then go to the next page.
    req.session.save((saveErr) => {
      if (saveErr) {
        return next(saveErr);
      }
      res.redirect(goTo);
    });
  });
}

// This part is where we show the register page.
router.get('/register', ensureGuest, (req, res) => {
  res.render('auth/register', { title: 'Register', values: {}, errors: {} });
});

// This part is where we create a new account from the register form.
router.post('/register', ensureGuest, registerRules, async (req, res, next) => {
  const username = req.body.username;
  const email = req.body.email;
  const password = req.body.password;

  // This part is where we keep the typed values to put back in the form (never the password).
  const values = { username: username, email: email };

  const errors = collectErrors(req);

  try {
    // This part is where we check if the email is already used.
    if (!errors.email) {
      const emailTaken = await User.exists({ email: email });
      if (emailTaken) {
        errors.email = 'An account with this email already exists.';
      }
    }

    // This part is where we check if the username is already used.
    if (!errors.username) {
      const usernameTaken = await User.exists({ username: username });
      if (usernameTaken) {
        errors.username = 'That username is taken. Please choose another.';
      }
    }

    // This part is where we show the form again with the error messages.
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('auth/register', { title: 'Register', values: values, errors: errors });
    }

    // This part is where we save the new user with a hashed password and log them in.
    const user = new User({ username: username, email: email });
    await user.setPassword(password);
    await user.save();

    logUserIn(req, res, next, user, 'Welcome, ' + user.username + '! Your account has been created.');
  } catch (err) {
    // This part is where we handle two people signing up with the same details at the same time.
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

// This part is where we show the login page.
router.get('/login', ensureGuest, (req, res) => {
  res.render('auth/login', { title: 'Login', values: {}, errors: {} });
});

// This part is where we check the email and password and log the user in.
router.post('/login', ensureGuest, loginRules, async (req, res, next) => {
  const email = req.body.email;
  const password = req.body.password;
  const values = { email: email };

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

    // This part is where we show the same message for a wrong email or a wrong password,
    // so nobody can find out which emails have accounts.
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

// This part is where we log the user out and go back to the movie list.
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
