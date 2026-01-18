# AI-Powered Airbnb Guest Messaging Assistant

A Next.js 14 application for automating Airbnb guest communications using AI.

## Features

- 🤖 **AI-Powered Responses** - Uses Claude Sonnet 4 to generate personalized responses
- ⚡ **Auto-Send** - Automatically sends high-confidence responses
- 📧 **Email Integration** - Forward guest messages via email, receive automated responses
- 📊 **Analytics Dashboard** - Track message volume, response times, and categories
- ⚙️ **Property Settings** - Configure auto-send thresholds, FAQs, and host voice
- 🎨 **Modern UI** - Built with Tailwind CSS and shadcn/ui components

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript** (strict mode)
- **Prisma ORM** with PostgreSQL
- **Tailwind CSS** + **shadcn/ui**
- **@anthropic-ai/sdk** for AI (Claude Sonnet 4)
- **@tanstack/react-query** for data fetching
- **Resend** for email
- **Recharts** for analytics

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://localhost:5432/airbnb_messaging
ANTHROPIC_API_KEY=your_anthropic_api_key_here
RESEND_API_KEY=your_resend_api_key_here
RESEND_FROM_EMAIL=noreply@yourdomain.com
NEXT_PUBLIC_URL=http://localhost:3000
WEBHOOK_SECRET=your_webhook_secret_here
```

### 3. Database Setup

Make sure PostgreSQL is running, then:

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
/app
  /api
    /messages
      /generate/route.ts - Generate AI responses
      /send/route.ts - Send messages to guests
      /route.ts - List messages
    /properties
      /route.ts - List/create properties
      /[id]/route.ts - Update property settings
      /[id]/faqs/route.ts - Manage FAQs
    /analytics/route.ts - Analytics data
    /webhooks
      /email/route.ts - Email webhook handler
  /dashboard
    /page.tsx - Main dashboard
    /settings/page.tsx - Property settings
    /analytics/page.tsx - Analytics dashboard
  /onboarding/page.tsx - 3-step onboarding wizard
  layout.tsx - Root layout with providers
  page.tsx - Landing page
/components
  /ui - shadcn/ui components
  /providers.tsx - React Query provider
  /error-boundary.tsx - Error boundary component
  /loading-skeleton.tsx - Loading states
/lib
  /prisma.ts - Prisma client singleton
  /ai-engine.ts - AI response generation
  /email.ts - Email parsing and sending
/prisma
  schema.prisma - Database schema
```

## Usage

### Onboarding

1. Go to `/onboarding`
2. Complete the 3-step wizard:
   - Step 1: Property basics (name, address)
   - Step 2: Property details (WiFi, check-in, parking, etc.)
   - Step 3: Host voice training (example messages)
3. FAQs are automatically generated from Step 2

### Email Forwarding

1. Go to Settings (`/dashboard/settings`)
2. Copy your unique forward email: `property-[id]@yourdomain.com`
3. Set up email forwarding in your Airbnb account to forward messages to this address
4. Configure Resend webhook to receive incoming emails

### Dashboard

- View pending messages requiring approval
- Approve & send, edit & send, or skip messages
- Messages auto-generate AI responses
- High-confidence messages can auto-send (if enabled)

### Settings

- Toggle auto-send on/off
- Adjust confidence threshold (0-100)
- Manage FAQs (add/edit/delete)
- Edit host voice sample

## Testing Checklist

- [x] Onboarding flow end-to-end
- [x] Message approval workflow
- [x] Auto-send logic with different confidence scores
- [x] Email webhook with sample data
- [x] Error states handled gracefully
- [x] Responsive design (mobile-friendly)
- [x] Loading states and skeletons
- [x] Toast notifications

## Deployment Checklist

### 1. Database Setup

- Set up PostgreSQL on Railway/Render/Supabase
- Update `DATABASE_URL` in production environment
- Run `npx prisma db push` in production

### 2. API Keys

- Get Anthropic API key from [console.anthropic.com](https://console.anthropic.com)
- Get Resend API key from [resend.com](https://resend.com)
- Configure `RESEND_FROM_EMAIL` with verified domain

### 3. Email Webhook

- Configure Resend webhook to point to: `https://yourdomain.com/api/webhooks/email`
- Set `WEBHOOK_SECRET` for security

### 4. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### 5. Environment Variables in Vercel

Add all environment variables from `.env` to Vercel dashboard:
- `DATABASE_URL`
- `ANTHROPIC_API_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `NEXT_PUBLIC_URL`
- `WEBHOOK_SECRET`

## License

MIT
