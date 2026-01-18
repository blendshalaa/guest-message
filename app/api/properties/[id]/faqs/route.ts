import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/properties/[id]/faqs
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { category, question, answer } = body;

    if (!category || !question || !answer) {
      return NextResponse.json(
        { error: 'category, question, and answer are required' },
        { status: 400 }
      );
    }

    const faq = await prisma.faq.create({
      data: {
        propertyId: params.id,
        category,
        question,
        answer,
      },
    });

    return NextResponse.json({ success: true, faq });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to create FAQ' },
      { status: 500 }
    );
  }
}
