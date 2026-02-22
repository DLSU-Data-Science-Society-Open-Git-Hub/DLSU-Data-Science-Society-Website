const mongoose = require("mongoose");
const Message = require("../models/Message");
const { verifyEmailDomain, getTransporter } = require("../utils/emailService");
const dns = require('dns').promises;

const createMessage = async (req, res) => {
  try {
    const { email, isDSSOfficerOrMember, title, message } = req.body;
    const transporter = getTransporter();

    if (!email || isDSSOfficerOrMember === undefined || !title || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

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

    const newMessage = new Message({
      email: email.toLowerCase(),
      isDSSOfficerOrMember,
      title,
      message,
      submittedAt: new Date()
    });

    await newMessage.save();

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
};

const checkMessageLimit = async (req, res) => {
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
};

const getAllMessages = async (req, res) => {
  try {
    const messages = await Message.find().sort({ submittedAt: -1 });
    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages" });
  }
};

const getMessageById = async (req, res) => {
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
};

const deleteMessage = async (req, res) => {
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
};

module.exports = {
  createMessage,
  checkMessageLimit,
  getAllMessages,
  getMessageById,
  deleteMessage
};