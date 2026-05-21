// controllers/messageController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Message from '@/models/Message';
import { verifyEmailDomain, getTransporter } from '@/lib/emailService';
import dns from 'dns/promises';
import {
  sanitizeString,
  sanitizeEmail,
  sanitizeBoolean,
  sanitizeObject,
  isValidObjectId,
  ValidationError,
} from '@/lib/sanitize';

// ---------------------------------------------------------------------------
// Security notes for this controller
//
//  1. NoSQL operator injection (email field used in findOne queries)
//     sanitizeEmail() guarantees the value is a plain lowercase string that
//     matches a strict email regex — it cannot contain $ operators.
//     Message.findOne({ email: <sanitised> }) is therefore safe.
//
//  2. NoSQL operator injection (route :id params)
//     isValidObjectId() enforces 24-hex-char format before findById calls.
//
//  3. XSS via stored content (title, message body)
//     sanitizeString() HTML-escapes dangerous characters so stored content
//     cannot be rendered as executable HTML.
//
//  4. Prototype pollution via JSON body
//     sanitizeObject() strips __proto__, constructor, prototype, and $-keys
//     from the parsed body before individual fields are extracted.
//
//  5. Type-coercion (isDSSOfficerOrMember)
//     sanitizeBoolean() rejects anything that isn't true/false/"true"/"false",
//     preventing subtle bypasses (e.g. sending 1, 0, null, or an object).
//
//  6. Rate-limit query (twoHoursAgo + email)
//     Uses the sanitised email — no injection path.
// ---------------------------------------------------------------------------

const LIMITS = {
  title:   200,
  message: 10_000,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Verify that the email domain has MX records (unchanged from original). */
async function verifyMx(email) {
  const domain = email.split('@')[1];
  const mxRecords = await dns.resolveMx(domain);
  if (!mxRecords || mxRecords.length === 0) {
    throw new ValidationError(
      'Email domain does not exist. Please use a valid email address.'
    );
  }
}

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

export async function createMessage(request) {
  try {
    // ── 1. Parse JSON body safely ─────────────────────────────────────────
    let rawBody;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
    }

    // Strip operator keys from the entire payload before touching individual fields
    const body = sanitizeObject(rawBody);

    // ── 2. Sanitise & validate each field ────────────────────────────────
    let email, isDSSOfficerOrMember, title, message;
    try {
      email                = sanitizeEmail(body.email);
      isDSSOfficerOrMember = sanitizeBoolean(body.isDSSOfficerOrMember, 'isDSSOfficerOrMember');
      title                = sanitizeString(body.title,   LIMITS.title,   'title');
      message              = sanitizeString(body.message, LIMITS.message, 'message');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    if (!email || !title || !message) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    // ── 3. DNS / MX domain check ──────────────────────────────────────────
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

    // ── 4. Rate-limit check ───────────────────────────────────────────────
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const recentMessage = await Message.findOne({
      email,                                    // guaranteed plain string
      submittedAt: { $gte: twoHoursAgo },
    });
    if (recentMessage) {
      return NextResponse.json(
        { message: 'You can only post 1 message per 2 hours. Please try again later.' },
        { status: 429 }
      );
    }

    // ── 5. Persist ────────────────────────────────────────────────────────
    const newMessage = new Message({
      email,
      isDSSOfficerOrMember,
      title,
      message,
      submittedAt: new Date(),
    });
    await newMessage.save();

    // ── 6. Email notification (unchanged logic) ───────────────────────────
    const transporter = getTransporter();
    let emailSent = false;

    if (transporter) {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: [
          'alain_marcos@dlsu.edu.ph',
          'dalrianne_togado@dlsu.edu.ph',
          'lauren_ang@dlsu.edu.ph',
          email,
        ],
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
                  <p style="margin: 8px 0;"><strong>👤 From:</strong> ${email}</p>
                  <p style="margin: 8px 0;"><strong>🎯 DSS Affiliation:</strong>
                    <span style="color: ${isDSSOfficerOrMember ? '#27ae60' : '#e74c3c'}; font-weight: bold;">
                      ${isDSSOfficerOrMember ? 'Officer/Member' : 'External Viewer'}
                    </span>
                  </p>
                  <p style="margin: 8px 0;"><strong>📅 Submitted At:</strong> ${new Date().toLocaleString('en-US', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
                  })}</p>
                </div>
                <div style="margin: 25px 0; padding: 20px; background-color: #f8f9fa; border-radius: 6px; border: 1px solid #e9ecef;">
                  <h3 style="color: #34495e; margin-top: 0; margin-bottom: 15px;">✉️ Message Content:</h3>
                  <div style="color: #2c3e50; line-height: 1.6; white-space: pre-wrap;">${message.replace(/\n/g, '<br>')}</div>
                </div>
              </div>
              <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef;">
                <p style="color: #95a5a6; font-size: 12px;">This is an automated notification from the DSS Website Message System.<br>Please do not reply directly to this email.</p>
                <p style="color: #bdc3c7; font-size: 10px; margin-top: 15px;">© DLSU Data Science Society ${new Date().getFullYear()}. All rights reserved.</p>
              </div>
            </div>
          </div>`,
        text: `NEW MESSAGE SUBMITTED\n\nTitle: ${title}\nFrom: ${email}\nAffiliation: ${isDSSOfficerOrMember ? 'Officer/Member' : 'External Viewer'}\n\n${message}\n\nMessage ID: ${newMessage._id}`,
      };
      try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully to:', info.accepted);
        emailSent = true;
      } catch (err) {
        console.error('Error sending email:', err.message);
      }
    }

    return NextResponse.json(
      {
        ...newMessage.toObject(),
        emailSent,
        emailConfigured: !!transporter,
        message: 'Message submitted successfully.' + (transporter ? ' A confirmation email has been sent.' : ''),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding message:', error);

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
    return NextResponse.json({ message: 'Error adding message' }, { status: 500 });
  }
}

export async function updateMessage(request, params) {
  try {
    const { id: messageId } = await params;

    // ── Guard ObjectId ─────────────────────────────────────────────────────
    if (!isValidObjectId(messageId)) {
      return NextResponse.json({ message: 'Invalid message ID format' }, { status: 400 });
    }

    // ── Parse + sanitise body ──────────────────────────────────────────────
    let rawBody;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
    }
    const body = sanitizeObject(rawBody);

    const existingMessage = await Message.findById(messageId);
    if (!existingMessage) {
      return NextResponse.json({ message: 'Message not found' }, { status: 404 });
    }

    let email, isDSSOfficerOrMember, title, message;
    try {
      if (body.email !== undefined)                email                = sanitizeEmail(body.email);
      if (body.isDSSOfficerOrMember !== undefined) isDSSOfficerOrMember = sanitizeBoolean(body.isDSSOfficerOrMember, 'isDSSOfficerOrMember');
      if (body.title !== undefined)                title                = sanitizeString(body.title,   LIMITS.title,   'title');
      if (body.message !== undefined)              message              = sanitizeString(body.message, LIMITS.message, 'message');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    // ── MX check only when email changes ──────────────────────────────────
    if (email && email !== existingMessage.email) {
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
    if (email                !== undefined) updates.email                = email;
    if (isDSSOfficerOrMember !== undefined) updates.isDSSOfficerOrMember = isDSSOfficerOrMember;
    if (title                !== undefined) updates.title                = title;
    if (message              !== undefined) updates.message              = message;

    const updatedMessage = await Message.findByIdAndUpdate(messageId, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedMessage) {
      return NextResponse.json({ message: 'Message not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Message updated successfully', data: updatedMessage });
  } catch (error) {
    console.error('Error updating message:', error);

    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error updating message' }, { status: 500 });
  }
}

export async function checkMessageLimit(request) {
  try {
    // email comes from route params — sanitise before querying
    let email;
    try {
      email = sanitizeEmail(request.params?.email ?? '');
    } catch {
      return NextResponse.json({ message: 'Invalid email' }, { status: 400 });
    }

    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const recentMessage = await Message.findOne({
      email,
      submittedAt: { $gte: twoHoursAgo },
    });

    return NextResponse.json({
      canSubmit:      !recentMessage,
      lastSubmission: recentMessage ? recentMessage.submittedAt : null,
    });
  } catch (error) {
    console.error('Error checking message limit:', error);
    return NextResponse.json({ message: 'Error checking message limit' }, { status: 500 });
  }
}

export async function getAllMessages() {
  try {
    const messages = await Message.find().sort({ submittedAt: -1 });
    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ message: 'Error fetching messages' }, { status: 500 });
  }
}

export async function getMessageById(request, params) {
  try {
    const { id: messageId } = await params;

    if (!isValidObjectId(messageId)) {
      return NextResponse.json({ message: 'Invalid message ID format' }, { status: 400 });
    }

    const messageData = await Message.findById(messageId);
    if (!messageData) {
      return NextResponse.json({ message: 'Message not found' }, { status: 404 });
    }

    return NextResponse.json(messageData);
  } catch (error) {
    console.error('Error fetching message:', error);
    return NextResponse.json({ message: 'Error fetching message' }, { status: 500 });
  }
}

export async function deleteMessage(request, params) {
  try {
    const { id: messageId } = await params;

    if (!isValidObjectId(messageId)) {
      return NextResponse.json({ message: 'Invalid message ID format' }, { status: 400 });
    }

    const deletedMessage = await Message.findByIdAndDelete(messageId);
    if (!deletedMessage) {
      return NextResponse.json({ message: 'Message not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Message deleted successfully', deletedMessage });
  } catch (error) {
    console.error('Error deleting message:', error);
    return NextResponse.json({ message: 'Error deleting message' }, { status: 500 });
  }
}