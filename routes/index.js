// Home page: the Movie List is the main page (see Navigation Map).
const express = require('express');

const router = express.Router();

router.get('/', (req, res) => res.redirect('/movies'));

module.exports = router;
