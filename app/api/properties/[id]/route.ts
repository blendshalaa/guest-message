import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PATCH /api/properties/[id]
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { autoSendEnabled, autoSendThreshold, hostVoiceSample } = body;

    const property = await prisma.property.update({
      where: { id: params.id },
      data: {
        ...(autoSendEnabled !== undefined && { autoSendEnabled }),
        ...(autoSendThreshold !== undefined && { autoSendThreshold }),
        ...(hostVoiceSample !== undefined && { hostVoiceSample }),
      },
      include: {
        faqs: true,
      },
    });

    return NextResponse.json({ success: true, property });
  } catch (error) {
    console.error('Error updating property:', error);
    return NextResponse.json(
      { error: 'Failed to update property' },
      { status: 500 }
    );
  }
}
