// app/api/auth/me/route.js
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/controllers/authController';
import { authenticateToken } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';

export async function GET(request) {
  await connectDB();
  
  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }
  
  request.user = auth.user;
  return getCurrentUser(request);
}