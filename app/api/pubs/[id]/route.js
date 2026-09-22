import { NextResponse } from 'next/server';
import { getPubById, updatePub, deletePub } from '@/controllers/pubController';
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
  return getPubById(request, resolvedParams);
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
  return updatePub(request, resolvedParams);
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
  return deletePub(request, resolvedParams);
}