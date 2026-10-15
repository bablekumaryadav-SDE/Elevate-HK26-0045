# GreenPulse AI 🌱

**Sustainable Campus / Office Resource & Energy Audit Portal** — hackathon demo built with React, Vite, Recharts and Node.js/Express.

## Features
- Campus resource dashboard for electricity, water and paper
- Building-level consumption and trend charts
- Explainable, rule-based anomaly alerts
- Practical savings recommendations and estimated savings
- CSV export and print / Save-as-PDF report
- Simulated sample data; no API keys or hardware required

> Demo notice: readings are simulated. Savings and carbon figures are estimates, not audited utility measurements. The anomaly rules are transparent heuristics, not a trained AI model.

## Requirements
Node.js 18+ and npm.

## Run locally
Open two terminals from the project root.

Terminal 1:
```bash
cd backend
npm install
npm run dev
```

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (usually http://localhost:5173). API health check: http://localhost:5000/api/health.

## GitHub
Create an empty repository on GitHub, then run from the project root:
```bash
git init
git add .
git commit -m "Build GreenPulse AI campus sustainability dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/greenpulse-ai.git
git push -u origin main
```

## Deployment (frontend: Vercel, backend: Render)
1. Push this project to GitHub.
2. On Render, create a new Blueprint from the repo. `render.yaml` configures the backend service from `backend/`. Wait for it to deploy, then test `https://YOUR-API.onrender.com/api/health`.
3. On Vercel, import the same GitHub repo. Set **Root Directory** to `frontend`; framework should be Vite.
4. In Vercel project settings, add environment variable `VITE_API_URL` with the Render backend origin only, e.g. `https://greenpulse-api.onrender.com` (no `/api`, no trailing slash). Redeploy the frontend after setting it.
5. Test dashboard loading, resolve an alert, and download CSV on the deployed URL.

Note: free hosting can take time to build and may sleep when idle. Keep 10–15 minutes for deployment troubleshooting.

## Stack
- Frontend: React, Vite, Recharts, Lucide React
- Backend: Node.js, Express, CORS
- Analytics: transparent rule-based checks on simulated data
