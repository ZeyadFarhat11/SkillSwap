const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { messagesLimiter } = require('../middlewares/rateLimiter');
const messageController = require('../controllers/messageController');
const { sendMessageSchema, userIdParamSchema } = require('../validators/messageValidator');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

router.use('/messages', requireAuth, requireRole(USER_ROLES.USER));

router.get('/messages', messageController.listMessages);

router.get(
  '/messages/:userId',
  validate(userIdParamSchema, { source: 'params' }),
  messageController.showChat
);

router.post(
  '/messages',
  messagesLimiter,
  validate(sendMessageSchema, {
    source: 'body',
    onError: (req, res, next, { firstMessage }) =>
      messageController.renderChatError(req, res, next, {
        statusCode: 400,
        firstMessage,
      }),
  }),
  messageController.sendMessage
);

module.exports = router;
