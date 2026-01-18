import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateGuestResponse } from '@/lib/ai-engine';

// POST /api/messages/generate
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messageId } = body;

    if (!messageId) {
      return NextResponse.json(
        { error: 'messageId is required' },
        { status: 400 }
      );
    }

    // Fetch message with property data
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        property: {
          include: {
            faqs: true,
          },
        },
      },
    });

    if (!message) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      );
    }

    // Generate AI response
    const aiResult = await generateGuestResponse(
      message.guestMessage,
      message.guestName,
      {
        name: message.property.name,
        faqs: message.property.faqs,
        hostVoiceSample: message.property.hostVoiceSample,
      }
    );

    // Check if auto-send should be triggered
    const shouldAutoSend =
      message.property.autoSendEnabled &&
      aiResult.confidence >= message.property.autoSendThreshold;

    // Update message with AI response (and auto-send if applicable)
    const updateData: any = {
      aiResponse: aiResult.response,
      confidenceScore: aiResult.confidence,
    };

    if (shouldAutoSend) {
      updateData.status = 'sent';
      updateData.finalResponse = aiResult.response;
      updateData.autoSent = true;
      updateData.sentAt = new Date();
    } else {
      updateData.status = 'pending';
    }

    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: updatedMessage,
      autoSent: shouldAutoSend,
      confidence: aiResult.confidence,
      response: aiResult.response,
      reasoning: aiResult.reasoning,
    });
  } catch (error) {
    console.error('Error generating message:', error);
    return NextResponse.json(
      { error: 'Failed to generate message response' },
      { status: 500 }
    );
  }
}
