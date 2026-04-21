# 🚀 Rhema Suite — Production Launch Guide

A full-stack Church Management & Growth Platform built with Next.js 16, Prisma, PostgreSQL, and Paystack.

---

## ⚡ Pre-Flight Checklist (Based on shipping best practices)

- [x] API keys in `.env`, not in source code
- [x] `.env*` in `.gitignore`
- [x] Rate limiting on all public endpoints (`src/lib/api-security.ts`)
- [x] All user input validated and sanitized server-side
- [x] Tenant isolation enforced on every database query (our "RLS")
- [x] Auth guard (`withAuth`) on every API route
- [ ] Test with a second tenant account before going live

---

## 🛠 First-Time Setup

### 1. Clone & Install
```bash
git clone https://github.com/your-org/rhema-suite.git
cd rhema-suite
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Fill in all required values in .env
```

**Required variables:**
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | Your production domain |
| `NEXTAUTH_SECRET` | Run: `openssl rand -base64 32` |
| `PAYSTACK_SECRET_KEY` | From Paystack dashboard |
| `PAYSTACK_PUBLIC_KEY` | From Paystack dashboard |
| `TERMII_API_KEY` | From Termii account |
| `CRON_SECRET` | Run: `openssl rand -base64 32` |

### 3. Database Setup
```bash
# Push schema to production database
npx prisma db push

# Seed subscription plans
npx tsx scripts/seed-plans.ts
```

### 4. Build & Test
```bash
npm run build       # Must exit with code 0
npx tsc --noEmit    # Must return no errors
```

---

## 🌐 Deploy to Vercel (Recommended)

### 1. Push to GitHub
```bash
git add .
git commit -m "feat: production-ready Rhema Suite"
git push origin main
```

### 2. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set **Framework**: Next.js
3. Set **Environment Variables** (copy from `.env`)
4. Click **Deploy**

### 3. Configure Paystack Webhook
After deploying, go to [Paystack Dashboard → Webhooks](https://dashboard.paystack.com/#/settings/developer):
- **Webhook URL**: `https://your-vercel-url.vercel.app/api/billing/webhook`
- **Events**: `charge.success`, `subscription.disable`

### 4. Configure Vercel Cron Jobs
`vercel.json` has these automated jobs:
| Schedule | Job | Effect |
|---|---|---|
| `0 8 * * 1` (Mon 8am) | Weekly Compliance Check | Flags overdue reports |
| `0 7 1 * *` (1st of month, 7am) | MONTHLY_SMS_CREDIT | Credits 416 units to annual subscribers |
| `0 9 * * *` (Daily 9am) | Daily Discipleship Triggers | Sends follow-up messages |

> **Note**: Vercel cron jobs require a Pro plan for schedules more frequent than daily.

### 5. Custom Domain (Optional)
In Vercel → Project Settings → Domains → Add your domain.

---

## 💳 Payment Channels

### Inbound: Churches → Rhema Suite
- **Gateway**: Paystack
- **Flow**: Church selects plan → Paystack checkout → `charge.success` webhook → subscription activated → SMS units credited
- **Plans**: Monthly (₦5,000/mo · 500 SMS units) | Annual (₦50,000/yr · 5,000 SMS units)

### Outbound: Rhema Suite → SMS Provider
- **Provider**: Termii
- **Flow**: church broadcasts SMS → `consumeSmsUnit()` checks balance → Termii API sends message → unit balance decremented
- **Annual auto-top-up**: 416 units deposited on 1st of each month via Vercel cron

---

## 📱 Member Mobile App (PWA)

The `/app/*` routes are a Progressive Web App members can install:
1. Visit `https://your-domain.com/app`
2. Tap **Add to Home Screen** in the browser
3. Land on the member portal: Bible, Events, Check-in, Giving, Prayer

---

## 🔒 Security Architecture

| Layer | Implementation |
|---|---|
| Authentication | NextAuth.js with credential & session-based auth |
| Tenant isolation | Every DB query filters by `tenantId` from session |
| Rate limiting | In-memory sliding window (`src/lib/api-security.ts`) |
| Input validation | `sanitizeString()` + `requireFields()` on all POST bodies |
| Webhook security | HMAC-SHA512 signature verification on Paystack webhooks |
| Cron security | `CRON_SECRET` header required on trigger endpoint |
| Security headers | X-Frame-Options, X-XSS-Protection, CSP via `vercel.json` |

---

## 🏗 Architecture Overview

```
src/
├── app/
│   ├── admin/          ← Church admin portal
│   ├── app/            ← Member mobile PWA
│   ├── api/            ← REST endpoints (all secured)
│   └── (public)/       ← Landing, pricing, login
├── lib/
│   ├── api-security.ts ← Rate limiting, auth guard, sanitization
│   ├── sms-credits.ts  ← SMS unit allocation engine
│   ├── prisma.ts       ← DB client
│   └── messaging/      ← Termii/Twilio adapters
└── components/
    ├── admin/          ← Dashboard components
    ├── app/            ← Member-facing components
    └── billing/        ← PaymentChannels, PricingTable
```

---

## 🧑‍💻 Local Development

```bash
npm run dev             # Start dev server at localhost:3000
npx prisma studio       # Visual DB browser at localhost:5555
```

Test payment flow locally using Paystack test keys (`sk_test_...`).

---

## 📞 Support

Built by the Rhema Suite engineering team.
For deployment issues, open a GitHub issue or contact support@rhemasuite.com.
