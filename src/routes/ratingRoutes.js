const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const ratingController = require('../controllers/ratingController');
const { submitRatingSchema, sessionIdParamSchema } = require('../validators/ratingValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.post(
  '/sessions/:id/rating',
  requireAuth,
  requireRole(USER_ROLES.USER),
  validate(sessionIdParamSchema, { source: 'params' }),
  validate(submitRatingSchema, { source: 'body' }),
  ratingController.submitRating
);

module.exports = router;
