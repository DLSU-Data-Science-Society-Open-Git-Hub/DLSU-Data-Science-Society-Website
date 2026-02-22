const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const serverless = require("serverless-http");

// Load environment variables
dotenv.config({path: path.resolve(__dirname, '.env')});

// Import database connection
const connectDB = require("./config/database");

// Import email service
const { initializeEmailService } = require("./utils/emailService");

// Import routes
const apiRoutes = require("./routes/index");

const app = express();

// Connect to database
connectDB();

// Initialize email service
initializeEmailService();

// Middleware
app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());

// Register API routes
app.use('/api', apiRoutes);

// For Vercel serverless deployment
if (process.env.VERCEL) {
  module.exports = app;
} else {
  // For local development
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Email service: ${(process.env.EMAIL_USER && process.env.EMAIL_PASS) ? 'Configured' : 'Not configured'}`);
    console.log(`Cloudinary: ${process.env.CLOUDINARY_CLOUD_NAME ? 'Configured' : 'Not configured'}`);
  });
}

// Export for serverless (Vercel)
module.exports = app;