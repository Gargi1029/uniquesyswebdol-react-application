# Deployment Guide - Unique Broadband Systems

## Pre-Deployment Checklist

### ✅ 1. Environment Variables
Create these environment variables in your hosting platform:

```env
# Required for Admin Panel
JWT_SECRET=your-64-character-secret-key-here
ADMIN_PASSWORD_HASH=$2b$10$your-hashed-password-here

# Optional - Email (if using)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=

# Optional - Supabase (if using)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Optional - ReCAPTCHA (if using)
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=
RECAPTCHA_SECRET_KEY=

# Optional - Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=

# Optional - Suppress baseline-browser-mapping warning
BROWSERSLIST_IGNORE_OLD_DATA=true
```

**CI note:** set `BROWSERSLIST_IGNORE_OLD_DATA=true` in your CI/CD environment (not just `.env.local`) to suppress Baseline data warnings during builds.

### ✅ 2. Generate Production Password
```bash
node -e "console.log(require('bcryptjs').hashSync('YOUR_SECURE_PASSWORD', 10))"
```

### ✅ 3. Generate JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Deployment Platforms

### 🚀 **Recommended: Vercel (Easiest)**

#### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

#### Step 2: Login to Vercel
```bash
vercel login
```

#### Step 3: Deploy
```bash
# Test deployment
vercel

# Production deployment
vercel --prod
```

#### Step 4: Add Environment Variables
Go to your Vercel dashboard → Project → Settings → Environment Variables

Add all the required environment variables from the checklist above.

#### Step 5: Redeploy
```bash
vercel --prod
```

---

### 🐳 **Docker Deployment**

#### Create Dockerfile
```dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

#### Build and Run
```bash
docker build -t ubs-website .
docker run -p 3000:3000 --env-file .env.local ubs-website
```

---

### 🌐 **Netlify Deployment**

#### Step 1: Install Netlify CLI
```bash
npm install -g netlify-cli
```

#### Step 2: Build
```bash
npm run build
```

#### Step 3: Deploy
```bash
netlify deploy --prod
```

Add environment variables in Netlify dashboard.

---

### ☁️ **AWS/DigitalOcean/VPS Deployment**

#### Step 1: Build Production
```bash
npm run build
npm run start
```

#### Step 2: Use PM2 for Process Management
```bash
npm install -g pm2
pm2 start npm --name "ubs-website" -- start
pm2 save
pm2 startup
```

#### Step 3: Setup Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Post-Deployment Steps

### 1. Test Admin Panel
- Visit `https://yourdomain.com/admin/login`
- Login with your production password
- Test all admin sections

### 2. Test Website Features
- [ ] Home page loads correctly
- [ ] Products page displays all products
- [ ] Contact form works
- [ ] Downloads section accessible
- [ ] Services page loads
- [ ] About page loads

### 3. Security Verification
- [ ] Admin panel requires authentication
- [ ] Rate limiting works (try 6 failed logins)
- [ ] HTTPS is enforced
- [ ] Security headers are present (check with securityheaders.com)

### 4. Performance Testing
- [ ] Test with Google PageSpeed Insights
- [ ] Check mobile responsiveness
- [ ] Verify images load properly

### 5. SEO Verification
- [ ] Sitemap accessible at `/sitemap.xml`
- [ ] Robots.txt accessible at `/robots.txt`
- [ ] Meta tags present on all pages
- [ ] Structured data working

---

## Quick Build Test

Before deploying, test the production build locally:

```bash
# Build
npm run build

# Start production server
npm start

# Test at http://localhost:3000
```

---

## Admin URLs After Deployment

Once deployed, your admin panel will be at:
- **Login:** `https://yourdomain.com/admin/login`
- **Dashboard:** `https://yourdomain.com/admin`
- **Products:** `https://yourdomain.com/admin/products`
- **Orders:** `https://yourdomain.com/admin/orders`
- **Settings:** `https://yourdomain.com/admin/settings`

---

## Troubleshooting

### Build Fails
- Check all environment variables are set
- Run `npm install` to ensure dependencies are updated
- Check for TypeScript errors (currently ignored in config)

### Admin Login Not Working
- Verify `JWT_SECRET` and `ADMIN_PASSWORD_HASH` are set
- Check browser console for errors
- Verify cookies are enabled

### Images Not Loading
- Check `public/` folder is included in deployment
- Verify image paths are correct
- Check hosting platform supports static files

---

## Security Reminders

⚠️ **IMPORTANT:**
1. **NEVER** commit `.env.local` to git
2. Change default password immediately
3. Use strong JWT secret (64+ characters)
4. Enable HTTPS in production
5. Regularly update dependencies

---

## Need Help?

Check the documentation in `/docs/` folder:
- ADMIN_QUICK_START.md
- SUPABASE_SETUP.md (if using database)
- SEO_IMPLEMENTATION_GUIDE.md

Current Admin Password (DEV ONLY): `admin123`
**Change this immediately for production!**
