import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/messages
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get('propertyId');
    const status = searchParams.get('status') || 'pending';

    const where: any = { status };
    if (propertyId) {
      where.propertyId = propertyId;
    }

    const messages = await prisma.message.findMany({
      where,
      include: {
        property: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Get stats
    const totalPending = await prisma.message.count({
      where: { status: 'pending' },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sentToday = await prisma.message.count({
      where: {
        status: 'sent',
        sentAt: {
          gte: today,
        },
      },
    });

    // Calculate average response time (in minutes)
    const sentMessages = await prisma.message.findMany({
      where: {
        status: 'sent',
        sentAt: { not: null },
      },
      select: {
        createdAt: true,
        sentAt: true,
      },
    });

    const avgResponseTime = sentMessages.length > 0
      ? sentMessages.reduce((acc, msg) => {
          if (msg.sentAt) {
            const diff = (msg.sentAt.getTime() - msg.createdAt.getTime()) / (1000 * 60);
            return acc + diff;
          }
          return acc;
        }, 0) / sentMessages.length
      : 0;

    return NextResponse.json({
      messages,
      stats: {
        pending: totalPending,
        sentToday,
        avgResponseTime: Math.round(avgResponseTime),
      },
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}
