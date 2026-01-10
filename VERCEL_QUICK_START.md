# Vercel Quick Start Guide

## Fastest Way to Deploy

### Option 1: Deploy via Vercel Dashboard (Easiest)

1. **Go to [vercel.com](https://vercel.com)** and sign in/sign up

2. **Click "Add New..." → "Project"**

3. **Import your Git repository** (GitHub/GitLab/Bitbucket)

4. **Configure Project Settings:**
   - Framework Preset: **Vite**
   - Root Directory: **frontend** (click "Edit" next to it and set to `frontend`)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `dist` (auto-detected)
   - Install Command: `npm install` (auto-detected)

5. **Add Environment Variables:**
   Click "Environment Variables" and add:
   ```
   VITE_SUPABASE_URL = your_supabase_project_url
   VITE_SUPABASE_ANON_KEY = your_supabase_anon_key
   VITE_GEMINI_API_KEY = your_gemini_api_key (optional, for chatbot feature)
   ```
   Select all environments (Production, Preview, Development)

6. **Click "Deploy"**

7. **Wait for deployment** (~2-3 minutes)

8. **Visit your live URL!** 🎉

### Option 2: Deploy via CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (from project root)
vercel

# Add environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# Deploy to production
vercel --prod
```

## Important Notes

- **Root Directory**: Make sure to set `frontend` as the root directory in Vercel settings
- **Environment Variables**: Must be prefixed with `VITE_` to be accessible in the browser
  - **Required**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
  - **Optional**: `VITE_GEMINI_API_KEY` (only needed if using chatbot feature)
- **Build**: Uses `npm ci` for faster, reliable installs in production
- **SPA Routing**: All routes redirect to `index.html` for client-side routing

## What's Configured

✅ Vite build optimizations (code splitting, minification)  
✅ SPA routing with proper rewrites  
✅ Static asset caching headers  
✅ Error boundary for production errors  
✅ Console logs removed in production  
✅ 404 page handler  
✅ SEO meta tags  

## Testing After Deployment

1. ✅ Homepage loads
2. ✅ User registration works
3. ✅ User login works
4. ✅ Find blood search works
5. ✅ Dashboard loads for authenticated users

## Need Help?

See `DEPLOYMENT.md` for detailed troubleshooting and advanced configuration.
