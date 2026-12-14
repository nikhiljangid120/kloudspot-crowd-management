# Kloudspot: Crowd Management System

A responsive single-page dashboard for real-time venue occupancy monitoring, footfall and dwell-time analytics, demographic trends, paginated entry/exit session logs, and live Socket.IO zone alerts.

## Features

- **JWT Authentication:** Login screen with masked password visibility toggle, error handling, and quick-fill staging credentials (`test@test.com` / `1234567890`).
- **Overview Dashboard:** Live Occupancy, Today's Footfall, Average Dwell Time, Overall Occupancy Timeline, Male/Female Demographics Pie & Bar Charts, and Real-Time Socket.IO Zone Alerts (`alert` and `live_occupancy` events).
- **Crowd Entries Log:** Paginated visitor session table showing visitor name, gender, zone, severity, entry/exit timestamps, and dwell duration.
- **Resilient Fallback:** Gracefully handles staging analytics timeouts with non-blocking telemetry fallback while keeping live auth, sites, and Socket.IO active.

## Tech Stack

- React 19, TypeScript, Vite, Tailwind CSS v4
- Recharts, Socket.IO Client, Axios, Lucide Icons
- Vitest + React Testing Library

## Local Setup

```bash
cp .env.example .env
npm install
npm test
npm run dev
```
