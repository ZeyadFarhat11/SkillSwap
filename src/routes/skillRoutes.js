const express = require('express');
const skillController = require('../controllers/skillController');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { addUserSkillSchema, userSkillIdParamSchema } = require('../validators/skillValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/skills', requireAuth, requireRole(USER_ROLES.USER));

router.get('/skills', skillController.showSkills);

router.post(
  '/skills/mine',
  validate(addUserSkillSchema, {
    onError: (req, res, next, { firstMessage, formData }) =>
      skillController.renderSkillsPage(req, res, next, {
        statusCode: 400,
        errorMessage: firstMessage,
        formData,
      }),
  }),
  skillController.addSkill
);

router.post(
  '/skills/mine/:id/delete',
  validate(userSkillIdParamSchema, { source: 'params' }),
  skillController.deleteSkill
);

module.exports = router;
