const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const reportController = require('../controllers/reportController');
const { submitReportSchema } = require('../validators/reportValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/reports', requireAuth, requireRole(USER_ROLES.USER));

router.get('/reports', reportController.showReports);

router.post(
  '/reports',
  validate(submitReportSchema, {
    source: 'body',
    onError: (req, res, next, { firstMessage, fieldErrors, formData }) =>
      reportController.renderReportsPage(req, res, next, {
        statusCode: 400,
        errorMessage: firstMessage,
        fieldErrors,
        formData,
      }),
  }),
  reportController.submitReport
);

module.exports = router;
