# Local Development Setup

To run this project locally with the Vercel API proxy, follow these steps:

## Quick Start (Recommended - Using Vercel CLI)

### 1. Install Vercel CLI
```bash
npm install -g vercel
# or
pnpm add -g vercel
```

### 2. Create `.env.local` in project root
```
# .env.local
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_workers_ai_api_token
CLOUDFLARE_MODEL=@cf/google/gemma-4-26b-a4b-it
```

### 3. Run with Vercel CLI
```bash
cd artifacts/pdf-translator
vercel dev
```

This will automatically:
- Run Vite dev server
- Set up API routes on `/api/*`
- Handle all proxying correctly

The app will be available at `http://localhost:3000`

---

## Alternative: Manual Setup

If you don't want to use Vercel CLI:

### 1. Install dependencies
```bash
cd artifacts/pdf-translator
pnpm install
```

### 2. Create `.env.local` file
```bash
# Create in artifacts/pdf-translator directory
PORT=5173
BASE_PATH=/
```

### 3. Run dev server
```bash
pnpm run dev
```

⚠️ **Note:** With this method, the `/api/translate` endpoint won't work locally. You'll need to either:
- Deploy to Vercel first and test there
- Or use `vercel dev` (recommended)

---

## How to Use

1. Open the app (http://localhost:5173 or http://localhost:3000)
2. Click the Settings icon (gear icon in top right)
3. Select source and target languages
4. Upload a PDF file
5. Click the translate button

## Cloudflare Workers AI Credentials

This app uses Cloudflare Workers AI. The default model is `@cf/google/gemma-4-26b-a4b-it`.

- Create a Workers AI API token with `Workers AI - Read` and `Workers AI - Edit` permissions.
- Local dev: set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and optionally `CLOUDFLARE_MODEL` in `.env.local` to test the API route with `vercel dev`.
- Production (Vercel): set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and optionally `CLOUDFLARE_MODEL` in your Project Settings → Environment Variables. `CLOUDFLARE_MODEL` defaults to `@cf/google/gemma-4-26b-a4b-it` when unset.

---

## Environment Variable Security

✅ **Why it's safe:**
- The Cloudflare API token and model selection are stored only on the server (Vercel Environment Variables)
- It is never exposed to the browser or stored in localStorage
- Frontend calls your own backend at `/api/translate`; the backend calls Cloudflare Workers AI

---

## Deploying to Vercel

1. Push your code to GitHub/GitLab
2. Go to https://vercel.com
3. Connect your repository
4. Click "Deploy"
5. That's it! ✨

The `/api` folder will automatically be deployed as Vercel Functions.

Before using the app, set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in Project Settings → Environment Variables. To choose another model, add or update `CLOUDFLARE_MODEL` there, then redeploy.

