const jwt = require("jsonwebtoken");
const { OAuth2Client } = require('google-auth-library');
const User = require("../models/User");

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  'http://localhost:3000/oauth-callback'
);

const googleLogin = async (req, res) => {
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

    res.cookie('token', appToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      message: 'Login successful',
      email: user.email,
      role: user.role,
      token: appToken
    });

  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({ message: 'Google login unsuccessful' });
  }
};

const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  res.json({ message: 'Logged out successfully' });
};

const getCurrentUser = async (req, res) => {
  try {
    console.log("User from token:", req.user);
    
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
};

module.exports = {
  googleLogin,
  logout,
  getCurrentUser
};