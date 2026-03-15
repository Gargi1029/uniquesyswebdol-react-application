#!/usr/bin/env node

/**
 * CARBON ADMIN SETUP UTILITY
 * ==========================
 * Quick setup script for IBM Carbon Admin Panel
 * 
 * Usage: node scripts/setup-carbon-admin.js
 */

const crypto = require('crypto');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n' + '='.repeat(60));
console.log('🎨 IBM CARBON ADMIN PANEL - SECURITY SETUP');
console.log('='.repeat(60) + '\n');

async function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log('This script will help you generate secure credentials.\n');

  // Generate JWT Secret
  console.log('1️⃣  GENERATING JWT SECRET...\n');
  const jwtSecret = crypto.randomBytes(64).toString('hex');
  console.log('✅ JWT Secret generated successfully!\n');

  // Password setup
  console.log('2️⃣  ADMIN PASSWORD SETUP\n');
  console.log('Password requirements:');
  console.log('  • Minimum 12 characters');
  console.log('  • At least one uppercase letter');
  console.log('  • At least one lowercase letter');
  console.log('  • At least one number');
  console.log('  • At least one special character (!@#$%^&*...)\n');

  let passwordValid = false;
  let password = '';

  while (!passwordValid) {
    password = await question('Enter your admin password: ');

    // Validate password
    const errors = [];
    if (password.length < 12) {
      errors.push('  ❌ Must be at least 12 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('  ❌ Must contain uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('  ❌ Must contain lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('  ❌ Must contain number');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('  ❌ Must contain special character');
    }

    if (errors.length > 0) {
      console.log('\n❌ Password does not meet requirements:\n');
      errors.forEach(err => console.log(err));
      console.log('');
    } else {
      passwordValid = true;
    }
  }

  // Generate password hash
  console.log('\n3️⃣  HASHING PASSWORD...\n');
  
  // Dynamic import for ES modules
  const bcrypt = await import('bcryptjs');
  const passwordHash = await bcrypt.hash(password, 10);
  
  console.log('✅ Password hashed successfully!\n');

  // Display results
  console.log('='.repeat(60));
  console.log('📋 ENVIRONMENT CONFIGURATION');
  console.log('='.repeat(60) + '\n');

  console.log('Add these lines to your .env.local file:\n');
  console.log('-'.repeat(60));
  console.log('# JWT Secret (Required)');
  console.log(`JWT_SECRET=${jwtSecret}\n`);
  console.log('# Admin Password Hash (Required)');
  console.log(`ADMIN_PASSWORD_HASH=${passwordHash}\n`);
  console.log('# Site Configuration');
  console.log('NODE_ENV=production');
  console.log('NEXT_PUBLIC_SITE_URL=https://yourdomain.com');
  console.log('-'.repeat(60) + '\n');

  // Save to file option
  const saveToFile = await question('Save to .env.local? (y/n): ');
  
  if (saveToFile.toLowerCase() === 'y') {
    const fs = require('fs');
    const path = require('path');
    
    const envContent = `
# =====================================================
# IBM CARBON ADMIN PANEL - SECURITY CONFIGURATION
# =====================================================
# Generated: ${new Date().toISOString()}
# DO NOT COMMIT THIS FILE TO VERSION CONTROL
# =====================================================

# JWT Secret (Required)
JWT_SECRET=${jwtSecret}

# Admin Password Hash (Required)
ADMIN_PASSWORD_HASH=${passwordHash}

# Site Configuration
NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
`;

    const envPath = path.join(process.cwd(), '.env.local');
    fs.writeFileSync(envPath, envContent.trim());
    
    console.log('\n✅ Configuration saved to .env.local\n');
  }

  // Display next steps
  console.log('='.repeat(60));
  console.log('🚀 NEXT STEPS');
  console.log('='.repeat(60) + '\n');
  console.log('1. Verify .env.local has been created');
  console.log('2. Update NEXT_PUBLIC_SITE_URL with your domain');
  console.log('3. Restart your development server');
  console.log('4. Visit /admin/login and use your password');
  console.log('5. Test rate limiting (5 wrong attempts)');
  console.log('6. Read CARBON_ADMIN_GUIDE.md for full documentation\n');

  console.log('⚠️  SECURITY REMINDERS:');
  console.log('   • Never commit .env.local to git');
  console.log('   • Change password in production');
  console.log('   • Use HTTPS in production');
  console.log('   • Enable firewall rules\n');

  console.log('✅ Setup complete! Happy coding! 🎉\n');

  rl.close();
}

main().catch(error => {
  console.error('\n❌ Error:', error.message);
  rl.close();
  process.exit(1);
});
