# Supabase Integration Guide for Order Testing

## Overview

This project includes **optional** Supabase integration for testing and managing orders. The Supabase integration is completely optional and the order system works without it using the local file-based database.

## Features

- ✅ Optional database integration (works alongside existing order system)
- ✅ Order creation and storage
- ✅ Order status tracking
- ✅ Order retrieval and listing
- ✅ Full CRUD operations
- ✅ Testing API endpoints

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and create a free account
2. Create a new project
3. Wait for the project to be provisioned (2-3 minutes)
4. Go to **Settings** → **API** to get your credentials

### 2. Create the Orders Table

Run this SQL in the Supabase SQL Editor (**SQL Editor** → **New Query**):

```sql
-- Create orders table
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

-- Create index on order_id for faster lookups
CREATE INDEX idx_orders_order_id ON orders(order_id);

-- Create index on status for filtering
CREATE INDEX idx_orders_status ON orders(status);

-- Create index on customer_email for customer lookups
CREATE INDEX idx_orders_customer_email ON orders(customer_email);

-- Create index on created_at for sorting
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations for authenticated users
-- (You can customize this based on your security requirements)
CREATE POLICY "Allow all operations for service role" ON orders
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your Supabase credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Verify Configuration

Test your Supabase connection:

```bash
curl http://localhost:3000/api/orders/test-supabase?action=check
```

Expected response:
```json
{
  "success": true,
  "configured": true,
  "message": "Supabase is properly configured",
  "url": "Set",
  "key": "Set"
}
```

## API Endpoints

### 1. Check Configuration

**GET** `/api/orders/test-supabase?action=check`

Verify Supabase is properly configured.

```bash
curl http://localhost:3000/api/orders/test-supabase?action=check
```

### 2. Create Test Order

**POST** `/api/orders/test-supabase`

Create a test order in Supabase.

```bash
curl -X POST http://localhost:3000/api/orders/test-supabase \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "company": "Test Corp",
    "partNumber": "AMP-001",
    "description": "RF Power Amplifier",
    "quantity": "2",
    "message": "Need ASAP"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Test order created successfully in Supabase",
  "orderId": "ORD-1234567890-ABC123",
  "data": [...],
  "timestamp": "2026-01-28T10:00:00.000Z"
}
```

### 3. Get Order by ID

**GET** `/api/orders/test-supabase?orderId=ORD-1234567890-ABC123`

Retrieve a specific order.

```bash
curl "http://localhost:3000/api/orders/test-supabase?orderId=ORD-1234567890-ABC123"
```

### 4. List All Orders

**GET** `/api/orders/test-supabase?action=list`

List all orders with optional filtering.

```bash
# List all orders
curl "http://localhost:3000/api/orders/test-supabase?action=list"

# List with pagination
curl "http://localhost:3000/api/orders/test-supabase?action=list&limit=5&offset=0"

# Filter by status
curl "http://localhost:3000/api/orders/test-supabase?action=list&status=pending"
```

### 5. Update Order Status

**PUT** `/api/orders/test-supabase`

Update the status of an order.

```bash
curl -X PUT http://localhost:3000/api/orders/test-supabase \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORD-1234567890-ABC123",
    "status": "shipped",
    "trackingNumber": "TRACK123456",
    "message": "Order has been shipped"
  }'
```

## Order Status Values

- `pending` - Order received, awaiting processing
- `processing` - Order is being prepared
- `ready` - Order is ready for pickup/shipment
- `shipped` - Order has been shipped
- `delivered` - Order has been delivered
- `cancelled` - Order has been cancelled

## Database Schema

### Orders Table Structure

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `order_id` | TEXT | Unique order identifier |
| `customer_name` | TEXT | Customer's full name |
| `customer_email` | TEXT | Customer's email address |
| `customer_phone` | TEXT | Customer's phone number |
| `customer_company` | TEXT | Customer's company name |
| `customer_address` | TEXT | Customer's shipping address (optional) |
| `part_number` | TEXT | Main part number ordered |
| `description` | TEXT | Product description |
| `quantity` | TEXT | Quantity ordered |
| `message` | TEXT | Customer notes (optional) |
| `cart_items` | JSONB | Additional cart items (optional) |
| `status` | TEXT | Order status |
| `metadata` | JSONB | Additional metadata (tracking, etc.) |
| `created_at` | TIMESTAMP | Order creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

## Testing Examples

### Complete Testing Flow

```bash
# 1. Check configuration
curl http://localhost:3000/api/orders/test-supabase?action=check

# 2. Create a test order
curl -X POST http://localhost:3000/api/orders/test-supabase \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "555-0000",
    "company": "Test Company",
    "partNumber": "TEST-001",
    "description": "Test Product",
    "quantity": "1"
  }'

# 3. List all orders
curl "http://localhost:3000/api/orders/test-supabase?action=list"

# 4. Get specific order (use orderId from step 2)
curl "http://localhost:3000/api/orders/test-supabase?orderId=ORD-XXXXX"

# 5. Update order status
curl -X PUT http://localhost:3000/api/orders/test-supabase \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORD-XXXXX",
    "status": "processing"
  }'
```

## Integration with Existing Order System

The Supabase integration is **optional** and works alongside the existing local file-based order system:

- **Current order submission** (`/api/orders/submit`) continues to work with local storage
- **Supabase testing endpoint** (`/api/orders/test-supabase`) provides optional database integration
- Both systems can run simultaneously for testing purposes

### Optional: Integrate Supabase with Main Order Flow

If you want to automatically save orders to Supabase when submitted through the main order form, modify `/app/api/orders/submit/route.ts`:

```typescript
import { isSupabaseConfigured, insertOrder } from "@/lib/supabase"

// In your POST handler, after creating the order:
if (isSupabaseConfigured()) {
  try {
    await insertOrder({
      order_id: orderId,
      customer_name: orderData.name,
      customer_email: orderData.email,
      customer_phone: orderData.phone,
      customer_company: orderData.company,
      customer_address: orderData.address,
      part_number: orderData.partNumber,
      description: orderData.description,
      quantity: orderData.quantity,
      message: orderData.message,
      cart_items: orderData.cartItems,
      status: 'pending'
    })
  } catch (error) {
    console.error('Supabase sync failed:', error)
    // Continue anyway - don't fail the order
  }
}
```

## Security Considerations

1. **Row Level Security (RLS)**: The provided SQL enables RLS. Customize policies based on your needs.
2. **Environment Variables**: Never commit `.env.local` to version control
3. **API Keys**: Use the anon key for client-side, service role key for server-side admin operations
4. **Validation**: All inputs are validated before database insertion

## Troubleshooting

### "Supabase is not configured" Error

- Verify environment variables are set in `.env.local`
- Restart your development server after adding environment variables
- Check that variable names are correct (including `NEXT_PUBLIC_` prefix)

### Connection Errors

- Verify Supabase URL is correct
- Verify anon key is correct
- Check that your Supabase project is active
- Ensure you're using the correct region URL

### Table Not Found

- Run the SQL schema creation script in Supabase SQL Editor
- Verify the table was created successfully
- Check table permissions and RLS policies

## Next Steps

1. ✅ Test the API endpoints with curl or Postman
2. ✅ Create sample orders and verify they appear in Supabase dashboard
3. ✅ Test order status updates
4. ⚡ (Optional) Integrate with main order submission flow
5. ⚡ (Optional) Build admin dashboard to view Supabase orders
6. ⚡ (Optional) Add real-time subscriptions for order updates

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)

---

**Note**: This integration is completely optional. The existing order system works independently and will continue to function without Supabase.
