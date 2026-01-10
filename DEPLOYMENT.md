# Vercel Deployment Guide

This guide will help you deploy the Blood Nest application to Vercel.

## Prerequisites

- A Vercel account (free tier works)
- A Supabase project with migrations applied
- Node.js 18+ installed locally (for testing builds)

## Step 1: Prepare Your Supabase Project

1. Ensure all migrations are applied in your Supabase SQL Editor
2. Get your Supabase credentials:
   - Go to Project Settings > API
   - Copy your **Project URL** and **anon/public key**

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel CLI (Recommended)

1. Install Vercel CLI globally:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Navigate to your project root:
   ```bash
   cd "c:\blood donor"
   ```

4. Deploy:
   ```bash
   vercel
   ```
   
   Follow the prompts:
   - Link to existing project? No (first time) or Yes (subsequent)
   - Project name: blood-donor (or your preferred name)
   - Directory: `./frontend`
   - Override settings? No

5. Set Environment Variables:
   ```bash
   vercel env add VITE_SUPABASE_URL
   vercel env add VITE_SUPABASE_ANON_KEY
   ```
   
   Enter the values when prompted.

6. Deploy to production:
   ```bash
   vercel --prod
   ```

### Option B: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in

2. Click "Add New..." → "Project"

3. Import your Git repository:
   - Connect your GitHub/GitLab/Bitbucket account if needed
   - Select the repository

4. Configure Project Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. Add Environment Variables:
   - Click "Environment Variables"
   - Add:
     - `VITE_SUPABASE_URL` = your Supabase project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   - Select all environments (Production, Preview, Development)

6. Click "Deploy"

## Step 3: Verify Deployment

After deployment:

1. Visit your deployment URL (provided by Vercel)
2. Test the following:
   - Homepage loads correctly
   - User registration works
   - User login works
   - Blood donor search works
   - Dashboard loads for authenticated users

## Step 4: Configure Custom Domain (Optional)

1. Go to your project settings in Vercel
2. Navigate to "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

## Environment Variables

Make sure these are set in Vercel:

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `VITE_GEMINI_API_KEY` | Google Gemini API key (for chatbot feature) | `AIzaSyB...` (get from [Google AI Studio](https://aistudio.google.com/app/apikey)) |

## Troubleshooting

### Build Fails

- **Error: Module not found**: Run `npm install` in the `frontend` directory
- **Error: Environment variables missing**: Ensure all env vars are set in Vercel dashboard
- **Error: Build command failed**: Check that `package.json` has the correct build script

### Runtime Errors

- **Supabase not configured**: Check environment variables are set correctly
- **Database errors**: Verify migrations are applied in Supabase
- **Auth not working**: Check Supabase auth settings and RLS policies

### CORS Issues

If you encounter CORS issues:
1. Go to Supabase Dashboard → Settings → API
2. Add your Vercel domain to "Additional Allowed Origins"

## Continuous Deployment

Once connected to Git:
- Every push to `main` branch triggers production deployment
- Pull requests get preview deployments automatically
- Environment variables are inherited from production for previews

## Performance Optimization

The application is optimized for production:
- Code splitting for React and Supabase vendors
- Minification and tree-shaking enabled
- Console logs removed in production builds
- Static assets cached with proper headers
- SPA routing configured correctly

## Monitoring

Monitor your deployment:
- Vercel Analytics (enable in dashboard)
- Error tracking via Vercel logs
- Performance metrics in Vercel dashboard

## Rollback

To rollback to a previous deployment:
1. Go to Vercel Dashboard → Deployments
2. Find the deployment you want to restore
3. Click "..." → "Promote to Production"

## Support

For issues specific to:
- **Vercel**: Check [Vercel Documentation](https://vercel.com/docs)
- **Supabase**: Check [Supabase Documentation](https://supabase.com/docs)
- **This Project**: See README.md and SUPABASE_SETUP.md
