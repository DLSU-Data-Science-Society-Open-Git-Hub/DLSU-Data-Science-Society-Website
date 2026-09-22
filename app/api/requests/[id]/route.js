// app/api/requests/[id]/route.js
import { NextResponse } from 'next/server';
import { getRequestById, updateRequest, deleteRequest } from '@/controllers/requestController';
import { authenticateToken, authorizeRoles } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';
import { MANAGE_ROLES } from '@/lib/roles';

export async function GET(request, { params }) {
  await connectDB();

  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const authz = authorizeRoles(auth.user, ...MANAGE_ROLES);
  if (authz.error) {
    return NextResponse.json({ message: authz.error }, { status: authz.status });
  }

  const resolvedParams = await params;
  request.user = auth.user;
  return getRequestById(request, resolvedParams);
}

export async function PUT(request, { params }) {
  await connectDB();

  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const authz = authorizeRoles(auth.user, ...MANAGE_ROLES);
  if (authz.error) {
    return NextResponse.json({ message: authz.error }, { status: authz.status });
  }

  const resolvedParams = await params;
  request.user = auth.user;
  return updateRequest(request, resolvedParams);
}

export async function DELETE(request, { params }) {
  await connectDB();

  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const authz = authorizeRoles(auth.user, ...MANAGE_ROLES);
  if (authz.error) {
    return NextResponse.json({ message: authz.error }, { status: authz.status });
  }

  const resolvedParams = await params;
  request.user = auth.user;
  return deleteRequest(request, resolvedParams);
}