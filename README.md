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
