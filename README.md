# FollowUpPro starter website

A Next.js starter frontend for the FollowUpPro lead and follow-up management SaaS.

## What's included
- Responsive dashboard UI
- Demo lead list and search
- Add-lead modal
- Pipeline board and follow-up calendar
- CSV export
- Dashboard KPI cards and sample follow-up priorities

## Important limitations
This is a **frontend starter/demo**, not a production SaaS yet. Demo records are saved in the browser (localStorage) only. Authentication, persistent database storage, multi-tenant access controls, real reminders, SMS/email delivery, billing and team permissions still need to be implemented and tested.

## Run locally
1. Install Node.js 20 or later.
2. Open this folder in a terminal.
3. Run:

```bash
npm install
npm run dev
```

4. Open http://localhost:3000

## Deploy
Push this project to a GitHub repository, then import that repository into Vercel. Add the production environment variables after Supabase integration has been implemented.

## Next production steps
1. Create Supabase project and database schema.
2. Implement Supabase Auth and Row Level Security.
3. Persist leads, customers, follow-ups and activities in PostgreSQL.
4. Add scheduled reminder processing and verified email/SMS providers.
5. Add subscription billing and enforce plan limits on the server.
6. Add automated tests, privacy policy, terms and operational monitoring.
