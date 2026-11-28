const express = require('express');
const profileController = require('../controllers/profileController');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const {
  uploadAvatarMiddleware,
  uploadOptionalAvatarMiddleware,
  verifyMultipartCsrf,
} = require('../middlewares/upload');
const { profileEditSchema, userIdParamSchema } = require('../validators/profileValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();
const requireUserRole = requireRole(USER_ROLES.USER);

router.get('/profile', requireAuth, requireUserRole, profileController.showOwnProfile);

router.get('/profile/edit', requireAuth, requireUserRole, profileController.showEditProfile);
router.post(
  '/profile/edit',
  requireAuth,
  requireUserRole,
  uploadOptionalAvatarMiddleware,
  verifyMultipartCsrf,
  validate(profileEditSchema, {
    onError: (req, res, next, { firstMessage, fieldErrors }) =>
      profileController.renderEditProfileError(req, res, next, 400, firstMessage, fieldErrors),
  }),
  profileController.updateProfile
);

router.post(
  '/profile/avatar',
  requireAuth,
  requireUserRole,
  uploadAvatarMiddleware,
  verifyMultipartCsrf,
  profileController.uploadAvatar
);

router.get(
  '/users/:id',
  requireAuth,
  requireUserRole,
  validate(userIdParamSchema, { source: 'params' }),
  profileController.showUserProfile
);

module.exports = router;
