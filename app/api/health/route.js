// app/api/health/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import { getTransporter } from '@/lib/emailService';

export async function GET() {
  try {
    await connectDB();
    
    return NextResponse.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      database: "connected",
      emailService: process.env.EMAIL_USER ? "configured" : "not configured",
      environment: process.env.NODE_ENV || "development"
    });
  } catch (error) {
    return NextResponse.json({ 
      status: "error", 
      message: error.message 
    }, { status: 500 });
  }
}