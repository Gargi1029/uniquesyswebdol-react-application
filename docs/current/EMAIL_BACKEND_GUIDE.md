# Email Configuration Backend - Complete Guide

## 🎯 Overview

This backend allows admins to dynamically update email settings without editing environment variables or restarting the server.

## 📁 Files Created

### Backend API
- **[app/api/admin/email-config/route.ts](app/api/admin/email-config/route.ts)** - Complete email configuration API
  - `GET` - Retrieve current email configuration
  - `POST` - Update email configuration
  - `PUT` - Send test email

### Admin Interface
- **[app/admin/email-settings/page.tsx](app/admin/email-settings/page.tsx)** - Full email configuration UI
  - SMTP settings management
  - Recipient email configuration
  - Sender information
  - Test email functionality

### Configuration Storage
- **[data/email-config.json](data/email-config.json)** - Persistent email configuration storage

### Integration
- **[app/api/orders/submit/route.ts](app/api/orders/submit/route.ts)** - Updated to use dynamic email config

## 🚀 Features

### 1. **SMTP Configuration**
- ✅ Configure host, port, and security settings
- ✅ Update username and password
- ✅ Toggle SSL/TLS encryption
- ✅ Secure password storage

### 2. **Recipient Management**
- ✅ **Admin Email** - Receives all admin notifications
- ✅ **Orders Email** - Receives new order notifications
- ✅ **Sales Email** - For sales inquiries
- ✅ **Support Email** - For support requests

### 3. **Sender Configuration**
- ✅ **From Name** - Display name in emails
- ✅ **From Email** - Email address in "From" field
- ✅ **Reply-To** - Where replies are directed

### 4. **Email Templates**
- ✅ Enable/disable order confirmation emails
- ✅ Enable/disable admin notifications
- ✅ Enable/disable status update emails

### 5. **Testing**
- ✅ Send test emails to verify configuration
- ✅ Real-time validation
- ✅ Detailed error messages

## 🔧 API Endpoints

### GET /api/admin/email-config
Retrieve current email configuration.

**Response:**
```json
{
  "success": true,
  "config": {
    "smtp": {
      "host": "smtp.gmail.com",
      "port": 587,
      "secure": false,
      "user": "uniquesys.web@gmail.com",
      "password": "********"
    },
    "recipients": {
      "admin": "admin@uniquesys.com",
      "sales": "sales@uniquesys.com",
      "support": "support@uniquesys.com",
      "orders": "orders@uniquesys.com"
    },
    "sender": {
      "fromName": "Unique Broadband Systems",
      "fromEmail": "noreply@uniquesys.com",
      "replyTo": "sales@uniquesys.com"
    },
    "templates": {
      "orderConfirmation": true,
      "adminNotification": true,
      "statusUpdate": true
    }
  },
  "isDefault": false
}
```

### POST /api/admin/email-config
Update email configuration.

**Request:**
```json
{
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 587,
    "secure": false,
    "user": "your-email@gmail.com",
    "password": "your-app-password"
  },
  "recipients": {
    "admin": "admin@company.com",
    "orders": "orders@company.com"
  },
  "sender": {
    "fromName": "Your Company",
    "fromEmail": "noreply@company.com",
    "replyTo": "sales@company.com"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email configuration updated successfully",
  "config": { /* updated config */ }
}
```

### PUT /api/admin/email-config
Send test email to verify configuration.

**Request:**
```json
{
  "testEmail": "test@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test email sent successfully to test@example.com"
}
```

## 💻 Using the Interface

### Access Email Settings
Visit: **[http://localhost:3001/admin/email-settings](http://localhost:3001/admin/email-settings)**

Or from admin home: **Admin → Email Settings**

### Configuration Tabs

#### 1. **SMTP Tab**
Configure your email server:
- **SMTP Host**: Your email provider's server (e.g., `smtp.gmail.com`)
- **SMTP Port**: Usually `587` (TLS) or `465` (SSL)
- **Username**: Your email address
- **Password**: App password or account password
- **SSL/TLS**: Enable for secure connections

**Gmail Setup:**
1. Go to Google Account → Security
2. Enable 2-Step Verification
3. Generate an App Password
4. Use the app password (not your regular password)

#### 2. **Recipients Tab**
Configure who receives emails:
- **Admin Email** (required): Receives all notifications
- **Orders Email** (required): Receives order notifications
- **Sales Email**: For sales inquiries
- **Support Email**: For support requests

**Email Templates:**
- Toggle order confirmations on/off
- Toggle admin notifications on/off
- Toggle status update emails on/off

#### 3. **Sender Tab**
Configure how emails appear:
- **From Name**: "Unique Broadband Systems"
- **From Email**: noreply@uniquesys.com
- **Reply-To**: sales@uniquesys.com

**Example:**
Emails will appear as: "Unique Broadband Systems <noreply@uniquesys.com>"

#### 4. **Test Tab**
Verify your configuration:
1. Enter a test email address
2. Click "Send Test"
3. Check your inbox for the test email

## 🔒 Security Features

### Password Protection
- Passwords are **never returned** in GET requests
- Stored passwords are marked as `********`
- Only updated when explicitly changed

### Validation
- ✅ Email format validation
- ✅ Port number validation (1-65535)
- ✅ Required field validation
- ✅ SMTP settings validation

### Error Handling
- Detailed error messages
- Graceful fallbacks to environment variables
- Non-blocking failures (orders still process)

## 📊 How It Works

### Order Flow with Email Config

```
1. Customer submits order
   ↓
2. System checks for email-config.json
   ├─ Found: Use custom configuration
   └─ Not found: Use .env variables
   ↓
3. Create email transporter with settings
   ↓
4. Send emails based on template settings
   ├─ Customer confirmation (if enabled)
   └─ Admin notification (if enabled)
   ↓
5. Order saved and emails sent
```

### Configuration Priority

```
1. data/email-config.json (Highest priority)
   ↓ (if not found)
2. Environment variables (.env.local)
   ↓ (if not found)
3. Default hardcoded values
```

## 🛠️ Setup Instructions

### 1. Initial Setup
The system is already configured with defaults. To customize:

1. Visit [http://localhost:3001/admin/email-settings](http://localhost:3001/admin/email-settings)
2. Enter your SMTP credentials
3. Configure recipient emails
4. Click "Save Configuration"

### 2. Gmail Setup (Recommended)
```
1. Enable 2-Step Verification:
   https://myaccount.google.com/security

2. Generate App Password:
   https://myaccount.google.com/apppasswords

3. In admin panel:
   - SMTP Host: smtp.gmail.com
   - SMTP Port: 587
   - Username: your-email@gmail.com
   - Password: [16-character app password]
   - SSL/TLS: Off
```

### 3. Other Email Providers

**Microsoft/Outlook:**
```
Host: smtp-mail.outlook.com
Port: 587
Secure: false
```

**Yahoo:**
```
Host: smtp.mail.yahoo.com
Port: 587
Secure: false
```

**Custom SMTP:**
```
Check your email provider's documentation
for SMTP settings
```

## 🧪 Testing

### Test Email Configuration
1. Save your configuration
2. Go to "Test" tab
3. Enter your email address
4. Click "Send Test"
5. Check your inbox

### Test Order Emails
1. Submit a test order on your website
2. Check customer email for confirmation
3. Check admin email for notification

## 🔧 Troubleshooting

### "Failed to send email"
- **Check SMTP credentials** - Verify username/password
- **Check port** - Try 587 or 465
- **Check SSL/TLS** - Toggle on/off
- **Check firewall** - Ensure SMTP ports aren't blocked
- **Gmail users** - Use app password, not regular password

### "Configuration not saving"
- Check file permissions on `data/` directory
- Ensure `data/email-config.json` is writable
- Check browser console for errors

### Emails not being sent
1. Check "Templates" tab - ensure emails are enabled
2. Send a test email to verify SMTP works
3. Check server logs for error messages
4. Verify recipient email addresses are correct

## 📝 Configuration File Structure

The `data/email-config.json` file stores all settings:

```json
{
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 587,
    "secure": false,
    "user": "email@example.com",
    "password": "encrypted-or-app-password"
  },
  "recipients": {
    "admin": "admin@company.com",
    "sales": "sales@company.com",
    "support": "support@company.com",
    "orders": "orders@company.com"
  },
  "sender": {
    "fromName": "Company Name",
    "fromEmail": "noreply@company.com",
    "replyTo": "contact@company.com"
  },
  "templates": {
    "orderConfirmation": true,
    "adminNotification": true,
    "statusUpdate": true
  }
}
```

## 🎨 Admin Interface

### 4 Main Sections
```
┌─────────────────────────────────┐
│ Email Configuration Dashboard   │
├─────────────────────────────────┤
│ ┌─────┬──────────┬────────┬────┐│
│ │SMTP │Recipients│ Sender │Test││
│ └─────┴──────────┴────────┴────┘│
├─────────────────────────────────┤
│  [Configuration Fields]          │
│  [Save Configuration Button]     │
└─────────────────────────────────┘
```

### Features
- ✅ **Tabbed interface** for organized settings
- ✅ **Real-time validation** with error messages
- ✅ **Success/error alerts** for user feedback
- ✅ **Password masking** for security
- ✅ **Helpful tooltips** and descriptions
- ✅ **Test functionality** to verify settings

## 🚀 Quick Start

1. **Access admin panel**: [http://localhost:3001/admin](http://localhost:3001/admin)
2. **Click "Email Settings"**
3. **Configure SMTP** (use Gmail app password)
4. **Set recipient emails**
5. **Save configuration**
6. **Send test email** to verify

---

**Your email system is now fully manageable through the admin interface!** No more editing `.env` files or restarting the server. 🎉
