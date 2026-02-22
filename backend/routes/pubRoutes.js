const express = require('express');
const router = express.Router();
const { 
  getAllPubs, 
  getPubById, 
  createPub, 
  updatePub, 
  deletePub 
} = require('../controllers/pubController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');

// Public routes
router.get('/', getAllPubs);
router.get('/:id', getPubById);

// Protected routes
router.post('/', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), imageUpload.single('image'), createPub);
router.put('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), imageUpload.single('image'), updatePub);
router.delete('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'data and research head', 'data and research officer'), deletePub);

module.exports = router;