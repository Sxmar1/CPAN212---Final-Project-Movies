// This part is where we load the settings from the .env file.
require('dotenv').config();

// This part is where we import the packages we need.
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');

// This part is where we import our database settings.
const config = require('./config/database');

// This part is where we connect to MongoDB.
mongoose.connect(config.database);
let db = mongoose.connection;

// This part is where we check if the connection worked.
db.once('open', function () {
  console.log('Connected to MongoDB');
});

// This part is where we show database errors.
db.on('error', function (err) {
  console.log('DB Error: ' + err.message);
});

// This part is where we create the express app.
const app = express();

// This part is where we tell express to use Pug pages from the views folder.
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// This part is where we read form data and share the files in the public folder (CSS and JS).
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// This part is where we set up sessions so the app remembers who is logged in.
app.use(session({
  secret: config.secret,
  resave: false,
  saveUninitialized: false
}));

// This part is where we set up Passport for login.
require('./config/passport')(passport);
app.use(passport.initialize());
app.use(passport.session());

// This part is where we send the logged-in user and the one-time message to every page.
app.use(function (req, res, next) {
  res.locals.user = req.user || null;
  res.locals.message = req.session.message || null;
  delete req.session.message;
  next();
});

// This part is where the home page sends you to the movie list.
app.get('/', function (req, res) {
  res.redirect('/movies');
});

// This part is where we import our route files and connect them to the app.
let movie_routes = require('./routes/movies');
let user_routes = require('./routes/users');
app.use('/movies', movie_routes);
app.use('/users', user_routes);

// This part is where we show a "Page not found" page when no route matches.
app.use(function (req, res) {
  res.status(404).render('error', {
    title: 'Page not found',
    text: "Sorry, we couldn't find that page."
  });
});

// This part is where we catch errors, print them, and show the user a simple message.
// Express knows this is the error handler because it has 4 inputs.
app.use(function (err, req, res, next) {
  console.log(err);
  res.status(500).render('error', {
    title: 'Something went wrong',
    text: 'Something went wrong on our side. Please try again.'
  });
});

// This part is where we start the server.
const PORT = process.env.PORT || 8000;
app.listen(PORT, function () {
  console.log('Server started on port ' + PORT);
});
