const express = require('express');
const availabilityController = require('../controllers/availabilityController');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const {
  createAvailabilitySchema,
  availabilityIdParamSchema,
} = require('../validators/availabilityValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/availability', requireAuth, requireRole(USER_ROLES.USER));

router.get('/availability', availabilityController.showAvailability);

router.post(
  '/availability',
  validate(createAvailabilitySchema, {
    onError: (req, res, next, { firstMessage, fieldErrors, formData }) =>
      availabilityController.renderAvailabilityPage(req, res, next, {
        statusCode: 400,
        errorMessage: firstMessage,
        fieldErrors,
        formData,
      }),
  }),
  availabilityController.addAvailability
);

router.post(
  '/availability/:id/delete',
  validate(availabilityIdParamSchema, { source: 'params' }),
  availabilityController.deleteAvailability
);

module.exports = router;
