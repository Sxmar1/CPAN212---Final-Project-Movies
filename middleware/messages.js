// This part is where we send the logged-in user and the one-time message to every page.
// To show a message after a redirect, a route sets req.session.flash = { type, text }.
function messages(req, res, next) {
  // This part is where the logged-in user becomes "currentUser" in every Pug page.
  res.locals.currentUser = req.session.user || null;

  // This part is where we move the message to the page and delete it, so it only shows once.
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;

  next();
}

module.exports = messages;
