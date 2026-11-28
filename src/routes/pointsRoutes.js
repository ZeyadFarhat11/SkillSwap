const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const pointsController = require('../controllers/pointsController');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.get('/points', requireAuth, requireRole(USER_ROLES.USER), pointsController.showPoints);

module.exports = router;
