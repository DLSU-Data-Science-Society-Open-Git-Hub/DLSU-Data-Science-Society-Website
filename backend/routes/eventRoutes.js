const express = require('express');
const router = express.Router();
const { 
  getAllEvents, 
  getEventById, 
  createEvent, 
  updateEvent, 
  deleteEvent 
} = require('../controllers/eventController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');

// Public routes
router.get('/', getAllEvents);
router.get('/:id', getEventById);

// Protected routes
router.post('/', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), imageUpload.single('image'), createEvent);
router.put('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), imageUpload.single('image'), updateEvent);
router.delete('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), deleteEvent);

module.exports = router;