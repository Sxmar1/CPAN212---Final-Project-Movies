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
// >>> KRIS: add your movie rules here, e.g. <<<
// const movieRules = [
//   body('name').trim().isLength({ min: 1, max: 100 }).withMessage('...'),
//   body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('...'),
//   body('year').isInt({ min: 1888, max: new Date().getFullYear() }).withMessage('...'),
//   body('genres').custom(...),
//   body('rating').isFloat({ min: 0, max: 10 }).withMessage('...'),
// ];
// Then add movieRules to module.exports below and use collectErrors(req)
// in your POST routes the same way routes/auth.js does.

module.exports = { registerRules, loginRules, collectErrors };
