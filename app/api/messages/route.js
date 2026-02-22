// app/api/messages/route.js
import { NextResponse } from 'next/server';
import { createMessage, getAllMessages } from '@/controllers/messageController';
import { authenticateToken, authorizeRoles } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';

export async function POST(request) {
  await connectDB();
  return createMessage(request);
}

export async function GET(request) {
  await connectDB();
  
  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }
  
  const authz = authorizeRoles(auth.user, 
    'president', 'vice president', 'secretary', 'data and research head'
  );
  if (authz.error) {
    return NextResponse.json({ message: authz.error }, { status: authz.status });
  }
  
  request.user = auth.user;
  return getAllMessages(request);
}