// middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import User from '@/models/User';
import connectDB from '@/lib/database';

export async function authenticateToken(request) {
  try {
    await connectDB();
    
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('authorization')?.split(' ')[1];
    
    if (!token) {
      return { error: 'Authentication required', status: 401 };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return { error: 'User not found', status: 401 };
    }

    return { user };
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return { error: 'Token expired', status: 401 };
    }
    if (error.name === 'JsonWebTokenError') {
      return { error: 'Invalid token', status: 401 };
    }
    return { error: 'Authentication error', status: 500 };
  }
}

export function authorizeRoles(user, ...roles) {
  if (!user) {
    return { error: 'Authentication required', status: 401 };
  }
  
  if (!roles.includes(user.role)) {
    return { error: 'Access denied. Insufficient permissions.', status: 403 };
  }
  
  return { authorized: true };
}