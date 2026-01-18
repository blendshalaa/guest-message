import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/analytics
export async function GET(request: Request) {
  try {
    // Get date range (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Total messages
    const totalMessages = await prisma.message.count();

    // Auto-sent percentage
    const autoSentCount = await prisma.message.count({
      where: { autoSent: true },
    });
    const autoSentPercentage = totalMessages > 0 ? (autoSentCount / totalMessages) * 100 : 0;

    // Average response time (in minutes)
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

    const avgResponseTime =
      sentMessages.length > 0
        ? sentMessages.reduce((acc, msg) => {
            if (msg.sentAt) {
              const diff = (msg.sentAt.getTime() - msg.createdAt.getTime()) / (1000 * 60);
              return acc + diff;
            }
            return acc;
          }, 0) / sentMessages.length
        : 0;

    // Messages by category (based on FAQ categories)
    const messages = await prisma.message.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo },
      },
      include: {
        property: {
          include: {
            faqs: true,
          },
        },
      },
    });

    // Categorize messages based on keywords
    const categoryCounts: Record<string, number> = {};
    const categories = ['WiFi', 'Parking', 'Check-in', 'Check-out', 'Rules', 'Recommendations'];

    categories.forEach((cat) => {
      categoryCounts[cat] = 0;
    });

    messages.forEach((msg) => {
      const msgLower = msg.guestMessage.toLowerCase();
      if (msgLower.includes('wifi') || msgLower.includes('wi-fi') || msgLower.includes('password')) {
        categoryCounts['WiFi']++;
      }
      if (msgLower.includes('parking') || msgLower.includes('park')) {
        categoryCounts['Parking']++;
      }
      if (msgLower.includes('check-in') || msgLower.includes('check in')) {
        categoryCounts['Check-in']++;
      }
      if (msgLower.includes('checkout') || msgLower.includes('check-out')) {
        categoryCounts['Check-out']++;
      }
      if (msgLower.includes('rule') || msgLower.includes('policy')) {
        categoryCounts['Rules']++;
      }
      if (msgLower.includes('recommend') || msgLower.includes('restaurant') || msgLower.includes('coffee')) {
        categoryCounts['Recommendations']++;
      }
    });

    const messagesByCategory = Object.entries(categoryCounts)
      .map(([category, count]) => ({ category, count }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);

    // Messages over time (last 30 days)
    const messagesOverTime: Record<string, { count: number; autoSent: number }> = {};
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      messagesOverTime[dateStr] = { count: 0, autoSent: 0 };
    }

    messages.forEach((msg) => {
      const dateStr = msg.createdAt.toISOString().split('T')[0];
      if (messagesOverTime[dateStr]) {
        messagesOverTime[dateStr].count++;
        if (msg.autoSent) {
          messagesOverTime[dateStr].autoSent++;
        }
      }
    });

    const messagesOverTimeArray = Object.entries(messagesOverTime).map(([date, data]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: data.count,
      autoSent: data.autoSent,
    }));

    return NextResponse.json({
      totalMessages,
      autoSentPercentage,
      avgResponseTime: Math.round(avgResponseTime),
      messagesByCategory,
      messagesOverTime: messagesOverTimeArray,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
