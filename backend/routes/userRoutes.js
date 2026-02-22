const express = require('express');
const router = express.Router();
const { 
  getAllUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser,
  deleteUserImage 
} = require('../controllers/userController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');

// Public routes
router.get('/', getAllUsers);

// Protected routes
router.get('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), getUserById);
router.post('/', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), imageUpload.single('image'), createUser);
router.put('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), imageUpload.single('image'), updateUser);
router.delete('/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), deleteUser);
router.delete('/:id/image', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), deleteUserImage);

module.exports = router;