const express = require('express');
const router = express.Router();
const { 
  createRequest, 
  checkRequestLimit, 
  getAllRequests, 
  getRequestById, 
  deleteRequest 
} = require('../controllers/requestController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { requestUpload } = require('../middleware/upload');

// Public routes
router.post('/', requestUpload.single('file'), createRequest);
router.get('/check-limit/:email', checkRequestLimit);

// Protected routes
router.get('/', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), getAllRequests);
router.get('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), getRequestById);
router.delete('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), deleteRequest);

module.exports = router;