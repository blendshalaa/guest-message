import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PATCH /api/properties/[id]/faqs/[faqId]
export async function PATCH(
  request: Request,
  { params }: { params: { id: string; faqId: string } }
) {
  try {
    const body = await request.json();
    const { category, question, answer } = body;

    const faq = await prisma.faq.update({
      where: { id: params.faqId },
      data: {
        ...(category !== undefined && { category }),
        ...(question !== undefined && { question }),
        ...(answer !== undefined && { answer }),
      },
    });

    return NextResponse.json({ success: true, faq });
  } catch (error) {
    console.error('Error updating FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to update FAQ' },
      { status: 500 }
    );
  }
}

// DELETE /api/properties/[id]/faqs/[faqId]
export async function DELETE(
  request: Request,
  { params }: { params: { id: string; faqId: string } }
) {
  try {
    await prisma.faq.delete({
      where: { id: params.faqId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to delete FAQ' },
      { status: 500 }
    );
  }
}
