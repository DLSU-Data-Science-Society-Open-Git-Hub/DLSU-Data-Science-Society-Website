// controllers/authController.js
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '@/models/User';
import {
  sanitizeEmail,
  isValidObjectId,
  ValidationError,
} from '@/lib/sanitize';

// ---------------------------------------------------------------------------
// Security notes for this controller
//
// Injection surface: very small — the only user-supplied value that touches
// the DB is `email`, which comes from a verified Google ID token (not raw
// user input). We still sanitise it defensively:
//
//  1. sanitizeEmail() enforces string type + RFC-5321 length + strict regex,
//     preventing any operator-injection attempt (e.g. { $gt: "" }).
//
//  2. User.findOne({ email }) is safe because Mongoose wraps scalar values in
//     an implicit $eq — an attacker cannot escalate a string to an operator
//     object once sanitizeEmail() has guaranteed it is a plain string.
//
//  3. isValidObjectId() guards the findById call in getCurrentUser.
// ---------------------------------------------------------------------------

const redirectUri =
  process.env.NODE_ENV === 'production'
    ? process.env.GOOGLE_REDIRECT_URI
    : 'http://localhost:3000/oauth-callback';

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  redirectUri
);

export async function googleLogin(request) {
  try {
    // ── 1. Parse & type-check incoming JSON ──────────────────────────────
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
    }

    const { code } = body;

    // Reject non-string / missing code — no DB query, just an early exit
    if (typeof code !== 'string' || !code.trim()) {
      return NextResponse.json({ message: 'Authorization code is required' }, { status: 400 });
    }

    console.log('Received Google auth code');

    // ── 2. Exchange code for tokens (Google handles validation) ──────────
    const { tokens } = await client.getToken(code.trim());
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email: rawEmail, email_verified, name } = payload;
    console.log('Google user:', rawEmail, 'verified:', email_verified);

    if (!email_verified) {
      return NextResponse.json({ message: 'Email not verified' }, { status: 400 });
    }

    // ── 3. Sanitise email before using it in a DB query ──────────────────
    let email;
    try {
      email = sanitizeEmail(rawEmail);
    } catch (err) {
      // Google returned a malformed email — extremely unlikely but guard anyway
      console.error('Email sanitisation failed:', err.message);
      return NextResponse.json({ message: 'Invalid email from Google' }, { status: 400 });
    }

    // ── 4. DB lookup — email is now guaranteed to be a plain string ───────
    // Mongoose wraps it in { $eq: email } internally, making operator injection impossible.
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Login blocked for non-whitelisted email: ${email}`);
      return NextResponse.json({ message: 'User not authorized' }, { status: 403 });
    }

    // ── 5. Issue JWT ───────────────────────────────────────────────────────
    const appToken = jwt.sign(
      { id: user._id, email: user.email, name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const response = NextResponse.json({
      message: 'Login successful',
      email: user.email,
      role: user.role,
      token: appToken,
    });

    response.cookies.set('token', appToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error('Google login error:', error);
    return NextResponse.json({ message: 'Google login unsuccessful' }, { status: 500 });
  }
}

export async function logout(request) {
  const response = NextResponse.json({ message: 'Logged out successfully' });

  response.cookies.set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
  });

  return response;
}

export async function getCurrentUser(request) {
  try {
    console.log('User from token:', request.user);

    // ── Validate the ID from the JWT before using it in a DB query ────────
    const userId = request.user?._id?.toString?.() ?? request.user?._id;
    if (!isValidObjectId(userId)) {
      return NextResponse.json({ message: 'Invalid session' }, { status: 401 });
    }

    const user = await User.findById(userId);
    if (!user) {
      console.log('User not found in database:', userId);
      return NextResponse.json({ message: 'User not found' }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error in /api/auth/me:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}