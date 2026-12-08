// This part is where we load the settings from the .env file.
require('dotenv').config();

// This part is where we bring in the packages and our own files that the app needs.
const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const connectDB = require('./config/database');
const messages = require('./middleware/messages');
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movies');

// This part is where we set the port, the database address and the session secret.
// If the .env file does not have them, the default values are used.
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cpan212_movies';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-only-secret-change-me';

const app = express();

// This part is where we tell Express to use the Pug pages in the views folder.
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// This part is where we read form data and share the files in the public folder (CSS and JS).
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// This part is where we set up sessions so the app remembers who is logged in.
// The cookie only holds the session ID. The real session data is saved in MongoDB.
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;
const isProduction = process.env.NODE_ENV === 'production';

// This part is where we let secure cookies work when the app is hosted online behind a proxy.
if (isProduction) {
  app.set('trust proxy', 1);
}

app.use(
  session({
    name: 'sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGODB_URI, ttl: ONE_DAY_IN_SECONDS }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: ONE_DAY_IN_SECONDS * 1000,
    },
  })
);

// This part is where the logged-in user and the one-time message are sent to every page.
app.use(messages);

// This part is where we connect the website addresses to the route files.
app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/movies', movieRoutes);

// This part is where we show a "Page not found" page when the address does not exist.
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    message: "Sorry, we couldn't find that page.",
  });
});

// This part is where we catch any errors, log them, and show the user a simple message.
// Express needs all 4 inputs (err, req, res, next) to know this is the error handler.
app.use((err, req, res, next) => {
  console.error(err);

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

// This part is where we connect to MongoDB and then start the server.
connectDB(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Is MongoDB running? Check MONGODB_URI in your .env file.');
    process.exit(1);
  });
