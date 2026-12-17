# Vercel Deployment Guide — Cloud Dynasty SOABI

This project is fully configured and optimized for zero-configuration or custom deployment on **Vercel**.

---

## ⚡ Deployment Methods

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. Push your repository to **GitHub** or **GitLab**.
2. Go to [https://vercel.com/new](https://vercel.com/new).
3. Import your repository (`cloud-dynasty-soabi`).
4. **Project Settings**:
   - **Framework Preset**: `Other` (or auto-detected).
   - **Root Directory**: `./`
   - **Build Command**: `npm run build` (or leave default).
   - **Output Directory**: `dist` (or leave default).
   - **Install Command**: `npm install`.
5. Click **Deploy**.

Vercel will automatically read `vercel.json` and `api/index.ts` to deploy the Express application as a serverless function that routes all requests (`/(.*)`) seamlessly.

---

### Option 2: Deploy via Vercel CLI

```bash
# 1. Install Vercel CLI (if not already installed)
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy to preview
vercel

# 4. Deploy to production
vercel --prod
```

---

## 🛠️ Included Vercel Configuration Files

- **`vercel.json`**:
  ```json
  {
    "version": 2,
    "rewrites": [
      {
        "source": "/(.*)",
        "destination": "/api"
      }
    ]
  }
  ```
- **`api/index.ts`**:
  Serverless function entry point exporting the initialized Express application.
- **`.vercelignore`**:
  Excludes test files, local logs, and development artifacts from your serverless bundle.
- **Cold-Start Guard**:
  The Express instance includes an idempotent `initStore()` middleware ensuring seeded storage is always ready before handling incoming serverless requests.

---

## 🧪 Pre-Deployment Verification

Before deploying, you can run the full automated verification test suite:

```bash
npm test
```

All 15 end-to-end tests (including wallet conservation invariants, 4-tier quality validation, E1–E12 benchmark, and report generation) must pass with `15/15 PASS`.
