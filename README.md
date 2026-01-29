# Lumina Church CMS

A modern, all-in-one platform for church management and member engagement.

## Features

### 🏢 Admin Dashboard
- **People Directory**: Manage members, families, and departments.
- **Finance**: Track income (tithes, offerings) and expenses with beautiful charts.
- **Check-in Kiosk**: Fast, secure check-in system for children/NextGen.
- **Media Library**: Upload and manage sermons, videos, and live streams.
- **Communications**: Send emails and SMS (integrated UI).
- **Calendar**: Schedule services and events.

### 📱 Member App (Mobile Web)
- **Home**: Verse of the day, announcements, and quick actions.
- **Events**: View upcoming services and register.
- **Community**: Real-time chat channels with **Live Video Calling**.
- **Sermons**: Watch past sermons and live streams.
- **Profile**: Manage personal details.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: SQLite (via Prisma ORM) - *Easily switchable to Postgres*
- **UI**: Tailwind CSS, Lucide Icons, Recharts, Framer Motion
- **Video**: Jitsi Meet Integration

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Setup Database**:
    ```bash
    npx prisma generate
    npx prisma db push
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Visit [http://localhost:3000](http://localhost:3000)

## Key Routes

- **Admin Login**: `/login` (Default admin mock login available)
- **Admin Panel**: `/admin`
- **Member App**: `/app`
- **Kiosk Mode**: `/admin/check-in`

## Deployment

This project is configured for Vercel.
1. Push to GitHub.
2. Import repo in Vercel.
3. Add environment variables (DATABASE_URL, etc.).

---
*Built with ❤️ by Antigravity*
