// This part is where we import what the user routes need.
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');
const { check, validationResult } = require('express-validator');
let User = require('../models/user');

// This part is where we show the register page and create a new account.
router.route('/register')
  .get(function (req, res) {
    res.render('register', { title: 'Register', values: {}, errors: {} });
  })
  .post(async function (req, res, next) {
    try {
      // This part is where we check what the user typed.
      await check('username', 'Username must be 3 to 30 letters, numbers or underscores.')
        .trim().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z0-9_]+$/).run(req);
      await check('email', 'Please enter a valid email address.').trim().isEmail().run(req);
      await check('password', 'Password must be at least 8 characters with a letter and a number.')
        .isLength({ min: 8 }).matches(/[A-Za-z]/).matches(/[0-9]/).run(req);
      await check('confirm_password', 'Passwords do not match.').equals(req.body.password).run(req);

      // This part is where we get the errors as { fieldName: { msg: '...' } }.
      let errors = validationResult(req).mapped();

      // This part is where we check if the email or username is already used.
      let email = req.body.email.toLowerCase();
      if (!errors.email && await User.findOne({ email: email })) {
        errors.email = { msg: 'An account with this email already exists.' };
      }
      if (!errors.username && await User.findOne({ username: req.body.username })) {
        errors.username = { msg: 'That username is taken. Please choose another.' };
      }

      // This part is where we show the form again if something is wrong (the password is never sent back).
      if (Object.keys(errors).length > 0) {
        return res.render('register', {
          title: 'Register',
          values: { username: req.body.username, email: req.body.email },
          errors: errors
        });
      }

      // This part is where we hash the password and save the new user.
      let newUser = new User();
      newUser.username = req.body.username;
      newUser.email = email;
      let salt = await bcrypt.genSalt(10);
      newUser.password = await bcrypt.hash(req.body.password, salt);
      await newUser.save();

      req.session.message = { type: 'success', text: 'You are now registered. Please log in.' };
      res.redirect('/users/login');
    } catch (err) {
      next(err);
    }
  });

// This part is where we show the login page and log the user in with Passport.
router.route('/login')
  .get(function (req, res) {
    // This part is where we get the "Invalid credentials" message that Passport saved.
    let error = null;
    if (req.session.messages && req.session.messages.length > 0) {
      error = req.session.messages[req.session.messages.length - 1];
      req.session.messages = [];
    }
    res.render('login', { title: 'Login', error: error });
  })
  .post(function (req, res, next) {
    passport.authenticate('local', {
      successRedirect: '/movies',
      failureRedirect: '/users/login',
      failureMessage: true,
      badRequestMessage: 'Please enter your email and password.'
    })(req, res, next);
  });

// This part is where we log the user out.
router.get('/logout', function (req, res, next) {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    req.session.message = { type: 'success', text: 'You have been logged out.' };
    res.redirect('/movies');
  });
});

module.exports = router;
