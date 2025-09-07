const express = require('express');
const {
  processChatbotMessage,
  sendChatbotReminder,
  sendEmailReminders
} = require('../controllers/chatbotController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/message', processChatbotMessage);
router.get('/reminders', sendChatbotReminder);
router.post('/reminders/email', sendEmailReminders);

module.exports = router;