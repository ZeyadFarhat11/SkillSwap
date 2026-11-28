const express = require('express');
const pageController = require('../controllers/pageController');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.get('/', pageController.home);
router.get('/welcome', requireAuth, requireRole(USER_ROLES.USER), pageController.welcomePoints);
router.get('/suggestions', requireAuth, requireRole(USER_ROLES.USER), pageController.suggestions);
// /requests, /sessions -> requestRoutes.js, sessionRoutes.js (Phase 5)
// /messages, /points, /reports, /notifications -> Phase 6 / 6.3 route files
// /admin/* -> adminRoutes.js (Phase 8)

module.exports = router;
