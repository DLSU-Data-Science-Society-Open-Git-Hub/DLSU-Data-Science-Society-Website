// controllers/requestController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import DatasetRequest from '@/models/Request';
import { verifyEmailDomain, getTransporter } from '@/lib/emailService';
import dns from 'dns/promises';

export async function createRequest(request) {
  try {
    const formData = await request.formData();
    const name = formData.get('name');
    const email = formData.get('email');
    const title = formData.get('title');
    const message = formData.get('message');
    const file = formData.get('file');
    
    const transporter = getTransporter();

    if (!name || !email || !title || !message) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { message: 'File is required' },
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
    const recentRequest = await DatasetRequest.findOne({
      email: email.toLowerCase(),
      submittedAt: { $gte: twoHoursAgo }
    });

    if (recentRequest) {
      return NextResponse.json(
        { message: 'You can only submit 1 request per 2 hours. Please try again later.' },
        { status: 429 }
      );
    }

    // Get file buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const newRequest = new DatasetRequest({
      name,
      email: email.toLowerCase(),
      title,
      message,
      fileOriginalName: file.name,
      fileSize: file.size,
      fileType: file.type,
      submittedAt: new Date(),
    });

    await newRequest.save();

    let emailSent = false;
    let emailError = null;
    
    if (transporter) {
      const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      };

      const fileExt = file.name.split('.').pop().toLowerCase();
      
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
                      <p style="margin: 0 0 5px 0; font-weight: bold; color: #2c3e50;">${file.name}</p>
                      <div style="display: flex; gap: 20px; font-size: 13px; color: #7f8c8d;">
                        <span>📦 ${formatFileSize(file.size)}</span>
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                        <span>📁 ${file.type}</span>
                      </div>
                    </div>
                  </div>
                  <p style="margin-top: 15px; font-size: 12px; color: #7f8c8d;">
                    <strong>File Name:</strong> ${file.name}<br>
                    <strong>File Size:</strong> ${formatFileSize(file.size)}<br>
                    <strong>File Type:</strong> ${file.type}<br>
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
File: ${file.name}
Size: ${formatFileSize(file.size)}
Type: ${file.type}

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
            filename: file.name,
            content: buffer.toString('base64'),
            contentType: file.type,
            encoding: 'base64'
          }
        ]
      };

      try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Request email with attachment sent successfully to:', info.accepted);
        emailSent = true;
      } catch (error) {
        console.error('Error sending request email:', error.message);
        emailError = error.message;
        emailSent = false;
      }
    } else {
      console.log('Request email not sent - transporter not configured');
    }

    const response = {
      ...newRequest.toObject(),
      emailSent: emailSent,
      emailConfigured: !!transporter,
      emailError: emailError,
      message: 'Request submitted successfully.' + 
               (transporter ? (emailSent ? ' Email with attachment has been sent.' : ' Email failed to send.') : ' Email service not configured.')
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Error adding request:", error);
    
    if (error.message && error.message.includes('Only PDF')) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 }
      );
    }
    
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
      { message: "Error adding request" },
      { status: 500 }
    );
  }
}

export async function checkRequestLimit(request) {
  try {
    const email = request.params.email;
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    
    const recentRequest = await DatasetRequest.findOne({
      email: email.toLowerCase(),
      submittedAt: { $gte: twoHoursAgo }
    });

    return NextResponse.json({
      canSubmit: !recentRequest,
      lastSubmission: recentRequest ? recentRequest.submittedAt : null
    });
  } catch (error) {
    console.error("Error checking request limit:", error);
    return NextResponse.json(
      { message: "Error checking request limit" },
      { status: 500 }
    );
  }
}

export async function getAllRequests() {
  try {
    const requests = await DatasetRequest.find().sort({ submittedAt: -1 });
    return NextResponse.json(requests);
  } catch (error) {
    console.error("Error fetching requests:", error);
    return NextResponse.json(
      { message: "Error fetching requests" },
      { status: 500 }
    );
  }
}

export async function getRequestById(request) {
  try {
    const requestId = request.params.id;
    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return NextResponse.json(
        { message: "Invalid request ID format" },
        { status: 400 }
      );
    }

    const datasetRequest = await DatasetRequest.findById(requestId);
    if (!datasetRequest) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(datasetRequest);
  } catch (error) {
    console.error("Error fetching request:", error);
    return NextResponse.json(
      { message: "Error fetching request" },
      { status: 500 }
    );
  }
}

export async function deleteRequest(request) {
  try {
    const { id } = request.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid request ID format" },
        { status: 400 }
      );
    }

    const deletedRequest = await DatasetRequest.findByIdAndDelete(id);

    if (!deletedRequest) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404 }
      );    
    }

    return NextResponse.json({ 
      message: "Request deleted successfully", 
      deletedRequest 
    });
  } catch (error) {
    console.error("Error deleting request:", error);
    return NextResponse.json(
      { message: "Error deleting request" },
      { status: 500 }
    );
  }
}