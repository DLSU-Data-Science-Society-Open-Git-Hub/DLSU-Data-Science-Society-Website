// controllers/requestController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import DatasetRequest from '@/models/Request';
import { verifyEmailDomain, getTransporter } from '@/lib/emailService';
import dns from 'dns/promises';
import {
  sanitizeString,
  sanitizeEmail,
  isValidObjectId,
  ValidationError,
} from '@/lib/sanitize';

// ---------------------------------------------------------------------------
// Security notes for this controller
//
//  1. ObjectId injection — isValidObjectId() guards all findById calls.
//
//  2. NoSQL operator injection via email (used in findOne rate-limit query)
//     sanitizeEmail() enforces strict regex — no operator chars allowed.
//
//  3. XSS via stored text — sanitizeString() escapes HTML entities in
//     name, title, and message before they reach the DB or email body.
//
//  4. Type coercion — sanitizeString() throws on non-strings, blocking
//     array/object injection in formData fields.
//
//  5. File metadata — file.name / file.type / file.size come from the
//     browser's File API; they are stored as metadata only (not executed),
//     but we still clamp them with sanitizeString() to prevent oversized
//     values reaching the DB.
// ---------------------------------------------------------------------------

const LIMITS = {
  name:    100,
  title:   200,
  message: 10_000,
  fileName: 255,
  fileType: 100,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function verifyMx(email) {
  const domain = email.split('@')[1];
  const mxRecords = await dns.resolveMx(domain);
  if (!mxRecords || mxRecords.length === 0) {
    throw new ValidationError(
      'Email domain does not exist. Please use a valid email address.'
    );
  }
}

const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

export async function createRequest(request) {
  try {
    const formData   = await request.formData();
    const transporter = getTransporter();

    // ── Sanitise text fields ──────────────────────────────────────────────
    let name, email, title, message;
    try {
      name    = sanitizeString(formData.get('name'),    LIMITS.name,    'name');
      email   = sanitizeEmail(formData.get('email'));
      title   = sanitizeString(formData.get('title'),   LIMITS.title,   'title');
      message = sanitizeString(formData.get('message'), LIMITS.message, 'message');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    if (!name || !email || !title || !message) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    // ── MX check ──────────────────────────────────────────────────────────
    try {
      await verifyMx(email);
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      console.log(`DNS verification failed for ${email}:`, err.message);
      return NextResponse.json(
        { message: 'Email domain verification failed. Please use a valid email address.' },
        { status: 400 }
      );
    }

    // ── Rate-limit check ──────────────────────────────────────────────────
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const recentRequest = await DatasetRequest.findOne({
      email,                                   // guaranteed plain string
      submittedAt: { $gte: twoHoursAgo },
    });
    if (recentRequest) {
      return NextResponse.json(
        { message: 'You can only submit 1 request per 2 hours. Please try again later.' },
        { status: 429 }
      );
    }

    // ── File metadata (optional) ──────────────────────────────────────────
    const file = formData.get('file');
    const requestData = { name, email, title, message, submittedAt: new Date() };

    if (file && file.size > 0) {
      // Sanitise file metadata before storing
      try {
        requestData.fileOriginalName = sanitizeString(file.name, LIMITS.fileName, 'file name');
        requestData.fileType         = sanitizeString(file.type, LIMITS.fileType, 'file type');
      } catch (err) {
        if (err instanceof ValidationError) {
          return NextResponse.json({ message: err.message }, { status: 400 });
        }
        throw err;
      }
      requestData.fileSize = typeof file.size === 'number' ? file.size : 0;
    }

    const newRequest = new DatasetRequest(requestData);
    await newRequest.save();

    // ── Email notification ────────────────────────────────────────────────
    let emailSent  = false;
    let emailError = null;

    if (transporter) {
      let htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin-bottom: 10px;">📋 New Request Submitted</h1>
              <p style="color: #7f8c8d; font-size: 14px;">DSS Website Notification</p>
            </div>
            <div style="background-color: white; border-radius: 8px; padding: 25px; margin-bottom: 25px; border-left: 4px solid #3498db;">
              <h2 style="color: #2c3e50; margin-top: 0; margin-bottom: 20px;">${title}</h2>
              <div style="margin-bottom: 20px;">
                <p style="margin: 8px 0;"><strong>👤 From:</strong> ${name}</p>
                <p style="margin: 8px 0;"><strong>📧 Email:</strong> ${email}</p>
                <p style="margin: 8px 0;"><strong>📅 Submitted At:</strong> ${new Date().toLocaleString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                  hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
                })}</p>
              </div>
              <div style="margin: 25px 0; padding: 20px; background-color: #f8f9fa; border-radius: 6px; border: 1px solid #e9ecef;">
                <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">📝 Request Details:</h3>
                <div style="color: #2c3e50; line-height: 1.6; white-space: pre-wrap;">${message.replace(/\n/g, '<br>')}</div>
              </div>
      `;

      if (file && file.size > 0) {
        const fileExt = file.name.split('.').pop().toLowerCase();
        htmlContent += `
              <div style="margin: 25px 0; padding: 20px; background-color: #e8f4fd; border-radius: 6px; border: 1px solid #c1e1fb;">
                <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">📎 Attached File:</h3>
                <p style="margin: 0 0 5px 0; font-weight: bold; color: #2c3e50;">${file.name}</p>
                <p style="font-size: 13px; color: #7f8c8d; margin: 0;">
                  Size: ${formatFileSize(file.size)} &nbsp;|&nbsp; Type: ${file.type} &nbsp;|&nbsp; Ext: .${fileExt}
                </p>
                <p style="margin-top: 10px; font-size: 12px; color: #28a745; font-style: italic;">
                  ✅ The file is attached to this email.
                </p>
              </div>
        `;
      } else {
        htmlContent += `
              <div style="margin: 25px 0; padding: 20px; background-color: #f8f9fa; border-radius: 6px; border: 1px solid #e9ecef;">
                <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">📎 Attached File:</h3>
                <p style="color: #7f8c8d; font-style: italic; margin: 0;">No file was attached to this request.</p>
              </div>
        `;
      }

      htmlContent += `
            </div>
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef;">
              <p style="color: #95a5a6; font-size: 12px;">This is an automated notification. Please do not reply directly.</p>
              <p style="color: #bdc3c7; font-size: 10px; margin-top: 15px;">© DLSU Data Science Society ${new Date().getFullYear()}.</p>
            </div>
          </div>
        </div>
      `;

      const mailOptions = {
        from:    process.env.EMAIL_USER,
        to:      ['alain_marcos@dlsu.edu.ph', 'dalrianne_togado@dlsu.edu.ph', 'lauren_ang@dlsu.edu.ph'],
        cc:      email,
        subject: `New Request Submitted: ${title}`,
        html:    htmlContent,
        text:    `NEW REQUEST\n\nTitle: ${title}\nFrom: ${name} (${email})\n\n${message}\n\nRequest ID: ${newRequest._id}`,
      };

      if (file && file.size > 0) {
        const bytes = await file.arrayBuffer();
        mailOptions.attachments = [{
          filename:    file.name,
          content:     Buffer.from(bytes).toString('base64'),
          contentType: file.type,
          encoding:    'base64',
        }];
      }

      try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Request email sent to:', info.accepted);
        emailSent = true;
      } catch (err) {
        console.error('Error sending request email:', err.message);
        emailError = err.message;
      }
    }

    return NextResponse.json(
      {
        ...newRequest.toObject(),
        emailSent,
        emailConfigured: !!transporter,
        emailError,
        message: 'Request submitted successfully.' +
          (transporter ? (emailSent ? ' Email has been sent.' : ' Email failed to send.') : ' Email service not configured.'),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding request:', error);

    if (error.message?.includes('Only PDF')) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
      return NextResponse.json(
        { message: 'Email domain does not exist. Please use a valid email address.' },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error adding request' }, { status: 500 });
  }
}

export async function updateRequest(request, params) {
  try {
    const { id: requestId } = await params;

    if (!isValidObjectId(requestId)) {
      return NextResponse.json({ message: 'Invalid request ID format' }, { status: 400 });
    }

    const formData = await request.formData();

    let name, email, title, message;
    try {
      const rawName    = formData.get('name');
      const rawEmail   = formData.get('email');
      const rawTitle   = formData.get('title');
      const rawMessage = formData.get('message');

      if (rawName)    name    = sanitizeString(rawName,    LIMITS.name,    'name');
      if (rawEmail)   email   = sanitizeEmail(rawEmail);
      if (rawTitle)   title   = sanitizeString(rawTitle,   LIMITS.title,   'title');
      if (rawMessage) message = sanitizeString(rawMessage, LIMITS.message, 'message');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    const existingRequest = await DatasetRequest.findById(requestId);
    if (!existingRequest) {
      return NextResponse.json({ message: 'Request not found' }, { status: 404 });
    }

    // MX check only when email changes
    if (email && email !== existingRequest.email) {
      try {
        await verifyMx(email);
      } catch (err) {
        if (err instanceof ValidationError) {
          return NextResponse.json({ message: err.message }, { status: 400 });
        }
        console.log(`DNS verification failed for ${email}:`, err.message);
        return NextResponse.json(
          { message: 'Email domain verification failed. Please use a valid email address.' },
          { status: 400 }
        );
      }
    }

    const updates = {};
    if (name)    updates.name    = name;
    if (email)   updates.email   = email;
    if (title)   updates.title   = title;
    if (message) updates.message = message;

    const file = formData.get('file');
    if (file && file.size > 0) {
      try {
        updates.fileOriginalName = sanitizeString(file.name, LIMITS.fileName, 'file name');
        updates.fileType         = sanitizeString(file.type, LIMITS.fileType, 'file type');
      } catch (err) {
        if (err instanceof ValidationError) {
          return NextResponse.json({ message: err.message }, { status: 400 });
        }
        throw err;
      }
      updates.fileSize = typeof file.size === 'number' ? file.size : 0;
    } else if (file === null) {
      updates.$unset = { fileOriginalName: 1, fileSize: 1, fileType: 1 };
    }

    const updatedRequest = await DatasetRequest.findByIdAndUpdate(requestId, updates, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json({ message: 'Request updated successfully', request: updatedRequest });
  } catch (error) {
    console.error('Error updating request:', error);

    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error updating request' }, { status: 500 });
  }
}

export async function checkRequestLimit(request) {
  try {
    let email;
    try {
      email = sanitizeEmail(request.params?.email ?? '');
    } catch {
      return NextResponse.json({ message: 'Invalid email' }, { status: 400 });
    }

    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const recentRequest = await DatasetRequest.findOne({
      email,
      submittedAt: { $gte: twoHoursAgo },
    });

    return NextResponse.json({
      canSubmit:      !recentRequest,
      lastSubmission: recentRequest ? recentRequest.submittedAt : null,
    });
  } catch (error) {
    console.error('Error checking request limit:', error);
    return NextResponse.json({ message: 'Error checking request limit' }, { status: 500 });
  }
}

export async function getAllRequests() {
  try {
    const requests = await DatasetRequest.find().sort({ submittedAt: -1 });
    return NextResponse.json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
    return NextResponse.json({ message: 'Error fetching requests' }, { status: 500 });
  }
}

export async function getRequestById(request, params) {
  try {
    const { id: requestId } = await params;

    if (!isValidObjectId(requestId)) {
      return NextResponse.json({ message: 'Invalid request ID format' }, { status: 400 });
    }

    const datasetRequest = await DatasetRequest.findById(requestId);
    if (!datasetRequest) {
      return NextResponse.json({ message: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json(datasetRequest);
  } catch (error) {
    console.error('Error fetching request:', error);
    return NextResponse.json({ message: 'Error fetching request' }, { status: 500 });
  }
}

export async function deleteRequest(request, params) {
  try {
    const { id: requestId } = await params;

    if (!isValidObjectId(requestId)) {
      return NextResponse.json({ message: 'Invalid request ID format' }, { status: 400 });
    }

    const deletedRequest = await DatasetRequest.findByIdAndDelete(requestId);
    if (!deletedRequest) {
      return NextResponse.json({ message: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Request deleted successfully', deletedRequest });
  } catch (error) {
    console.error('Error deleting request:', error);
    return NextResponse.json({ message: 'Error deleting request' }, { status: 500 });
  }
}