// This part is where the home page sends the user to the movie list.
const express = require('express');

const router = express.Router();

router.get('/', (req, res) => res.redirect('/movies'));

module.exports = router;
