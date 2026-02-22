const express = require('express');
const router = express.Router();
const { 
  createMessage, 
  checkMessageLimit, 
  getAllMessages, 
  getMessageById, 
  deleteMessage 
} = require('../controllers/messageController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Public routes
router.post('/', createMessage);
router.get('/check-limit/:email', checkMessageLimit);

// Protected routes
router.get('/', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), getAllMessages);
router.get('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), getMessageById);
router.delete('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), deleteMessage);

module.exports = router;