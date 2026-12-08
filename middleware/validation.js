// This part is where we check the form data on the server before saving anything.
const { body, validationResult } = require('express-validator');

// This part is where we turn the validation results into { fieldName: 'message' },
// keeping only the first message for each field.
function collectErrors(req) {
  const errors = {};
  const list = validationResult(req).array();

  for (const err of list) {
    if (!errors[err.path]) {
      errors[err.path] = err.msg;
    }
  }

  return errors;
}

// This part is where we set the rules for the register form.
// Each step checks one thing, withMessage() is the message if it fails,
// and bail() stops at the first problem so only one message shows.
const registerRules = [
  body('username')
    .trim()
    .notEmpty().withMessage('Please enter a username.').bail()
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3 to 30 characters.').bail()
    .matches(/^[A-Za-z0-9_]+$/).withMessage('Username can only use letters, numbers and underscores.'),
  body('email')
    .trim()
    .notEmpty().withMessage('Please enter your email.').bail()
    .isEmail().withMessage('Please enter a valid email address.').bail()
    .toLowerCase(),
  body('password')
    .notEmpty().withMessage('Please enter a password.').bail()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.').bail()
    .matches(/[A-Za-z]/).withMessage('Password must include at least one letter.').bail()
    .matches(/[0-9]/).withMessage('Password must include at least one number.'),
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password.').bail()
    .custom((value, options) => {
      return value === options.req.body.password;
    })
    .withMessage('Password mismatch.'),
];

// This part is where we set the rules for the login form.
const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Please enter your email.').bail()
    .isEmail().withMessage('Please enter a valid email address.').bail()
    .toLowerCase(),
  body('password').notEmpty().withMessage('Please enter your password.'),
];

// This part is where we set the rules for the add and edit movie forms.
const { genres } = require('../models/Movie');

const movieRules = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Movie name must be 1 to 100 characters.'),

  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be 10 to 1000 characters.'),

  // This part is where we check the year. The current year is read each time, so it updates by itself.
  body('year')
    .isInt({ min: 1888 })
    .withMessage('Please enter a valid release year (1888 or later).')
    .bail()
    .custom(value => Number(value) <= new Date().getFullYear())
    .withMessage('Release year cannot be in the future.'),

  // This part is where we make sure genres is always a list and every genre is allowed.
  body('genres')
    .customSanitizer(value => {
      if (!value) return [];
      return Array.isArray(value) ? value : [value];
    })
    .custom(value => {
      return value.length > 0 &&
        value.every(genre => genres.includes(genre));
    })
    .withMessage('Please select at least one valid genre.'),

  body('rating')
    .trim()
    .isFloat({ min: 0, max: 10 })
    .withMessage('Rating must be a number out of 10 (0 to 10).')
    .bail()
    .matches(/^\d+(\.\d)?$/)
    .withMessage('Rating can have only one decimal place (e.g. 7.5).'),

  // This part is where we check the optional fields only when the user fills them in.
  body('director')
    .trim()
    .optional({ values: 'falsy' })
    .isLength({ max: 100 })
    .withMessage('Director name must be 100 characters or fewer.'),

  body('imageUrl')
    .trim()
    .optional({ values: 'falsy' })
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Please enter a valid image URL.')
];

module.exports = {
  registerRules,
  loginRules,
  movieRules,
  collectErrors
};
