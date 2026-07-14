# Job Command Centre — Life 2.0

**Find. Score. Track. Land.**

A job search command centre built for Anirudh's 51-day Bengaluru sprint.

## Features

- **Search Aggregator** — opens LinkedIn, Naukri, Instahyre, Indeed, Wellfound & Google Jobs simultaneously with pre-filled queries
- **Ghost Job Scorer** — Claude scores each job for ghost risk and profile fit
- **Pipeline Tracker** — Kanban board: Saved → Applied → Followed Up → Interview → Offer / Rejected
- **Outreach Generator** — Claude writes tailored LinkedIn messages, InMails, referral asks, and follow-ups
- **localStorage** — auto-saves everything, export JSON as backup

## Setup on GitHub Pages

```bash
git init
git add .
git commit -m "Job Command Centre v1"
git remote add origin https://github.com/ar-datainfo/job-command-centre.git
git push -u origin main
```

Then: Settings → Pages → Deploy from branch → main → Save

Live at: `https://ar-datainfo.github.io/job-command-centre/`

## Daily workflow

1. **Search tab** — open all platforms at once, filter by past 7 days
2. **Add Job tab** — paste promising roles, Claude scores them instantly
3. **Pipeline tab** — advance stages as you progress
4. **Outreach tab** — generate tailored messages before hitting send

*Part of Life 2.0 — Sep 1 or bust.*
