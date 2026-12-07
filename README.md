# CPAN 212 – Group 8 – Movies Management Web App

Express + Pug + Mongoose app where guests can browse movies and registered users can add,
edit and delete the movies they added.

**Members:** Samar Chughtai (N01759594) · Kristopher Baijnauth (n01777706)

## Run it locally

1. Start MongoDB locally (default `mongodb://127.0.0.1:27017`).
2. `npm install`
3. Copy `.env.example` to `.env` and set `SESSION_SECRET`.
4. `npm run dev` (auto-restart) or `npm start`
5. Open http://localhost:3000

## Folder structure

```
app.js                  App setup, sessions, routes, 404 + error pages        (Samar)
config/database.js      MongoDB connection                                    (Samar)
models/User.js          User model, password hashing                          (Samar)
models/Movie.js         Movie model                                           (Kris, owner field done)
routes/index.js         "/" -> /movies
routes/auth.js          /register, /login, /logout                            (Samar)
routes/movies.js        Movie list/details/add/edit/delete                    (Kris)
middleware/auth.js      ensureLoggedIn, ensureGuest, ensureOwner              (Samar)
middleware/messages.js  Friendly flash messages + currentUser                 (Samar)
middleware/validation.js Register/login rules (Samar), movie rules (Kris)
views/layout.pug        Navbar from wireframes                                (Samar)
views/auth/*.pug        Login + Register pages                                (Samar)
views/error.pug         Friendly Not Found / error page                       (Samar)
views/movies/*.pug      List, details, add, edit pages                        (Kris)
public/css/style.css    Shared styles (Samar), movie styles at bottom (Kris)
public/js/delete-movie.js  Delete confirm button                              (Kris)
```

## Who did what

### Samar Chughtai: done
- MongoDB connection (FR-11)
- User model: username, email (lowercase), passwordHash (bcrypt), createdAt
- Register with validation (FR-07): username rules, valid + unique email, password 8+ with
  letters and numbers, confirm password; errors shown beside each field
- Login with validation (FR-08): email + password, generic "Invalid credentials"
- Logout (FR-09): POST `/logout` ends the session
- Sessions stored in MongoDB; the cookie only holds the session ID
- Route-restriction middleware (FR-10): `ensureLoggedIn`, `ensureGuest`, `ensureOwner`
- Friendly success/error messages (FR-12) and a Not Found page for bad IDs

### Kristopher Baijnauth: still to add (search the code for `KRIS:`)
| File | What to add |
|------|-------------|
| `models/Movie.js` | name, description, year, genres, rating (keep `owner`) |
| `middleware/validation.js` | `movieRules` (FR-04) and export it |
| `routes/movies.js` | Real `GET /movies` + add / details / edit / delete routes, using the middleware listed at the top of the file |
| `views/movies/index.pug` | Movie grid + Filter sidebar (Movie-List wireframe) |
| `views/movies/details.pug` | All fields; Edit/Delete only for the owner |
| `views/movies/add.pug`, `edit.pug` | Forms with errors (Add-Movie / Edit-Details wireframes) |
| `public/js/delete-movie.js` | Delete confirm JavaScript |
| `public/css/style.css` | Movie card/grid styles at the bottom |

### Kris: AI prompt for your part

Open this repo in Claude Code (or paste into your AI assistant along with the files) and use
the prompt below. Attach the four wireframe images (Movie-List, Movie-Details, Add-Movie,
Edit-Details) if your tool supports images.

```text
I'm Kristopher, working on a CPAN 212 group project: a Movies Management web app built with
Express 4, Pug, Mongoose and MongoDB. My partner Samar has already finished the account side
(User model, register/login/logout, sessions, MongoDB connection, flash messages, error pages,
and access-control middleware). My job is the MOVIE features (FR-01 to FR-06). Every place I
need to work is marked with a "KRIS:" comment. Search for "KRIS:" first and read those comments.

RULES
- Do NOT change Samar's files: app.js, config/database.js, models/User.js, routes/auth.js,
  routes/index.js, middleware/auth.js, middleware/messages.js, views/layout.pug, views/auth/*,
  views/error.pug. The register/login rules in middleware/validation.js stay as they are too.
- Keep the `owner` field in models/Movie.js exactly as it is.
- Use plain server-rendered Pug forms (method="post"), no front-end framework.
- Validate on the server with express-validator, like routes/auth.js does.

1. models/Movie.js: add these fields (Part 1 report, Section 4):
   - name: String, required, trimmed, 1-100 chars
   - description: String, required, trimmed, 10-1000 chars
   - year: Number, required, whole number, 1888 to the current year
   - genres: [String], required, at least one, from a fixed list (e.g. Action, Comedy, Drama,
     Horror, Romance, Sci-Fi, Thriller, Animation, Documentary). Export the list so the
     forms can use it.
   - rating: Number, required, 0-10, one decimal allowed
   - Optional extras shown in the wireframes: director (String), imageUrl (String, valid URL)

2. middleware/validation.js: add and export `movieRules` for the same rules, with friendly
   messages (for example "Rating must be between 0 and 10."). Use the existing `collectErrors(req)`,
   which returns { field: 'message' }.

3. routes/movies.js: replace the placeholder and add every route. The middleware is already
   imported. GET /add must come BEFORE GET /:id.
   - GET  /movies             public. List all movies, newest first. Support ?q= (navbar search,
                              case-insensitive name match) and optionally ?genre=.
   - GET  /movies/add         ensureLoggedIn. Render the add form.
   - POST /movies/add         ensureLoggedIn, movieRules. On errors re-render with status 400,
                              the errors, and the typed values. On success set
                              owner: req.session.user.id (never from the form), save, set
                              req.session.flash = { type: 'success', text: 'Movie added.' },
                              and redirect to /movies/:id.
   - GET  /movies/:id         public. If the id is invalid (mongoose.isValidObjectId) or not found,
                              res.status(404).render('error', { title: 'Movie not found',
                              message: 'We could not find that movie. It may have been deleted.' }).
                              Populate owner's username.
   - GET  /movies/:id/edit    ensureLoggedIn, ensureOwner. ensureOwner already loads the movie
                              into req.movie. Render the edit form pre-filled.
   - POST /movies/:id/edit    ensureLoggedIn, ensureOwner, movieRules. Update req.movie, flash
                              'Movie updated.', and redirect to /movies/:id.
   - POST /movies/:id/delete  ensureLoggedIn, ensureOwner. Delete, flash 'Movie deleted.', and
                              redirect to /movies.
   Wrap async handlers in try/catch and call next(err) on errors.

4. Views (extend ../layout, follow the black-and-white wireframes):
   - views/movies/index.pug (Movie-List wireframe): "Movie List" heading, a 4-column grid of
     cards (poster from imageUrl or a grey placeholder box, then name, year and rating), each
     linking to /movies/:id. On the right, a "Filter" sidebar (Search, Genre, Rating / Release)
     that submits GET /movies. Keep the existing empty-state message.
   - views/movies/details.pug (Movie-Details wireframe): poster on the left with the name under
     it, plus "Back to List" and "Edit" buttons. On the right: Summary (description), Genres,
     Year, Rating (show stars out of 10 or 5 plus the number), Director if present, and
     "Added by <username>". Show Edit and Delete ONLY when
     currentUser && movie.owner._id.toString() === currentUser.id. Delete is a POST form with a
     .delete-btn button. Add `block scripts` with script(src="/js/delete-movie.js").
     Skip Cast and User Review: they are not in our database design.
   - views/movies/add.pug (Add-Movie wireframe): labels on the left, inputs on the right:
     Title (name), Genre (checkboxes or multi-select from the genre list), Year, Rating (the
     wireframe forgot it, but it's required), Director, Summary (textarea = description),
     Image Url. Buttons: Cancel (link to /movies) and "Save Movie" (black). Show errors exactly
     like views/auth/login.pug does: add class "is-invalid" and aria-invalid on the input, then
     p.field-error under it. Re-fill typed values after an error.
   - views/movies/edit.pug (Edit-Details wireframe): same form, pre-filled, posting to
     /movies/:id/edit. Buttons: Cancel (to /movies/:id), "Delete Movie" (separate POST form to
     /movies/:id/delete with class delete-btn) and "Save Changes" (black).
   Reuse the existing CSS classes: .form-card, .field, .field-error, .is-invalid, .btn-primary,
   .btn-outline, .list-layout, .filter-panel.

5. public/js/delete-movie.js: on click of any .delete-btn, confirm("Delete this movie? This
   cannot be undone."), and preventDefault if the user cancels.

6. public/css/style.css: add movie styles ONLY in the "KRIS" section at the bottom
   (.movie-grid, .movie-card, .poster, details layout, stars). Black and white, like the
   wireframes, and make it work on phones.

7. Test (Part 1, Section 8). I run T07-T11 and also check T01-T04 and T06 work with my routes:
   T01 guest opens /movies/add and is sent to login. T02 owner edits their movie. T03 another
   user's delete is denied. T04 rating 11 shows an error. T06 logged-in add saves with me as
   owner. T10 guest opens an edit URL and is sent to login. T11 /movies/abc shows Not Found.
   Run with `npm run dev` against local MongoDB (see .env.example).

When finished, update the README test table and the "still to add" table, then commit with a
clear message and push to main.
```

## Tests (Part 1, Section 8)

| ID | Scenario | Status |
|----|----------|--------|
| T01 | Guest tries to add a movie → login | Middleware tested; works once Kris adds the `/movies/add` route |
| T02 | Owner edits own movie | `ensureOwner` lets the owner through; needs Kris's edit route |
| T03 | Other user deletes a movie → denied | `ensureOwner` blocks with a message; needs Kris's delete route |
| T04 | Invalid rating | Kris (movieRules) |
| T05 | Login with wrong credentials | ✅ "Invalid credentials." |
| T06 | Signed-in user adds a valid movie | Kris |
| T07 | Register with duplicate email | ✅ Error shown, no second account |
| T08 | Invalid email / weak password | ✅ Errors on those fields |
| T09 | Logout, then protected page → login | ✅ |
| T10 | Guest opens an edit URL → login | Middleware tested; needs Kris's edit route |
| T11 | Invalid ID `/movies/abc` → Not Found | ✅ via `ensureOwner`; Kris's details route should do the same |
