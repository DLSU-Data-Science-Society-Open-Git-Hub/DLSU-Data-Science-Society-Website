import { NextResponse } from 'next/server';
import { googleLogin, logout, getCurrentUser } from '@/controllers/authController';
import { authenticateToken } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';

export async function POST(request) {
  await connectDB();
  
  const url = new URL(request.url);
  const path = url.pathname.split('/').pop();
  
  if (path === 'google-login') {
    return googleLogin(request);
  } else if (path === 'logout') {
    return logout(request);
  }
  
  return NextResponse.json({ message: 'Not found' }, { status: 404 });
}

export async function GET(request) {
  await connectDB();
  
  const url = new URL(request.url);
  const path = url.pathname.split('/').pop();
  
  if (path === 'me') {
    const auth = await authenticateToken(request);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }
    request.user = auth.user;
    return getCurrentUser(request);
  }
  
  return NextResponse.json({ message: 'Not found' }, { status: 404 });
}