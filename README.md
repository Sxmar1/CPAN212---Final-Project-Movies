# Movies Management Web App

CPAN 212 – Modern Web Technologies – Final Project (Group 8)

A web app where anyone can browse movies, and registered users can add movies and edit or delete the movies they added.

## Group Members

- Samar Chughtai (N01759594)
- Kristopher Baijnauth (n01777706)

## Features

- View all movies and see the details of each movie
- Search movies by name, filter by genre and sort the list
- Register, log in and log out (Passport.js with hashed passwords)
- Add a movie (logged-in users only)
- Edit and delete a movie (only the user who added it)
- Form validation with clear error messages

## Technologies Used

- Node.js and Express
- Pug
- MongoDB and Mongoose
- Passport.js (local strategy) and bcryptjs
- express-session and express-validator
- jQuery (delete request)

## How to Run

1. Install [Node.js](https://nodejs.org) and [MongoDB](https://www.mongodb.com/try/download/community), and make sure MongoDB is running.
2. Install the packages:
   ```
   npm install
   ```
3. Create a `.env` file in the project folder:
   ```
   PORT=8000
   MONGO_URI=mongodb://localhost:27017/cpan212_movies
   SESSION_SECRET=any-long-secret-text
   ```
4. Start the app:
   ```
   npm start
   ```
   or `npm run dev` to restart automatically with nodemon.
5. Open http://localhost:8000 in your browser.

## Project Structure

```
index.js              Main file: sets up the app and starts the server
config/database.js    Database address and session secret
config/passport.js    Passport login settings
models/               Mongoose models (movie, user)
routes/               Movie routes and user routes
views/                Pug pages
public/               CSS and browser JavaScript
```
