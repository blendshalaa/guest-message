import Anthropic from '@anthropic-ai/sdk';
import { Faq } from '@prisma/client';

interface PropertyData {
  name: string;
  faqs: Faq[];
  hostVoiceSample: string;
}

interface GenerateResponseResult {
  response: string;
  confidence: number;
  reasoning: string;
}

export async function generateGuestResponse(
  guestMessage: string,
  guestName: string,
  propertyData: PropertyData
): Promise<GenerateResponseResult> {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  // Build FAQ context
  const faqContext = propertyData.faqs.length > 0
    ? `\n\nFAQs:\n${propertyData.faqs.map(faq => `Q: ${faq.question}\nA: ${faq.answer}`).join('\n\n')}`
    : '';

  // System prompt
  const systemPrompt = `You are a friendly property assistant for ${propertyData.name}.

Instructions:
- Answer questions using the FAQs provided when relevant
- Match the host's communication style and tone from their example messages
- Keep responses concise: 2-4 sentences maximum
- Always use the guest's name: ${guestName}
- Never fabricate information not in the FAQs or host examples
- Be warm, helpful, and professional

Rules:
- If you're unsure about something, say: "Let me check with the host and get back to you"
- If the question isn't covered in FAQs, respond based on the host's communication style
- Keep it brief and friendly

Host's communication style examples:
${propertyData.hostVoiceSample}`;

  // User message
  const userMessage = `Guest message from ${guestName}:\n\n${guestMessage}`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022', // Latest Claude Sonnet model
      max_tokens: 500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userMessage + faqContext,
        },
      ],
    });

    const response = message.content[0].type === 'text' 
      ? message.content[0].text 
      : '';

    // Calculate confidence score
    const confidence = calculateConfidenceScore(
      guestMessage.toLowerCase(),
      response,
      propertyData.faqs
    );

    // Generate reasoning
    const reasoning = generateReasoning(confidence, guestMessage, response, propertyData.faqs);

    return {
      response: response.trim(),
      confidence,
      reasoning,
    };
  } catch (error) {
    console.error('Error generating AI response:', error);
    throw new Error('Failed to generate AI response');
  }
}

function calculateConfidenceScore(
  guestMessageLower: string,
  response: string,
  faqs: Faq[]
): number {
  let score = 50; // Start at neutral

  // HIGH CONFIDENCE indicators
  if (guestMessageLower.includes('wifi') || guestMessageLower.includes('wi-fi') || guestMessageLower.includes('password')) {
    score += 40;
  }
  if (guestMessageLower.includes('parking') || guestMessageLower.includes('park')) {
    score += 40;
  }
  if (guestMessageLower.includes('check-in') || guestMessageLower.includes('check in') || guestMessageLower.includes('checkout') || guestMessageLower.includes('check-out')) {
    score += 40;
  }

  // Check if question matches any FAQ
  const matchesFaq = faqs.some(faq => {
    const faqLower = faq.question.toLowerCase();
    return guestMessageLower.includes(faqLower.substring(0, 10)) || 
           faqLower.includes(guestMessageLower.substring(0, 10));
  });
  if (matchesFaq) {
    score += 30;
  }

  // Response length bonus
  if (response.length < 150) {
    score += 20;
  }

  // LOW CONFIDENCE indicators
  if (guestMessageLower.includes('problem') || guestMessageLower.includes('broken') || guestMessageLower.includes('refund')) {
    score -= 60;
  }
  if (response.toLowerCase().includes('let me check')) {
    score -= 50;
  }

  // Ambiguity check
  const ambiguousWords = ['what', 'how', 'where', 'when', 'why', 'which'];
  const ambiguousCount = ambiguousWords.filter(word => guestMessageLower.includes(word)).length;
  if (ambiguousCount > 2) {
    score -= 30;
  }

  // Response length penalty
  if (response.length > 300) {
    score -= 20;
  }

  // Clamp between 0 and 100
  return Math.max(0, Math.min(100, score));
}

function generateReasoning(
  confidence: number,
  guestMessage: string,
  response: string,
  faqs: Faq[]
): string {
  const reasons: string[] = [];

  if (confidence >= 80) {
    reasons.push('High confidence - safe to auto-send');
  } else if (confidence >= 50) {
    reasons.push('Moderate confidence - review recommended');
  } else {
    reasons.push('Low confidence - manual review required');
  }

  const guestLower = guestMessage.toLowerCase();
  if (guestLower.includes('wifi') || guestLower.includes('parking') || guestLower.includes('check-in')) {
    reasons.push('Common FAQ question');
  }

  if (response.toLowerCase().includes('let me check')) {
    reasons.push('Response indicates uncertainty');
  }

  if (guestLower.includes('problem') || guestLower.includes('broken')) {
    reasons.push('Contains problem/complaint keywords');
  }

  if (response.length < 150) {
    reasons.push('Concise response');
  } else if (response.length > 300) {
    reasons.push('Long response may need editing');
  }

  return reasons.join('; ');
}
