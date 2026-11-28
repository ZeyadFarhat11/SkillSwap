const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const notificationController = require('../controllers/notificationController');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/notifications', requireAuth, requireRole(USER_ROLES.USER));

router.get('/notifications', notificationController.showNotifications);
router.post('/notifications/clear', notificationController.clearNotifications);

module.exports = router;
