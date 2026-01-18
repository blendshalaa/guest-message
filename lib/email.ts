import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface IncomingEmail {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface ParsedEmail {
  guestName: string;
  guestEmail: string;
  messageBody: string;
  propertyId: string | null;
}

/**
 * Extract property ID from email address
 * Format: property-[id]@yourdomain.com
 */
export function extractPropertyId(emailAddress: string): string | null {
  const match = emailAddress.match(/property-([a-zA-Z0-9]+)@/);
  return match ? match[1] : null;
}

/**
 * Parse incoming email to extract guest info and clean body
 */
export function parseIncomingEmail(email: IncomingEmail): ParsedEmail {
  // Extract property ID from recipient
  const propertyId = extractPropertyId(email.to);

  // Extract guest name and email from sender
  const fromMatch = email.from.match(/^(.+?)\s*<(.+?)>$/) || [null, email.from, email.from];
  const guestName = fromMatch[1]?.trim() || email.from.split('@')[0] || 'Guest';
  const guestEmail = fromMatch[2]?.trim() || email.from;

  // Clean email body
  let messageBody = email.text || email.html || '';
  
  // Remove HTML tags if present
  messageBody = messageBody.replace(/<[^>]*>/g, '');
  
  // Remove email signatures (common patterns)
  messageBody = messageBody.split(/--\s*$/m)[0]; // Remove everything after "--"
  messageBody = messageBody.split(/Sent from/i)[0]; // Remove "Sent from" signatures
  messageBody = messageBody.split(/On .+ wrote:/i)[0]; // Remove quoted replies
  messageBody = messageBody.split(/From:/i)[0]; // Remove forwarded email headers
  
  // Remove excessive whitespace
  messageBody = messageBody.replace(/\n{3,}/g, '\n\n').trim();

  return {
    guestName,
    guestEmail,
    messageBody,
    propertyId,
  };
}

/**
 * Send email response to guest via Resend
 */
export async function sendEmailResponse(
  to: string,
  guestName: string,
  subject: string,
  body: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@yourdomain.com';

    const { data, error } = await resend.emails.send({
      from: `Airbnb Assistant <${fromEmail}>`,
      to: [to],
      subject: subject || `Re: Your message`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <p>Hi ${guestName},</p>
          <div style="white-space: pre-wrap; line-height: 1.6;">
            ${body.replace(/\n/g, '<br>')}
          </div>
          <p style="margin-top: 20px; color: #666; font-size: 12px;">
            This is an automated response from your host's AI assistant.
          </p>
        </div>
      `,
      text: body,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
