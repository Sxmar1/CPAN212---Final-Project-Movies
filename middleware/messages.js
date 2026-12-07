// ============================================================
// Friendly messages + current user        Owner: Samar Chughtai
// FR-12: every action shows a clear message a non-technical user
// understands.
//
// To show a message after a redirect, set it on the session:
//   req.session.flash = { type: 'success', text: 'Movie added.' };
//   res.redirect('/movies');
// type can be 'success', 'error' or 'info'. layout.pug shows it once.
// ============================================================
function messages(req, res, next) {
  // Make the logged-in user available in every Pug view as `currentUser`.
  res.locals.currentUser = req.session.user || null;

  // Move the one-time message into the view and remove it from the session.
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;

  next();
}

module.exports = messages;
