// controllers/messageController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Message from '@/models/Message';
import { verifyEmailDomain, getTransporter } from '@/lib/emailService';
import dns from 'dns/promises';

export async function createMessage(request) {
  try {
    const { email, isDSSOfficerOrMember, title, message } = await request.json();
    const transporter = getTransporter();

    if (!email || isDSSOfficerOrMember === undefined || !title || !message) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    try {
      const domain = email.split('@')[1];
      const mxRecords = await dns.resolveMx(domain);
      if (!mxRecords || mxRecords.length === 0) {
        return NextResponse.json(
          { message: 'Email domain does not exist. Please use a valid email address.' },
          { status: 400 }
        );
      }
    } catch (error) {
      console.log(`DNS verification failed for ${email}:`, error.message);
      return NextResponse.json(
        { message: 'Email domain verification failed. Please use a valid email address.' },
        { status: 400 }
      );
    }

    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const recentMessage = await Message.findOne({
      email: email.toLowerCase(),
      submittedAt: { $gte: twoHoursAgo }
    });

    if (recentMessage) {
      return NextResponse.json(
        { message: 'You can only post 1 message per 2 hours. Please try again later.' },
        { status: 429 }
      );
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
                  © DLSU Data Science Society ${new Date().getFullYear()}. All rights reserved.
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

      try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully to:', info.accepted);
        emailSent = true;
      } catch (error) {
        console.error('Error sending email:', error.message);
      }
    } else {
      console.log('Email not sent - transporter not configured');
    }

    const response = {
      ...newMessage.toObject(),
      emailSent: emailSent,
      emailConfigured: !!transporter,
      message: 'Message submitted successfully.' + (transporter ? ' A confirmation email has been sent.' : '')
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Error adding message:", error);
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { 
          message: 'Validation error', 
          details: Object.values(error.errors).map(err => err.message) 
        },
        { status: 400 }
      );
    }
    
    if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
      return NextResponse.json(
        { message: 'Email domain does not exist. Please use a valid email address.' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: "Error adding message" },
      { status: 500 }
    );
  }
}

export async function updateMessage(request, params) {
  try {
    const { id: messageId } = await params;
    const { email, isDSSOfficerOrMember, title, message } = await request.json();

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return NextResponse.json(
        { message: 'Invalid message ID format' },
        { status: 400 }
      );
    }

    const existingMessage = await Message.findById(messageId);
    if (!existingMessage) {
      return NextResponse.json(
        { message: 'Message not found' },
        { status: 404 }
      );
    }

    // Validate email if being updated
    if (email && email !== existingMessage.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return NextResponse.json(
          { message: 'Invalid email format' },
          { status: 400 }
        );
      }

      try {
        const domain = email.split('@')[1];
        const mxRecords = await dns.resolveMx(domain);
        if (!mxRecords || mxRecords.length === 0) {
          return NextResponse.json(
            { message: 'Email domain does not exist. Please use a valid email address.' },
            { status: 400 }
          );
        }
      } catch (error) {
        console.log(`DNS verification failed for ${email}:`, error.message);
        return NextResponse.json(
          { message: 'Email domain verification failed. Please use a valid email address.' },
          { status: 400 }
        );
      }
    }

    const updates = {};
    if (email) updates.email = email.toLowerCase().trim();
    if (isDSSOfficerOrMember !== undefined) updates.isDSSOfficerOrMember = isDSSOfficerOrMember;
    if (title) updates.title = title.trim();
    if (message) updates.message = message.trim();

    const updatedMessage = await Message.findByIdAndUpdate(
      messageId,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedMessage) {
      return NextResponse.json(
        { message: 'Message not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Message updated successfully',
      message: updatedMessage
    });
  } catch (error) {
    console.error("Error updating message:", error);
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { 
          message: 'Validation error', 
          details: Object.values(error.errors).map(err => err.message) 
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: "Error updating message" },
      { status: 500 }
    );
  }
}

export async function checkMessageLimit(request) {
  try {
    const email = request.params.email;
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    
    const recentMessage = await Message.findOne({
      email: email.toLowerCase(),
      submittedAt: { $gte: twoHoursAgo }
    });

    return NextResponse.json({
      canSubmit: !recentMessage,
      lastSubmission: recentMessage ? recentMessage.submittedAt : null
    });
  } catch (error) {
    console.error("Error checking message limit:", error);
    return NextResponse.json(
      { message: "Error checking message limit" },
      { status: 500 }
    );
  }
}

export async function getAllMessages() {
  try {
    const messages = await Message.find().sort({ submittedAt: -1 });
    return NextResponse.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { message: "Error fetching messages" },
      { status: 500 }
    );
  }
}

export async function getMessageById(request, params) {
  try {
    const { id: messageId } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return NextResponse.json(
        { message: 'Invalid message ID format' },
        { status: 400 }
      );
    }

    const messageData = await Message.findById(messageId);
    
    if (!messageData) {
      return NextResponse.json(
        { message: 'Message not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(messageData);
  } catch (error) {
    console.error("Error fetching message:", error);
    return NextResponse.json(
      { message: "Error fetching message" },
      { status: 500 }
    );
  }
}

export async function deleteMessage(request, params) {
  try {
    const { id: messageId } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return NextResponse.json(
        { message: 'Invalid message ID format' },
        { status: 400 }
      );
    }
    
    const deletedMessage = await Message.findByIdAndDelete(messageId);
    
    if (!deletedMessage) {
      return NextResponse.json(
        { message: "Message not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ 
      message: "Message deleted successfully", 
      deletedMessage 
    });
  } catch (error) {
    console.error("Error deleting message:", error);
    return NextResponse.json(
      { message: "Error deleting message" },
      { status: 500 }
    );
  }
}