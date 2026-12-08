// This part is where we keep the database address and the session secret.
// The values come from the .env file. If they are missing, the default values are used.
module.exports = {
  database: process.env.MONGO_URI || 'mongodb://localhost:27017/cpan212_movies',
  secret: process.env.SESSION_SECRET || 'secret'
};
