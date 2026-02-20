/* IMPORT LIBRARIES */
const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const serverless = require("serverless-http");
const { OAuth2Client } = require('google-auth-library');
const dns = require('dns').promises;
const multer = require('multer');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinary.js');

const app = express();
dotenv.config({path: path.resolve(__dirname, '../.env')});
const client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:3000/oauth-callback'
);

/* IMPORT MODELS */
const Event = require("../models/Events");
const Message = require("../models/Message");
const Pubs = require("../models/Pubs");
const DatasetRequest = require("../models/Request");
const User = require("../models/User");

/* ========== AUTHENTICATION MIDDLEWARE ========== */
const authenticateToken = async (req, res, next) => {
  try {
    // Get token from cookie or Authorization header
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database to ensure they still exist and have proper role
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    return res.status(500).json({ message: 'Authentication error' });
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.' 
      });
    }
    
    next();
  };
};

/* MIDDLEWARE */
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000', // Your Next.js frontend
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());

// Configure multer for memory storage (for file uploads)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (jpeg, jpg, png, gif) are allowed!'));
    }
  }
});

// Email transporter configuration with error handling
let transporter;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
        tls: {
            rejectUnauthorized: false
        }
    });

    // Test email connection
    transporter.verify(function(error, success) {
        if (error) {
            console.error("Email transporter error:", error.message);
            console.log("Email functionality will be disabled. Messages will still be saved to database.");
            console.log("Please check your .env file has correct EMAIL_USER and EMAIL_PASS");
        } else {
            console.log("Email server is ready to send messages");
        }
    });
} else {
    console.warn("Email credentials not found in .env file");
    console.warn("Email functionality will be disabled. Messages will still be saved to database.");
    console.warn("Add EMAIL_USER and EMAIL_PASS to your .env file to enable emails.");
}

// Email verification function
async function verifyEmailDomain(email) {
    try {
        const domain = email.split('@')[1];
        const mxRecords = await dns.resolveMx(domain);
        return mxRecords && mxRecords.length > 0;
    } catch (error) {
        console.log(`DNS verification failed for ${email}:`, error.message);
        return false;
    }
}

async function connectDB(){
    try{
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "dss_website"
        });
        console.log("MongoDB connected");
    }
    catch (err){
        console.error("Database connection error:", err);
    }
}

connectDB();

/* ========== AUTHENTICATION ENDPOINTS ========== */
app.post('/google-login', async (req, res) => {
    try {
        const { code } = req.body;
        console.log("Received Google auth code");

        const { tokens } = await client.getToken(code);
        const ticket = await client.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { email, email_verified, name } = payload;
        console.log("Google user:", email, "verified:", email_verified);

        if (!email_verified) {
            return res.status(400).json({ message: 'Email not verified' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`Login blocked for non-whitelisted email: ${email}`);
            return res.status(403).json({ message: 'User not authorized' });
        }

        const appToken = jwt.sign(
            { id: user._id, email: user.email, name, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Set HTTP-only cookie
        res.cookie('token', appToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        res.status(200).json({
            message: 'Login successful',
            email: user.email,
            role: user.role,
            token: appToken
        });

    } catch (error) {
        console.error("Google login error:", error);
        res.status(500).json({
        message: 'Google login unsuccessful'
        });
    }
});

app.post('/logout', (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    });
    res.json({ message: 'Logged out successfully' });
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        console.log("User from token:", req.user);
        
        // Double-check user exists in database
        const user = await User.findById(req.user._id);
        if (!user) {
            console.log("User not found in database:", req.user._id);
            return res.status(401).json({ message: 'User not found' });
        }
        
        res.json({
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Error in /api/auth/me:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

/* ========== PUBLIC APIs (No Authentication Required) ========== */

/* EVENTS APIs - Public Read */
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find().sort({ date: -1 });
        res.json(events);
    } catch (error) {
        console.error("Error fetching events:", error);
        res.status(500).json({ message: "Error fetching events" });
    }
});

app.get('/api/events/:id', async (req, res) => {
    try {
        const eventId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID format' });
        }

        const event = await Event.findById(eventId);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(event);
    } catch (error) {
        console.error("Error fetching event:", error);
        res.status(500).json({ message: "Error fetching event" });
    }
});

/* PUBLICATIONS APIs - Public Read */
app.get('/api/pubs', async (req, res) => {
    try {
        const pubs = await Pubs.find().sort({ postedAt: -1 });
        res.json(pubs);
    } catch (error) {
        console.error("Error fetching publications:", error);
        res.status(500).json({ message: "Error fetching publications" });
    }
});

app.get('/api/pubs/:id', async (req, res) => {
    try {
        const pubId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(pubId)) {
            return res.status(400).json({ message: 'Invalid publication ID format' });
        }

        const pub = await Pubs.findById(pubId);
        
        if (!pub) {
            return res.status(404).json({ message: 'Publication not found' });
        }
        
        res.json(pub);
    } catch (error) {
        console.error("Error fetching publication:", error);
        res.status(500).json({ message: "Error fetching publication" });
    }
});

/* MESSAGES APIs - Public Submit and Check */
app.post("/api/messages", async (req, res) => {
    try {
        const { email, isDSSOfficerOrMember, title, message } = req.body;

        // Validation
        if (!email || isDSSOfficerOrMember === undefined || !title || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // DNS email verification (checks if domain exists)
        try {
            const domain = email.split('@')[1];
            const mxRecords = await dns.resolveMx(domain);
            if (!mxRecords || mxRecords.length === 0) {
                return res.status(400).json({ 
                    message: 'Email domain does not exist. Please use a valid email address.' 
                });
            }
        } catch (error) {
            console.log(`DNS verification failed for ${email}:`, error.message);
            return res.status(400).json({ 
                message: 'Email domain verification failed. Please use a valid email address.' 
            });
        }

        // Check if user has posted in the last 2 hours
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        const recentMessage = await Message.findOne({
            email: email.toLowerCase(),
            submittedAt: { $gte: twoHoursAgo }
        });

        if (recentMessage) {
            return res.status(429).json({ 
                message: 'You can only post 1 message per 2 hours. Please try again later.' 
            });
        }

        // Create new message
        const newMessage = new Message({
            email: email.toLowerCase(),
            isDSSOfficerOrMember,
            title,
            message,
            submittedAt: new Date()
        });

        await newMessage.save();

        // Send email notification if transporter is configured
        let emailSent = false;
        if (transporter) {
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: ['alain_marcos@dlsu.edu.ph', 'dalrianne_togado@dlsu.edu.ph', 'lauren_ang@dlsu.edu.ph', email],
                subject: `New Message Submitted: ${title}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                        <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <div style="text-align: center; margin-bottom: 30px;">
                                <h1 style="color: #2c3e50; margin-bottom: 10px;">📩 New Message Submitted</h1>
                                <p style="color: #7f8c8d; font-size: 14px;">DSS Website Notification</p>
                            </div>
                            
                            <div style="background-color: white; border-radius: 8px; padding: 25px; margin-bottom: 25px; border-left: 4px solid #3498db;">
                                <h2 style="color: #2c3e50; margin-top: 0; margin-bottom: 20px;">${title}</h2>
                                
                                <div style="margin-bottom: 20px;">
                                    <p style="margin: 8px 0;"><strong style="color: #34495e;">👤 From:</strong> <span style="color: #2c3e50;">${email}</span></p>
                                    <p style="margin: 8px 0;"><strong style="color: #34495e;">🎯 DSS Affiliation:</strong> 
                                        <span style="color: ${isDSSOfficerOrMember ? '#27ae60' : '#e74c3c'}; font-weight: bold;">
                                            ${isDSSOfficerOrMember ? 'Officer/Member' : 'External Viewer'}
                                        </span>
                                    </p>
                                    <p style="margin: 8px 0;"><strong style="color: #34495e;">📅 Submitted At:</strong> <span style="color: #2c3e50;">${new Date().toLocaleString('en-US', { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        timeZoneName: 'short'
                                    })}</span></p>
                                </div>
                                
                                <div style="margin: 25px 0; padding: 20px; background-color: #f8f9fa; border-radius: 6px; border: 1px solid #e9ecef;">
                                    <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">✉️ Message Content:</h3>
                                    <div style="color: #2c3e50; line-height: 1.6; white-space: pre-wrap;">
                                        ${message.replace(/\n/g, '<br>')}
                                    </div>
                                </div>
                            </div>
                            
                            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef;">
                                <p style="color: #95a5a6; font-size: 12px; line-height: 1.5;">
                                    This is an automated notification from the DSS Website Message System.<br>
                                    Please do not reply directly to this email.<br>
                                    To respond to this message, contact the email that will attend your concern.
                                </p>
                                <p style="color: #bdc3c7; font-size: 10px; margin-top: 15px;">
                                    © ${new Date().getFullYear()} DSS Website | Data Science Society
                                </p>
                            </div>
                        </div>
                    </div>
                `,
                text: `
NEW MESSAGE SUBMITTED - DSS WEBSITE
====================================

Title: ${title}
From: ${email}
DSS Affiliation: ${isDSSOfficerOrMember ? 'Officer/Member' : 'External Viewer'}
Submitted At: ${new Date().toLocaleString()}

MESSAGE CONTENT:
---------------
${message}

-------------------------------
Message ID: ${newMessage._id}
This is an automated notification.
To respond, contact: ${email}
                `
            };

            // Send email asynchronously
            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.error('Error sending email:', error.message);
                } else {
                    console.log('Email sent successfully to:', info.accepted);
                    emailSent = true;
                }
            });
        } else {
            console.log('Email not sent - transporter not configured');
        }

        // Return success response
        res.status(201).json({
            ...newMessage.toObject(),
            emailSent: emailSent,
            emailConfigured: !!transporter,
            message: 'Message submitted successfully.' + (transporter ? ' A confirmation email has been sent.' : '')
        });
    } catch (error) {
        console.error("Error adding message:", error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
            return res.status(400).json({ 
                message: 'Email domain does not exist. Please use a valid email address.' 
            });
        }
        
        res.status(500).json({ 
            message: "Error adding message",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

app.get("/api/messages/check-limit/:email", async (req, res) => {
    try {
        const email = req.params.email;
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        
        const recentMessage = await Message.findOne({
            email: email.toLowerCase(),
            submittedAt: { $gte: twoHoursAgo }
        });

        res.json({
            canSubmit: !recentMessage,
            lastSubmission: recentMessage ? recentMessage.submittedAt : null
        });
    } catch (error) {
        console.error("Error checking message limit:", error);
        res.status(500).json({ message: "Error checking message limit" });
    }
});

/* REQUESTS APIs - Public Submit */
// Configure multer for memory storage for requests
const requestUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|xml|xls|xlsx|csv|json|txt|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    
    if (extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, XML, XLS, XLSX, CSV, JSON, TXT, DOC, and DOCX files are allowed!'));
    }
  }
});

app.post("/api/requests", requestUpload.single('file'), async (req, res) => {
    try {
        const { name, email, title, message } = req.body;
        const file = req.file;

        // Validation
        if (!name || !email || !title || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (!file) {
            return res.status(400).json({ message: 'File is required' });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // DNS email verification
        try {
            const domain = email.split('@')[1];
            const mxRecords = await dns.resolveMx(domain);
            if (!mxRecords || mxRecords.length === 0) {
                return res.status(400).json({ 
                    message: 'Email domain does not exist. Please use a valid email address.' 
                });
            }
        } catch (error) {
            console.log(`DNS verification failed for ${email}:`, error.message);
            return res.status(400).json({ 
                message: 'Email domain verification failed. Please use a valid email address.' 
            });
        }

        // Check if user has submitted a request in the last 2 hours
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        const recentRequest = await DatasetRequest.findOne({
            email: email.toLowerCase(),
            submittedAt: { $gte: twoHoursAgo }
        });

        if (recentRequest) {
            return res.status(429).json({ 
                message: 'You can only submit 1 request per 2 hours. Please try again later.' 
            });
        }

        // Create new request
        const newRequest = new DatasetRequest({
            name,
            email: email.toLowerCase(),
            title,
            message,
            fileOriginalName: file.originalname,
            fileSize: file.size,
            fileType: file.mimetype,
            submittedAt: new Date(),
        });

        await newRequest.save();

        // Send email notification if transporter is configured
        let emailSent = false;
        let emailError = null;
        
        if (transporter) {
            // Format file size
            const formatFileSize = (bytes) => {
                if (bytes === 0) return '0 Bytes';
                const k = 1024;
                const sizes = ['Bytes', 'KB', 'MB', 'GB'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
            };

            // Get file extension
            const fileExt = file.originalname.split('.').pop().toLowerCase();
            
            // Create mail options with file attachment
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: ['alain_marcos@dlsu.edu.ph', 'dalrianne_togado@dlsu.edu.ph', 'lauren_ang@dlsu.edu.ph'],
                cc: email,
                subject: `New Request Submitted: ${title}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 20px;">
                        <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <div style="text-align: center; margin-bottom: 30px;">
                                <h1 style="color: #2c3e50; margin-bottom: 10px;">📋 New Request Submitted</h1>
                                <p style="color: #7f8c8d; font-size: 14px;">DSS Website Notification</p>
                            </div>
                            
                            <div style="background-color: white; border-radius: 8px; padding: 25px; margin-bottom: 25px; border-left: 4px solid #3498db;">
                                <h2 style="color: #2c3e50; margin-top: 0; margin-bottom: 20px;">${title}</h2>
                                
                                <div style="margin-bottom: 20px;">
                                    <p style="margin: 8px 0;"><strong style="color: #34495e;">👤 From:</strong> <span style="color: #2c3e50;">${name}</span></p>
                                    <p style="margin: 8px 0;"><strong style="color: #34495e;">📧 Email:</strong> <span style="color: #2c3e50;">${email}</span></p>
                                    <p style="margin: 8px 0;"><strong style="color: #34495e;">📅 Submitted At:</strong> <span style="color: #2c3e50;">${new Date().toLocaleString('en-US', { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        timeZoneName: 'short'
                                    })}</span></p>
                                </div>
                                
                                <div style="margin: 25px 0; padding: 20px; background-color: #f8f9fa; border-radius: 6px; border: 1px solid #e9ecef;">
                                    <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">📝 Request Details:</h3>
                                    <div style="color: #2c3e50; line-height: 1.6; white-space: pre-wrap;">
                                        ${message.replace(/\n/g, '<br>')}
                                    </div>
                                </div>
                                
                                <div style="margin: 25px 0; padding: 20px; background-color: #e8f4fd; border-radius: 6px; border: 1px solid #c1e1fb;">
                                    <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">📎 Attached File:</h3>
                                    <div style="display: flex; align-items: center; gap: 15px; padding: 15px; background-color: white; border-radius: 4px;">
                                        <div style="flex: 1;">
                                            <p style="margin: 0 0 5px 0; font-weight: bold; color: #2c3e50;">${file.originalname}</p>
                                            <div style="display: flex; gap: 20px; font-size: 13px; color: #7f8c8d;">
                                                <span>📦 ${formatFileSize(file.size)}</span>
                                                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                                                <span>📁 ${file.mimetype}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <p style="margin-top: 15px; font-size: 12px; color: #7f8c8d;">
                                        <strong>File Name:</strong> ${file.originalname}<br>
                                        <strong>File Size:</strong> ${formatFileSize(file.size)}<br>
                                        <strong>File Type:</strong> ${file.mimetype}<br>
                                        <strong>File Extension:</strong> .${fileExt}
                                    </p>
                                    <p style="margin-top: 10px; font-size: 12px; color: #28a745; font-style: italic;">
                                        <strong>✅ Note:</strong> The file is attached to this email. Please check your email attachments to download it.
                                    </p>
                                </div>
                                
                                <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid #e9ecef;">
                                    <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                                        <strong>File:</strong> Sent via email attachment.
                                    </p>
                                </div>
                            </div>
                            
                            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef;">
                                <p style="color: #95a5a6; font-size: 12px; line-height: 1.5;">
                                    This is an automated notification from the DSS Website Message System.<br>
                                    Please do not reply directly to this email.<br>
                                    To respond to this message, contact the email that will attend your concern.
                                </p>
                                <p style="color: #bdc3c7; font-size: 10px; margin-top: 15px;">
                                    © ${new Date().getFullYear()} DSS Website | Data Science Society
                                </p>
                            </div>
                        </div>
                    </div>
                `,
                text: `
NEW REQUEST SUBMITTED - DSS WEBSITE
===================================

Title: ${title}
From: ${name} (${email})
Submitted At: ${new Date().toLocaleString()}

REQUEST DETAILS:
---------------
${message}

ATTACHED FILE:
-------------
File: ${file.originalname}
Size: ${formatFileSize(file.size)}
Type: ${file.mimetype}

IMPORTANT NOTES:
---------------
1. The file is attached to this email
2. File is NOT stored in our database or cloud storage
3. Download the attachment to access the file

--------------------------------
Request ID: ${newRequest._id}
This is an automated notification.
To respond, contact: ${email}
                `,
                attachments: [
                    {
                        filename: file.originalname,
                        content: file.buffer,
                        contentType: file.mimetype,
                        contentDisposition: 'attachment'
                    }
                ]
            };

            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.error('Error sending request email:', error.message);
                    emailError = error.message;
                    emailSent = false;
                } else {
                    console.log('Request email with attachment sent successfully to:', info.accepted);
                    emailSent = true;
                }
            });
        } else {
            console.log('Request email not sent - transporter not configured');
        }

        const response = {
            ...newRequest.toObject(),
            emailSent: emailSent,
            emailConfigured: !!transporter,
            emailError: emailError,
            message: 'Request submitted successfully.' + 
                     (transporter ? (emailSent ? ' Email with attachment has been sent.' : ' Email failed to send.') : ' Email service not configured.'),
            fileBuffer: undefined
        };

        res.status(201).json(response);
    } catch (error) {
        console.error("Error adding request:", error);
        
        if (error.message && error.message.includes('Only PDF')) {
            return res.status(400).json({ message: error.message });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
            return res.status(400).json({ 
                message: 'Email domain does not exist. Please use a valid email address.' 
            });
        }
        
        res.status(500).json({ 
            message: "Error adding request",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

app.get("/api/requests/check-limit/:email", async (req, res) => {
    try {
        const email = req.params.email;
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        
        const recentRequest = await DatasetRequest.findOne({
            email: email.toLowerCase(),
            submittedAt: { $gte: twoHoursAgo }
        });

        res.json({
            canSubmit: !recentRequest,
            lastSubmission: recentRequest ? recentRequest.submittedAt : null
        });
    } catch (error) {
        console.error("Error checking request limit:", error);
        res.status(500).json({ message: "Error checking request limit" });
    }
});

/* EMAIL CHECK ENDPOINTS - Public */
app.get("/health", (req, res) => {
    res.json({ 
        status: "ok", 
        timestamp: new Date().toISOString(),
        database: "connected",
        emailService: transporter ? "configured" : "not configured",
        environment: process.env.NODE_ENV || "development"
    });
});

app.get("/api/email-status", (req, res) => {
    res.json({
        emailConfigured: !!(process.env.EMAIL_USER && process.env.EMAIL_PASS),
        hasTransporter: !!transporter,
        emailUser: process.env.EMAIL_USER ? "set" : "not set",
        emailPass: process.env.EMAIL_PASS ? "set" : "not set"
    });
});

app.post("/api/test-email", async (req, res) => {
    try {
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

/* ========== PROTECTED ADMIN APIs ========== */

/* USERS APIs - Protected */
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Error fetching users" });
    }
});

app.get('/api/users/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const userId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json(user);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Error fetching user" });
    }
});

app.post('/api/users', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), upload.single('image'), async (req, res) => {
    try {
        console.log("=== USER CREATION ATTEMPT ===");
        console.log("Authenticated user role:", req.user.role);

        // For multipart/form-data, fields are in req.body
        const { email, fullName, role } = req.body;
        const file = req.file;
        
        console.log("Received data:", { 
            email: email || 'undefined', 
            fullName: fullName || 'undefined',
            role: role || 'undefined', 
            hasImage: !!file
        });

        // Validation
        if (!email || !fullName || !role) {
            return res.status(400).json({ message: 'Email, full name, and role are required' });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // Check if it's a DLSU email
        if (!email.toLowerCase().endsWith("@dlsu.edu.ph")) {
            return res.status(400).json({ message: 'Please enter a valid DLSU email address' });
        }

        // Check for existing user
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Validate role
        const validRoles = [
            'data and research head',
            'events and activities head',
            'external relations head',
            'human resources head',
            'marketing head',
            'data and research officer',
            'events and activities officer',
            'external relations officer',
            'human resources officer',
            'marketing officer',
            'vice president',
            'president',
            'secretary'
        ];
        
        const normalizedRole = role.toLowerCase().trim();
        if (!validRoles.includes(normalizedRole)) {
            return res.status(400).json({ message: 'Invalid role specified' });
        }

        // Check if photo is required for executive board members
        const executiveBoardRoles = [
            'data and research head',
            'events and activities head',
            'external relations head',
            'human resources head',
            'marketing head',
            'vice president',
            'president',
            'secretary'
        ];

        // Validate image for executive board members
        if (executiveBoardRoles.includes(normalizedRole) && !file) {
            return res.status(400).json({ 
                message: 'Photo is required for Executive Board members' 
            });
        }

        let imageUrl = null;
        let cloudinaryId = null;

        // Upload image to Cloudinary if provided
        if (file) {
            try {
                const uploadResult = await uploadToCloudinary(file.buffer, 'dss-users');
                imageUrl = uploadResult.secure_url;
                cloudinaryId = uploadResult.public_id;
                console.log("Image uploaded to Cloudinary:", imageUrl);
            } catch (uploadError) {
                console.error("Error uploading to Cloudinary:", uploadError);
                return res.status(500).json({ message: 'Failed to upload image' });
            }
        }

        const newUser = new User({
            email: email.toLowerCase().trim(),
            fullName: fullName.trim(),
            role: normalizedRole,
            image: imageUrl,
            cloudinary_id: cloudinaryId
        });

        await newUser.save();

        const userResponse = {
            _id: newUser._id,
            email: newUser.email,
            fullName: newUser.fullName,
            role: newUser.role,
            image: newUser.image,
            createdAt: newUser.createdAt,
            updatedAt: newUser.updatedAt
        };

        console.log("User created successfully:", userResponse.email);
        res.status(201).json(userResponse);
    } catch (error) {
        console.error("Error adding user:", error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        if (error.code === 11000) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }
        
        res.status(500).json({ message: "Error adding user" });
    }
});

app.put('/api/users/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), upload.single('image'), async (req, res) => {
    try {
        const userId = req.params.id;
        const { email, fullName, role } = req.body;
        const file = req.file;
        
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Validate email if being updated
        if (email && email !== user.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({ message: 'Invalid email format' });
            }

            if (!email.toLowerCase().endsWith("@dlsu.edu.ph")) {
                return res.status(400).json({ message: 'Please enter a valid DLSU email address' });
            }

            const existingUser = await User.findOne({ 
                email: email.toLowerCase(),
                _id: { $ne: userId }
            });
            
            if (existingUser) {
                return res.status(400).json({ message: 'Email already in use' });
            }
        }

        // Validate role if being updated
        let normalizedRole = user.role;
        if (role) {
            const validRoles = [
                'data and research head',
                'events and activities head',
                'external relations head',
                'human resources head',
                'marketing head',
                'data and research officer',
                'events and activities officer',
                'external relations officer',
                'human resources officer',
                'marketing officer',
                'vice president',
                'president',
                'secretary'
            ];
            
            normalizedRole = role.toLowerCase().trim();
            if (!validRoles.includes(normalizedRole)) {
                return res.status(400).json({ message: 'Invalid role specified' });
            }
        }

        // Handle image upload if new file is provided
        let imageUrl = user.image;
        let cloudinaryId = user.cloudinary_id;

        if (file) {
            try {
                if (user.cloudinary_id) {
                    await deleteFromCloudinary(user.cloudinary_id);
                }
                
                const uploadResult = await uploadToCloudinary(file.buffer, 'dss-users');
                imageUrl = uploadResult.secure_url;
                cloudinaryId = uploadResult.public_id;
                console.log("New image uploaded to Cloudinary:", imageUrl);
            } catch (uploadError) {
                console.error("Error uploading to Cloudinary:", uploadError);
                return res.status(500).json({ message: 'Failed to upload image' });
            }
        }

        // Prepare updates
        const updates = {};
        if (email) updates.email = email.toLowerCase().trim();
        if (fullName) updates.fullName = fullName.trim();
        if (role) updates.role = normalizedRole;
        if (imageUrl !== user.image) updates.image = imageUrl;
        if (cloudinaryId !== user.cloudinary_id) updates.cloudinary_id = cloudinaryId;

        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            updates, 
            { new: true, runValidators: true }
        ).select('-password');
        
        res.json({
            message: 'User updated successfully',
            user: updatedUser
        });
    } catch (error) {
        console.error("Error updating user:", error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Email already in use' });
        }
        
        res.status(500).json({ message: "Error updating user" });
    }
});

app.delete('/api/users/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const userId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        const userToDelete = await User.findById(userId);
        if (!userToDelete) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Delete image from Cloudinary if it exists
        if (userToDelete.cloudinary_id) {
            try {
                await deleteFromCloudinary(userToDelete.cloudinary_id);
                console.log(`Deleted image for user: ${userToDelete.email}`);
            } catch (cloudinaryError) {
                console.error("Error deleting image from Cloudinary:", cloudinaryError);
            }
        }
        
        await User.findByIdAndDelete(userId);
        res.json({ 
            message: 'User deleted successfully',
            deletedUser: {
                email: userToDelete.email,
                fullName: userToDelete.fullName,
                role: userToDelete.role
            }
        });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Error deleting user" });
    }
});

app.delete('/api/users/:id/image', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const userId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.cloudinary_id) {
            try {
                await deleteFromCloudinary(user.cloudinary_id);
                console.log(`Deleted image for user: ${user.email}`);
            } catch (cloudinaryError) {
                console.error("Error deleting image from Cloudinary:", cloudinaryError);
                return res.status(500).json({ message: 'Failed to delete image from Cloudinary' });
            }
        }

        user.image = null;
        user.cloudinary_id = null;
        await user.save();

        res.json({
            message: 'Image removed successfully',
            user: {
                _id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                image: user.image
            }
        });
    } catch (error) {
        console.error("Error removing user image:", error);
        res.status(500).json({ message: "Error removing image" });
    }
});

/* EVENTS APIs - Protected Write Operations */
app.post('/api/events', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), upload.single('image'), async (req, res) => {
    try {
        const { title, date, description } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ message: 'Image file is required' });
        }

        if (!title || !date || !description) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Upload image to Cloudinary
        const uploadResult = await uploadToCloudinary(file.buffer, 'dss-events');

        const eventDate = new Date(date);
        if (isNaN(eventDate.getTime())) {
            return res.status(400).json({ message: 'Invalid date format' });
        }

        const newEvent = new Event({
            image: uploadResult.secure_url,
            cloudinary_id: uploadResult.public_id,
            title,
            date: eventDate,
            description
        });

        await newEvent.save();

        res.status(201).json(newEvent);
    } catch (error) {
        console.error("Error adding event:", error);
        
        if (error.message.includes('Only image files')) {
            return res.status(400).json({ message: error.message });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error adding event" });
    }
});

app.put('/api/events/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), upload.single('image'), async (req, res) => {
    try {
        const eventId = req.params.id;
        const { title, date, description } = req.body;
        const file = req.file;
        
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID format' });
        }

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        let eventDate;
        if (date) {
            eventDate = new Date(date);
            if (isNaN(eventDate.getTime())) {
                return res.status(400).json({ message: 'Invalid date format' });
            }
        }

        const updates = {};
        if (title !== undefined) updates.title = title;
        if (date !== undefined) updates.date = eventDate;
        if (description !== undefined) updates.description = description;

        // If new image is uploaded
        if (file) {
            // Delete old image from Cloudinary
            if (event.cloudinary_id) {
                await deleteFromCloudinary(event.cloudinary_id);
            }
            
            // Upload new image to Cloudinary
            const uploadResult = await uploadToCloudinary(file.buffer, 'dss-events');
            updates.image = uploadResult.secure_url;
            updates.cloudinary_id = uploadResult.public_id;
        }

        const updatedEvent = await Event.findByIdAndUpdate(
            eventId, 
            updates, 
            { new: true, runValidators: true }
        );
        
        res.json(updatedEvent);
    } catch (error) {
        console.error("Error updating event:", error);
        
        if (error.message && error.message.includes('Only image files')) {
            return res.status(400).json({ message: error.message });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error updating event" });
    }
});

app.delete('/api/events/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), async (req, res) => {
    try {
        const eventId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID format' });
        }
        
        const eventToDelete = await Event.findById(eventId);
        if (!eventToDelete) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        // Delete image from Cloudinary
        if (eventToDelete.cloudinary_id) {
            await deleteFromCloudinary(eventToDelete.cloudinary_id);
        }
        
        await Event.findByIdAndDelete(eventId);
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error("Error deleting event:", error);
        res.status(500).json({ message: "Error deleting event" });
    }
});

/* PUBLICATIONS APIs - Protected Write Operations */
app.post('/api/pubs', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), upload.single('image'), async (req, res) => {
    try {
        const { postedBy, title, postedAt, description, link } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ message: 'Image file is required' });
        }

        if (!postedBy || !title || !description || !link) {
            return res.status(400).json({ message: 'All fields except date are required' });
        }

        // Upload image to Cloudinary
        const uploadResult = await uploadToCloudinary(file.buffer, 'dss-publications');

        const newPub = new Pubs({
            image: uploadResult.secure_url,
            cloudinary_id: uploadResult.public_id,
            postedBy,
            title,
            postedAt: postedAt ? new Date(postedAt) : Date.now(),
            description,
            link
        });

        await newPub.save();

        res.status(201).json(newPub);
    } catch (error) {
        console.error("Error adding publication:", error);
        
        if (error.message.includes('Only image files')) {
            return res.status(400).json({ message: error.message });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error adding publication" });
    }
});

app.put('/api/pubs/:id', authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head', 'data and research officer'), upload.single('image'), async (req, res) => {
    try {
        const pubId = req.params.id;
        const { postedBy, title, postedAt, description, link } = req.body;
        const file = req.file;
        
        if (!mongoose.Types.ObjectId.isValid(pubId)) {
            return res.status(400).json({ message: 'Invalid publication ID format' });
        }

        const pub = await Pubs.findById(pubId);
        if (!pub) {
            return res.status(404).json({ message: 'Publication not found' });
        }

        const updates = {};
        if (postedBy !== undefined) updates.postedBy = postedBy;
        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (link !== undefined) updates.link = link;
        
        if (postedAt !== undefined) {
            const pubDate = new Date(postedAt);
            if (isNaN(pubDate.getTime())) {
                return res.status(400).json({ message: 'Invalid date format' });
            }
            updates.postedAt = pubDate;
        }

        // If new image is uploaded
        if (file) {
            // Delete old image from Cloudinary
            if (pub.cloudinary_id) {
                await deleteFromCloudinary(pub.cloudinary_id);
            }
            
            // Upload new image to Cloudinary
            const uploadResult = await uploadToCloudinary(file.buffer, 'dss-publications');
            updates.image = uploadResult.secure_url;
            updates.cloudinary_id = uploadResult.public_id;
        }

        const updatedPub = await Pubs.findByIdAndUpdate(
            pubId, 
            updates, 
            { new: true, runValidators: true }
        );
        
        res.json(updatedPub);
    } catch (error) {
        console.error("Error updating publication:", error);
        
        if (error.message && error.message.includes('Only image files')) {
            return res.status(400).json({ message: error.message });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error updating publication" });
    }
});

app.delete('/api/pubs/:id', authenticateToken, authorizeRoles('president', 'vice president', 'data and research head', 'data and research officer'), async (req, res) => {
    try {
        const pubId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(pubId)) {
            return res.status(400).json({ message: 'Invalid publication ID format' });
        }
        
        const pubToDelete = await Pubs.findById(pubId);
        if (!pubToDelete) {
            return res.status(404).json({ message: 'Publication not found' });
        }
        
        // Delete image from Cloudinary
        if (pubToDelete.cloudinary_id) {
            await deleteFromCloudinary(pubToDelete.cloudinary_id);
        }
        
        await Pubs.findByIdAndDelete(pubId);
        res.json({ message: 'Publication deleted successfully' });
    } catch (error) {
        console.error("Error deleting publication:", error);
        res.status(500).json({ message: "Error deleting publication" });
    }
});

/* MESSAGES APIs - Protected Read and Delete */
app.get("/api/messages", authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const messages = await Message.find().sort({ submittedAt: -1 });
        res.json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ message: "Error fetching messages" });
    }
});

app.get("/api/messages/:id", authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const messageId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({ message: 'Invalid message ID format' });
        }

        const messageData = await Message.findById(messageId);
        
        if (!messageData) {
            return res.status(404).json({ message: 'Message not found' });
        }
        
        res.json(messageData);
    } catch (error) {
        console.error("Error fetching message:", error);
        res.status(500).json({ message: "Error fetching message" });
    }
});

app.delete("/api/messages/:id", authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const { id } = req.params;
        
        const deletedMessage = await Message.findByIdAndDelete(id);
        
        if (!deletedMessage) {
            return res.status(404).json({ message: "Message not found" });
        }
        
        res.json({ 
            message: "Message deleted successfully", 
            deletedMessage 
        });
    } catch (error) {
        console.error("Error deleting message:", error);
        res.status(500).json({ message: "Error deleting message" });
    }
});

/* REQUESTS APIs - Protected Read and Delete */
app.get("/api/requests", authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const requests = await DatasetRequest.find().sort({ submittedAt: -1 });
        res.json(requests);
    } catch (error) {
        console.error("Error fetching requests:", error);
        res.status(500).json({ message: "Error fetching requests" });
    }
});

app.get("/api/requests/:id", authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const requestId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(requestId)) {
            return res.status(400).json({ message: "Invalid request ID format" });
        }

        const request = await DatasetRequest.findById(requestId);
        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        res.json(request);
    } catch (error) {
        console.error("Error fetching request:", error);
        res.status(500).json({ message: "Error fetching request" });
    }
});

app.delete("/api/requests/:id", authenticateToken, authorizeRoles('president', 'vice president', 'secretary', 'data and research head'), async (req, res) => {
    try {
        const {id} = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid request ID format" });
        }

        const deletedReqAPI = await DatasetRequest.findByIdAndDelete(id);

        if (!deletedReqAPI) {
            return res.status(404).json({ message: "Request not found" });    
        }

        res.json({ 
            message: "Request deleted successfully", deletedReqAPI 
        });
    }
    catch (error) {
        console.error("Error deleting request:", error);
        res.status(500).json({ message: "Error deleting request" });
    }
});

// export serverless (deploy app as serverless), comment this out when running locally
// module.exports.handler = serverless(app);



// Uncomment to run locally (for testing)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Email service: ${(process.env.EMAIL_USER && process.env.EMAIL_PASS) ? 'Configured' : 'Not configured'}`);
    console.log(`Cloudinary: ${process.env.CLOUDINARY_CLOUD_NAME ? 'Configured' : 'Not configured'}`);
});