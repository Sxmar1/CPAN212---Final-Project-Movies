// ============================================================
// Server-side input validation (express-validator)
//
// Register + login rules          Owner: Samar Chughtai
// Movie rules (add/edit)          Owner: Kristopher Baijnauth (see bottom)
// ============================================================
const { body, validationResult } = require('express-validator');

// Turn express-validator results into { fieldName: 'message' },
// keeping only the first message for each field.
function collectErrors(req) {
  const errors = {};
  validationResult(req)
    .array()
    .forEach((err) => {
      if (!errors[err.path]) errors[err.path] = err.msg;
    });
  return errors;
}

// ---------- Registration (FR-07) ----------
// Section 7: valid + unique email, password at least 8 characters
// with letters and numbers, and the password must be re-entered.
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
    .custom((value, { req }) => value === req.body.password).withMessage('Password mismatch.'),
];

// ---------- Login (FR-08) ----------
const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Please enter your email.').bail()
    .isEmail().withMessage('Please enter a valid email address.').bail()
    .toLowerCase(),
  body('password').notEmpty().withMessage('Please enter your password.'),
];

// ---------- Movie (FR-04) ----------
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

  body('year')
    .isInt({ min: 1888, max: new Date().getFullYear() })
    .withMessage('Please enter a valid release year.'),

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
    .isFloat({ min: 0, max: 10 })
    .withMessage('Rating must be between 0 and 10.')
    .bail()
    .matches(/^\d+(\.\d)?$/)
    .withMessage('Rating can have only one decimal place.'),

  body('director')
    .optional()
    .trim(),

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