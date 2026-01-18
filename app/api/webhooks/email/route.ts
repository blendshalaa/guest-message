import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseIncomingEmail, type IncomingEmail } from '@/lib/email';

// POST /api/webhooks/email
export async function POST(request: Request) {
  try {
    // Verify webhook secret (optional but recommended)
    const webhookSecret = request.headers.get('x-webhook-secret');
    if (process.env.WEBHOOK_SECRET && webhookSecret !== process.env.WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Resend webhook format
    // Adjust based on your Resend webhook payload structure
    const emailData: IncomingEmail = {
      from: body.from || body.data?.from?.email || '',
      to: body.to || body.data?.to || '',
      subject: body.subject || body.data?.subject || '',
      text: body.text || body.data?.text || '',
      html: body.html || body.data?.html || '',
    };

    // Parse email
    const parsed = parseIncomingEmail(emailData);

    if (!parsed.propertyId) {
      console.error('No property ID found in email address:', emailData.to);
      return NextResponse.json(
        { error: 'Invalid email address format' },
        { status: 400 }
      );
    }

    // Verify property exists
    const property = await prisma.property.findUnique({
      where: { id: parsed.propertyId },
    });

    if (!property) {
      console.error('Property not found:', parsed.propertyId);
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Save message to database
    const message = await prisma.message.create({
      data: {
        propertyId: parsed.propertyId,
        guestName: parsed.guestName,
        guestEmail: parsed.guestEmail,
        guestMessage: parsed.messageBody,
        status: 'new',
      },
    });

    // Trigger AI generation (fire and forget)
    fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/messages/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId: message.id }),
    }).catch((error) => {
      console.error('Error triggering AI generation:', error);
    });

    return NextResponse.json({ success: true, messageId: message.id });
  } catch (error) {
    console.error('Error processing email webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process email' },
      { status: 500 }
    );
  }
}
