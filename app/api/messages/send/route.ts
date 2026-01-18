import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmailResponse } from '@/lib/email';

// POST /api/messages/send
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messageId, editedResponse } = body;

    if (!messageId) {
      return NextResponse.json(
        { error: 'messageId is required' },
        { status: 400 }
      );
    }

    // Fetch message with property
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        property: true,
      },
    });

    if (!message) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      );
    }

    // Prepare final response
    const finalResponse = editedResponse || message.aiResponse || '';

    if (!finalResponse) {
      return NextResponse.json(
        { error: 'No response content to send' },
        { status: 400 }
      );
    }

    // Send email to guest
    if (message.guestEmail) {
      const emailResult = await sendEmailResponse(
        message.guestEmail,
        message.guestName,
        `Re: ${message.property.name}`,
        finalResponse
      );

      if (!emailResult.success) {
        return NextResponse.json(
          { error: `Failed to send email: ${emailResult.error}` },
          { status: 500 }
        );
      }
    }

    // Calculate response time (in minutes)
    const sentAt = new Date();
    const responseTimeMinutes = Math.round(
      (sentAt.getTime() - message.createdAt.getTime()) / (1000 * 60)
    );

    // Update message status
    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: {
        status: 'sent',
        finalResponse,
        sentAt,
        autoSent: false, // Manual send
      },
    });

    return NextResponse.json({
      success: true,
      message: updatedMessage,
      responseTimeMinutes,
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
