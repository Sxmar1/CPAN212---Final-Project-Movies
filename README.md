
# CPAN 212 – Group 8 – Movies Management Web App

Express + Pug + Mongoose app where guests can browse movies and registered users can add, edit and delete the movies they added.

**Members:** Samar Chughtai (N01759594) · Kristopher Baijnauth (n01777706)

## Run it locally

1. Start MongoDB locally (default `mongodb://127.0.0.1:27017`).
2. `npm install`
3. Copy `.env.example` to `.env` and set `SESSION_SECRET`.
4. `npm run dev` (auto-restart) or `npm start`
5. Open http://localhost:3000

## Folder structure

```
app.js                    App setup, sessions, routes (Samar)
config/database.js        MongoDB connection (Samar)
models/User.js            User model, password hashing (Samar)
models/Movie.js           Movie model (Kris, owner field by Samar)
routes/index.js           "/" -> /movies
routes/auth.js            Register, login, logout (Samar)
routes/movies.js          Movie list, details, add, edit, delete (Kris)
middleware/auth.js        Access control (Samar)
middleware/messages.js    Flash messages and currentUser (Samar)
middleware/validation.js  Account rules (Samar), movie rules (Kris)
views/layout.pug          Navbar and layout (Samar)
views/auth/*.pug          Login and register pages (Samar)
views/error.pug           Error pages (Samar)
views/movies/*.pug        List, details, add, edit pages (Kris)
public/css/style.css      Shared and movie styles (Samar and Kris)
public/js/delete-movie.js Delete confirmation (Kris)
```

## Who did what

### Samar Chughtai: Completed

- MongoDB connection (FR-11).
- User model: username, email (lowercase), passwordHash (bcrypt), createdAt.
- Register with validation (FR-07): username rules, valid and unique email, password 8+ with letters and numbers, confirm password; errors shown beside each field.
- Login with validation (FR-08): email and password, generic "Invalid credentials".
- Logout (FR-09): POST `/logout` ends the session.
- Sessions stored in MongoDB; the cookie only holds the session ID.
- Route-restriction middleware (FR-10): `ensureLoggedIn`, `ensureGuest`, `ensureOwner`.
- Friendly success/error messages (FR-12) and a Not Found page for bad IDs.

### Kristopher Baijnauth: Completed

- Implemented the movie features (FR-01 to FR-06).
- Completed the Movie model with name, description, release year, genres, rating, director and image URL.
- Implemented movie form validation using express-validator.
- Created the movie list and movie details pages.
- Implemented adding, editing and deleting movies.
- Added search by movie name and filtering by genre.
- Displayed an empty-state message when no movies match the search.
- Integrated authentication and ownership middleware into movie routes.
- Displayed Edit and Delete buttons only to the movie owner.
- Added delete confirmation using JavaScript.
- Added success and error messages for movie operations.
- Handled invalid and missing movie IDs.
- Styled the movie pages using the black-and-white wireframe design.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- Pug
- JavaScript
- CSS
- Express-validator
- Bcrypt
- Express-session

## Tests (Part 1, Section 8)

| ID | Scenario | Status |
|----|----------|--------|
| T01 | Guest tries to add a movie | Passed - redirected to login |
| T02 | Owner edits own movie | Passed - movie updated |
| T03 | Other user deletes a movie | Pending POST request confirmation |
| T04 | Invalid rating | Passed - validation error displayed |
| T05 | Login with wrong credentials | Passed - invalid credentials message |
| T06 | Signed-in user adds a valid movie | Passed - movie saved with correct owner |
| T07 | Register with duplicate email | Passed - error displayed |
| T08 | Invalid email / weak password | Passed - validation errors displayed |
| T09 | Logout, then protected page | Passed - redirected to login |
| T10 | Guest opens an edit URL | Passed - redirected to login |
| T11 | Invalid ID `/movies/abc` | Passed - Movie not found page |

## Additional Testing

| Scenario | Status |
|----------|--------|
| Display all movies | Passed |
| View movie details | Passed |
| Search by full movie name | Passed |
| Search by partial movie name | Passed |
| Filter by Comedy | Passed |
| Filter by Sci-Fi | Passed |
| Search with no matching results | Passed |
| Reset search and filters | Passed |
| Submit invalid movie information | Passed |
| Delete confirmation | Passed |
| Delete own movie | Passed |
| Guest views movie details | Passed |
| Hide Edit and Delete buttons from other users | Passed |
| Unauthorized edit attempt | Passed |

## Project Summary

The Movies Management Web App allows guests to browse, search and filter movies. Registered users can add movies and manage the movies they own. The application uses server-side validation, authentication, session management and MongoDB to store user and movie information.
