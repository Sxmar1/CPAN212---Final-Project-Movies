// This part is where we import what Passport needs to log users in.
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../models/user');

module.exports = function (passport) {
  // This part is where we check the email and password when someone logs in.
  passport.use(new LocalStrategy({ usernameField: 'email' }, async function (email, password, done) {
    try {
      // This part is where we look for a user with this email (and make sure it has a saved password).
      let user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user || !user.password) {
        return done(null, false, { message: 'Invalid credentials.' });
      }

      // This part is where we compare the typed password with the saved hash.
      let isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return done(null, false, { message: 'Invalid credentials.' });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  // This part is where we save only the user id in the session.
  passport.serializeUser(function (user, done) {
    done(null, user.id);
  });

  // This part is where we get the full user back from the id on every page.
  passport.deserializeUser(async function (id, done) {
    try {
      let user = await User.findById(id);
      done(null, user || false);
    } catch (err) {
      done(err);
    }
  });
};
