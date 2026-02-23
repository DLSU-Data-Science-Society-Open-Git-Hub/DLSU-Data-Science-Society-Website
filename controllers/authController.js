// controllers/authController.js
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '@/models/User';
import { cookies } from 'next/headers';

const redirectUri = process.env.NODE_ENV === 'production' 
  ?  process.env.GOOGLE_REDIRECT_URI
  : 'http://localhost:3000/oauth-callback';

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  redirectUri,
);

export async function googleLogin(request) {
  try {
    const { code } = await request.json();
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
      return NextResponse.json(
        { message: 'Email not verified' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Login blocked for non-whitelisted email: ${email}`);
      return NextResponse.json(
        { message: 'User not authorized' },
        { status: 403 }
      );
    }

    const appToken = jwt.sign(
      { id: user._id, email: user.email, name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set cookie in response
    const response = NextResponse.json({
      message: 'Login successful',
      email: user.email,
      role: user.role,
      token: appToken
    });

    response.cookies.set('token', appToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60
    });

    return response;

  } catch (error) {
    console.error("Google login error:", error);
    return NextResponse.json(
      { message: 'Google login unsuccessful' },
      { status: 500 }
    );
  }
}

export async function logout(request) {
  const response = NextResponse.json({ 
    message: 'Logged out successfully' 
  });
  
  response.cookies.set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0
  });
  
  return response;
}

export async function getCurrentUser(request) {
  try {
    console.log("User from token:", request.user);
    
    const user = await User.findById(request.user._id);
    if (!user) {
      console.log("User not found in database:", request.user._id);
      return NextResponse.json(
        { message: 'User not found' },
        { status: 401 }
      );
    }
    
    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Error in /api/auth/me:", error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}