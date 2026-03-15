# Admin Login Credentials

## Current Password
**Username:** Not required (password-only authentication)  
**Password:** `admin123`

⚠️ **IMPORTANT:** Change this password in production!

## How to Change Admin Password

### Step 1: Generate a New Password Hash
```bash
node -e "console.log(require('bcryptjs').hashSync('YOUR_NEW_PASSWORD', 10))"
```

### Step 2: Update .env.local
Copy the generated hash and update the `ADMIN_PASSWORD_HASH` variable in `.env.local`:
```bash
ADMIN_PASSWORD_HASH=$2b$10$YOUR_NEW_HASH_HERE
```

### Step 3: Restart the Server
```bash
npm run dev
```

## Admin Panel Access
- **Login Page:** http://localhost:3001/admin/login
- **Dashboard:** http://localhost:3001/admin

## Security Features
✅ JWT-based authentication (24-hour sessions)  
✅ HTTP-only secure cookies  
✅ Rate limiting (5 attempts per 15 minutes)  
✅ bcrypt password hashing (10 rounds)  
✅ CSRF token protection  
✅ Security headers (HSTS, CSP, X-Frame-Options, etc.)  

## Environment Variables Required
- `JWT_SECRET` - Token signing secret (64+ characters)
- `ADMIN_PASSWORD_HASH` - bcrypt hashed password

See `.env.local` for configuration.
