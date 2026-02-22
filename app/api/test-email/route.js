// app/api/test-email/route.js
import { NextResponse } from 'next/server';
import { getTransporter } from '@/lib/emailService';

export async function POST(request) {
  try {
    const transporter = getTransporter();
    
    if (!transporter) {
      return NextResponse.json({ 
        success: false, 
        message: 'Email service not configured. Check your .env file.' 
      }, { status: 400 });
    }
    
    const { to, subject, text } = await request.json();
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to || process.env.EMAIL_USER,
      subject: subject || 'Test Email from DSS Website',
      text: text || 'This is a test email from the DSS website backend.',
      html: text ? `<p>${text}</p>` : '<p>This is a test email from the DSS website backend.</p>'
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Test email sent successfully:', info.response);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Test email sent successfully',
      info: info.response 
    });
  } catch (error) {
    console.error("Test email error:", error.message);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to send test email',
      error: error.message 
    }, { status: 500 });
  }
}