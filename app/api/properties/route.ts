import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/properties
export async function GET(request: Request) {
  try {
    // For now, get all properties (in production, filter by user)
    const properties = await prisma.property.findMany({
      include: {
        faqs: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ properties });
  } catch (error) {
    console.error('Error fetching properties:', error);
    return NextResponse.json(
      { error: 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}

// POST /api/properties
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId,
      name,
      address,
      hostVoiceSample,
      wifiName,
      wifiPassword,
      checkInTime,
      checkInInstructions,
      checkOutTime,
      parkingInfo,
      houseRules,
      localRecommendations,
    } = body;

    if (!userId || !name || !hostVoiceSample) {
      return NextResponse.json(
        { error: 'userId, name, and hostVoiceSample are required' },
        { status: 400 }
      );
    }

    // Create or get user
    let user = await prisma.user.findUnique({
      where: { email: userId }, // Assuming userId is email for now
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: userId,
          name: userId.split('@')[0],
        },
      });
    }

    // Create property
    const property = await prisma.property.create({
      data: {
        userId: user.id,
        name,
        address: address || null,
        hostVoiceSample,
      },
    });

    // Auto-generate FAQs from property details
    const faqsToCreate = [];

    if (wifiName && wifiPassword) {
      faqsToCreate.push({
        propertyId: property.id,
        category: 'Connectivity',
        question: "What's the WiFi password?",
        answer: `WiFi Name: ${wifiName}\nPassword: ${wifiPassword}`,
      });
    }

    if (checkInTime) {
      faqsToCreate.push({
        propertyId: property.id,
        category: 'Check-in',
        question: 'What time is check-in?',
        answer: `Check-in time is ${checkInTime}. ${checkInInstructions || ''}`,
      });
    }

    if (checkOutTime) {
      faqsToCreate.push({
        propertyId: property.id,
        category: 'Check-out',
        question: 'What time is check-out?',
        answer: `Check-out time is ${checkOutTime}.`,
      });
    }

    if (parkingInfo) {
      faqsToCreate.push({
        propertyId: property.id,
        category: 'Parking',
        question: 'Where can I park?',
        answer: parkingInfo,
      });
    }

    if (houseRules) {
      faqsToCreate.push({
        propertyId: property.id,
        category: 'Rules',
        question: 'What are the house rules?',
        answer: houseRules,
      });
    }

    if (localRecommendations) {
      faqsToCreate.push({
        propertyId: property.id,
        category: 'Recommendations',
        question: 'Any local recommendations?',
        answer: localRecommendations,
      });
    }

    if (faqsToCreate.length > 0) {
      await prisma.faq.createMany({
        data: faqsToCreate,
      });
    }

    // Fetch property with FAQs
    const propertyWithFaqs = await prisma.property.findUnique({
      where: { id: property.id },
      include: {
        faqs: true,
      },
    });

    return NextResponse.json({
      success: true,
      property: propertyWithFaqs,
    });
  } catch (error) {
    console.error('Error creating property:', error);
    return NextResponse.json(
      { error: 'Failed to create property' },
      { status: 500 }
    );
  }
}
