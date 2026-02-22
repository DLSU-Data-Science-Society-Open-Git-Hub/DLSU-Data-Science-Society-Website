const express = require('express');
const router = express.Router();

// Import all route modules
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const eventRoutes = require('./eventRoutes');
const pubRoutes = require('./pubRoutes');
const messageRoutes = require('./messageRoutes');
const requestRoutes = require('./requestRoutes');

// Register all routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/events', eventRoutes);
router.use('/pubs', pubRoutes);
router.use('/messages', messageRoutes);
router.use('/requests', requestRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    database: "connected",
    emailService: process.env.EMAIL_USER ? "configured" : "not configured",
    environment: process.env.NODE_ENV || "development"
  });
});

// Email status endpoint
router.get('/email-status', (req, res) => {
  res.json({
    emailConfigured: !!(process.env.EMAIL_USER && process.env.EMAIL_PASS),
    emailUser: process.env.EMAIL_USER ? "set" : "not set",
    emailPass: process.env.EMAIL_PASS ? "set" : "not set"
  });
});

// Test email endpoint (protected)
router.post('/test-email', async (req, res) => {
  try {
    const transporter = require('../utils/emailService').getTransporter();
    
    if (!transporter) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email service not configured. Check your .env file.' 
      });
    }
    
    const { to, subject, text } = req.body;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to || 'alain_marcos@dlsu.edu.ph',
      subject: subject || 'Test Email from DSS Website',
      text: text || 'This is a test email from the DSS website backend.',
      html: text ? `<p>${text}</p>` : '<p>This is a test email from the DSS website backend.</p>'
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Test email sent successfully:', info.response);
    res.json({ 
      success: true, 
      message: 'Test email sent successfully',
      info: info.response 
    });
  } catch (error) {
    console.error("Test email error:", error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send test email',
      error: error.message 
    });
  }
});

module.exports = router;