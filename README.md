# CareSync — Client

Next.js 15 (App Router, TypeScript) frontend for CareSync, with Better Auth (MongoDB adapter) handling authentication.

See the repository-root `README.md` for full setup, test credentials, deployment and feature documentation.

## Quick start
```bash
cp .env.example .env.local   # MongoDB Atlas URI (same DB as the API), BETTER_AUTH_SECRET, API URL
npm install
npm run dev                  # http://localhost:3000
npm run build
```

## Highlights
- Role-based dashboards: Patient (`/dashboard/patient`), Operator (`/dashboard/operator`), Admin (`/dashboard/admin`)
- Specialist search with compound filters + pagination, doctor profiles with live slots
- Stripe checkout booking flow with `/success` `/fail` `/cancel` callbacks and PDF receipts (jsPDF)
- AI Health Assistant chat, saved specialists, profile with ImgBB upload, dark/light theme
- Lucide icons throughout; Sonner toasts (no browser alerts)
