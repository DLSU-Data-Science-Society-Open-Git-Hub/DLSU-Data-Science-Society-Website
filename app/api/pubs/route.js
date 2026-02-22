// app/api/pubs/route.js
import { NextResponse } from 'next/server';
import { getAllPubs, createPub } from '@/controllers/pubController';
import { authenticateToken, authorizeRoles } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';

export async function GET() {
  await connectDB();
  return getAllPubs();
}

export async function POST(request) {
  await connectDB();
  
  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }
  
  const authz = authorizeRoles(auth.user, 
    'president', 'vice president', 'secretary', 'data and research head', 'data and research officer'
  );
  if (authz.error) {
    return NextResponse.json({ message: authz.error }, { status: authz.status });
  }
  
  request.user = auth.user;
  return createPub(request);
}