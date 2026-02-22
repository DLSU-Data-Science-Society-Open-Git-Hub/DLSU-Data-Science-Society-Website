const express = require('express');
const router = express.Router();
const { googleLogin, logout, getCurrentUser } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/google-login', googleLogin);
router.post('/logout', logout);
router.get('/me', authenticateToken, getCurrentUser);

module.exports = router;