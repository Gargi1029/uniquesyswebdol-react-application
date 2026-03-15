# Supabase Order Testing - Quick Start

This project now includes **optional** Supabase integration for testing order creation and management.

## Quick Setup (5 minutes)

### 1. Install Dependencies
Already installed! ✓ The `@supabase/supabase-js` package has been added.

### 2. Set Up Supabase

1. **Create Supabase account** at [supabase.com](https://supabase.com)
2. **Create new project** (takes 2-3 minutes)
3. **Get credentials** from Settings → API:
   - Project URL
   - Anon/Public Key

### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env.local

# Add your Supabase credentials to .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Create Database Table

Go to Supabase SQL Editor and run:

```sql
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_company TEXT NOT NULL,
  customer_address TEXT,
  part_number TEXT NOT NULL,
  description TEXT NOT NULL,
  quantity TEXT NOT NULL,
  message TEXT,
  cart_items JSONB,
  status TEXT NOT NULL DEFAULT 'pending',
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_orders_order_id ON orders(order_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations" ON orders
  FOR ALL USING (true) WITH CHECK (true);
```

### 5. Start Dev Server

```bash
npm run dev
```

## Testing the Integration

### Option 1: Use the Test Script

```bash
./scripts/test-supabase.sh
```

This runs all tests automatically and shows the results.

### Option 2: Manual Testing

```bash
# Check if Supabase is configured
curl http://localhost:3000/api/orders/test-supabase?action=check

# Create a test order
curl -X POST http://localhost:3000/api/orders/test-supabase \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "company": "Test Corp",
    "partNumber": "AMP-001",
    "description": "RF Power Amplifier",
    "quantity": "2"
  }'

# List all orders
curl http://localhost:3000/api/orders/test-supabase?action=list
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/orders/test-supabase?action=check` | Check configuration |
| `POST` | `/api/orders/test-supabase` | Create test order |
| `GET` | `/api/orders/test-supabase?orderId=XXX` | Get specific order |
| `GET` | `/api/orders/test-supabase?action=list` | List all orders |
| `PUT` | `/api/orders/test-supabase` | Update order status |

## Files Created

```
lib/
  └── supabase.ts              # Supabase client & utilities
app/api/orders/
  └── test-supabase/
      └── route.ts             # Test API endpoint
scripts/
  └── test-supabase.sh         # Automated testing script
docs/
  └── SUPABASE_SETUP.md        # Complete documentation
.env.example                   # Updated with Supabase config
```

## Key Features

✅ **Optional Integration** - Works alongside existing order system  
✅ **No Breaking Changes** - Current order flow unchanged  
✅ **Test Endpoints** - Separate API for testing  
✅ **Full CRUD** - Create, Read, Update operations  
✅ **Status Tracking** - Track order lifecycle  
✅ **Easy Setup** - 5-minute configuration  

## Important Notes

- This is **OPTIONAL** - your existing order system still works
- Supabase integration is for **TESTING** purposes
- The main order submission (`/api/orders/submit`) uses local storage
- Both systems can run simultaneously

## Next Steps

1. ✅ Set up Supabase account
2. ✅ Configure environment variables
3. ✅ Create database table
4. ✅ Run test script
5. ⚡ (Optional) Integrate with main order flow
6. ⚡ (Optional) Build admin dashboard

## Documentation

Full documentation: [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)

## Troubleshooting

**"Supabase is not configured"**
- Check `.env.local` has correct values
- Restart dev server after adding env vars
- Verify variable names include `NEXT_PUBLIC_` prefix

**Table not found**
- Run the SQL schema in Supabase SQL Editor
- Check table was created in correct schema

**Connection errors**
- Verify URL and key are correct
- Check Supabase project is active

## Support

For detailed setup instructions and troubleshooting, see [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).
