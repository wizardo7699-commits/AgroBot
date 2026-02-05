const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, chatController.getChats);
router.post('/new', protect, chatController.createChat);
router.get('/:id', protect, chatController.getChatById);
router.post('/:id/message', protect, chatController.handleChat);
router.delete('/:id', protect, chatController.deleteChat);

module.exports = router;
