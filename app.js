// ============================================================
// CPAN 212 Final Project - Group 8 - Movies Management Web App
// Express + Pug + Mongoose
//
// App setup, MongoDB connection, sessions,
// friendly messages and error pages:        Samar Chughtai
// Movie routes (mounted at /movies):        Kristopher Baijnauth
// ============================================================
require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const connectDB = require('./config/database');
const messages = require('./middleware/messages');
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movies'); // Kris

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cpan212_movies';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-only-secret-change-me';

const app = express();

// ---------- View engine (Pug) ----------
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// ---------- Body parsing + static files ----------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Sessions (stored in MongoDB) ----------
// Only the session ID is kept in the cookie (Part 1, Section 7).
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(
  session({
    name: 'sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGODB_URI, ttl: 60 * 60 * 24 }), // 1 day
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

// currentUser + one-time flash message for every view
app.use(messages);

// ---------- Routes ----------
app.use('/', indexRoutes);
app.use('/', authRoutes); // /register, /login, /logout
app.use('/movies', movieRoutes); // KRIS: all movie routes live in routes/movies.js

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    message: "Sorry, we couldn't find that page.",
  });
});

// ---------- Error handler ----------
// Logs the real error on the server and shows the user a plain message.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);

  // A bad MongoDB id that slipped past a route (e.g. /movies/abc).
  if (err.name === 'CastError') {
    return res.status(404).render('error', {
      title: 'Not found',
      message: "We couldn't find what you were looking for.",
    });
  }

  return res.status(500).render('error', {
    title: 'Something went wrong',
    message: 'Something went wrong on our side. Please try again in a moment.',
  });
});

// ---------- Start ----------
connectDB(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Is MongoDB running? Check MONGODB_URI in your .env file.');
    process.exit(1);
  });
