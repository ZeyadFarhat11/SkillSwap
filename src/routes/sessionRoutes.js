const express = require('express');
const sessionController = require('../controllers/sessionController');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { createSessionSchema, sessionIdParamSchema } = require('../validators/sessionValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/sessions', requireAuth, requireRole(USER_ROLES.USER));

router.get('/sessions', sessionController.listSessions);

router.post(
  '/sessions',
  validate(createSessionSchema, {
    onError: (req, res, next, { firstMessage, formData }) =>
      sessionController.renderSessionsPage(req, res, next, {
        statusCode: 400,
        errorMessage: firstMessage,
        formData,
      }),
  }),
  sessionController.createSession
);

router.post(
  '/sessions/:id/complete',
  validate(sessionIdParamSchema, { source: 'params' }),
  sessionController.completeSession
);

router.post(
  '/sessions/:id/cancel',
  validate(sessionIdParamSchema, { source: 'params' }),
  sessionController.cancelSession
);

router.get(
  '/sessions/:id/review',
  validate(sessionIdParamSchema, { source: 'params' }),
  sessionController.reviewForm
);

module.exports = router;
