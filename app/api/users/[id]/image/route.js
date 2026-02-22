// app/api/users/[id]/image/route.js
import { NextResponse } from 'next/server';
import { deleteUserImage } from '@/controllers/userController';
import { authenticateToken, authorizeRoles } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';

export async function DELETE(request, { params }) {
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

  const resolvedParams = await params;
  request.user = auth.user;
  return deleteUserImage(request, resolvedParams);
}