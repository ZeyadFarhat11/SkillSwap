const express = require('express');
const requestController = require('../controllers/requestController');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const {
  createRequestSchema,
  requestIdParamSchema,
  searchRequestQuerySchema,
} = require('../validators/requestValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/requests', requireAuth, requireRole(USER_ROLES.USER));

router.get(
  '/requests',
  validate(searchRequestQuerySchema, { source: 'query' }),
  requestController.listRequests
);

router.post(
  '/requests',
  validate(createRequestSchema, {
    onError: (req, res, next, { firstMessage, formData }) =>
      requestController.renderRequestsPage(req, res, next, {
        statusCode: 400,
        errorMessage: firstMessage,
        formData,
      }),
  }),
  requestController.sendRequest
);

router.post(
  '/requests/:id/accept',
  validate(requestIdParamSchema, { source: 'params' }),
  requestController.acceptRequest
);

router.post(
  '/requests/:id/decline',
  validate(requestIdParamSchema, { source: 'params' }),
  requestController.declineRequest
);

router.post(
  '/requests/:id/cancel',
  validate(requestIdParamSchema, { source: 'params' }),
  requestController.cancelRequest
);

module.exports = router;
