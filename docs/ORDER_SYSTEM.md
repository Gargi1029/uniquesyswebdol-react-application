# Order Management System Documentation

## Overview

The order management system handles order submission, confirmation, storage, and email notifications. It includes unique ID generation, database persistence, and automated email updates.

## Components

### 1. Order Model (`lib/db.ts`)

```typescript
export interface Order {
  id: string                    // Unique order ID (auto-generated)
  name: string                  // Customer name
  email: string                 // Customer email
  phone: string                 // Customer phone
  company: string               // Company name
  quantity: string              // Order quantity
  message?: string              // Special requests
  partNumber: string            // Product part number
  description: string           // Product description
  cartItems?: Array<{...}>      // Additional items
  createdAt: string             // Creation timestamp
  updatedAt: string             // Last update timestamp
}
```

### 2. API Endpoints

#### POST `/api/orders/submit`
Submit a new order and send confirmation emails.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "company": "ABC Corp",
  "quantity": "10",
  "partNumber": "WG-001",
  "description": "Waveguide Component",
  "message": "Urgent delivery needed",
  "cartItems": [
    {
      "id": "item-1",
      "partNumber": "WG-002",
      "description": "Secondary Component",
      "quantity": 5,
      "config": {"size": "large"}
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "orderId": "ORD-p2qz9k-R4X5E2",
  "message": "Order submitted successfully",
  "timestamp": "2026-01-18T10:30:00.000Z"
}
```

#### GET `/api/orders/[id]`
Fetch order details by order ID.

**Response:**
```json
{
  "id": "ORD-p2qz9k-R4X5E2",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "company": "ABC Corp",
  "quantity": "10",
  "partNumber": "WG-001",
  "description": "Waveguide Component",
  "createdAt": "2026-01-18T10:30:00.000Z",
  "updatedAt": "2026-01-18T10:30:00.000Z",
  "cartItems": [...]
}
```

#### POST `/api/orders/update-email`
Send an order status update email to the customer.

**Request:**
```json
{
  "orderId": "ORD-p2qz9k-R4X5E2",
  "status": "shipped",
  "message": "Your order is on its way",
  "trackingNumber": "TRK123456789"
}
```

**Valid Status Values:**
- `processing`: Order is being processed
- `ready`: Order is ready for shipment
- `shipped`: Order has been shipped
- `delivered`: Order has been delivered
- `cancelled`: Order has been cancelled

**Response:**
```json
{
  "success": true,
  "message": "Order update email sent successfully for order ORD-p2qz9k-R4X5E2",
  "status": "shipped"
}
```

### 3. Database Functions (`lib/db.ts`)

#### `createOrder(order: Omit<Order, "id" | "createdAt" | "updatedAt">): Promise<Order>`
Create a new order with auto-generated ID and timestamps.

#### `getOrder(id: string): Promise<Order | null>`
Retrieve an order by ID.

#### `getOrders(): Promise<Order[]>`
Retrieve all orders.

#### `updateOrder(id: string, updates: Partial<Order>): Promise<Order | null>`
Update an existing order.

#### `generateOrderId(): string`
Generate a unique order ID (format: `ORD-{timestamp}-{random}`).

### 4. Order Utilities (`lib/order-utils.ts`)

Client-side utilities for order operations:

```typescript
// Submit a new order
const result = await submitOrder(orderData)

// Fetch order details
const order = await fetchOrder(orderId)

// Send status update email
await sendOrderUpdateEmail({
  orderId: "ORD-123",
  status: "shipped",
  trackingNumber: "TRK123"
})

// Generate confirmation URL
const url = generateConfirmationUrl(orderId, email, name)
```

### 5. Order Confirmation Page

**URL:** `/orders/confirmation?orderId={id}&email={email}&...`

The confirmation page displays:
- Order ID and date/time
- Customer information
- Product details
- Additional cart items (if any)
- Next steps timeline
- Contact information

The page can fetch order details from the API or use URL parameters as fallback.

## Email Templates

### Order Confirmation Email
Sent to customer and admin when order is submitted.

Contains:
- Order ID and date
- Product details table
- Customer information
- Next steps information

### Order Status Update Email
Sent when order status is updated.

Contains:
- Order ID
- New status with color coding
- Tracking number (if provided)
- Custom message (if provided)
- Contact information

## Environment Variables

Required for email functionality:

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@uniquesys.com
EMAIL_ADMIN=sales@uniquesys.com
```

## ID Generation

Order IDs are generated using:
- Base36 encoded timestamp for uniqueness
- 6-character random string for additional uniqueness
- Format: `ORD-{timestamp}-{random}`

Example: `ORD-P2QZ9K-R4X5E2`

## Data Persistence

Orders are stored in `data/orders.json` using the file-based database system.

File location: `/data/orders.json`

## Email Error Handling

- If email sending fails, the order is still created and returned
- Errors are logged to console for debugging
- Admin and customer notifications are separate attempts

## Usage Examples

### Creating an Order (Frontend)

```typescript
import { submitOrder } from "@/lib/order-utils"

const handleOrderSubmit = async (formData) => {
  try {
    const result = await submitOrder(formData)
    router.push(`/orders/confirmation?orderId=${result.orderId}&email=${formData.email}`)
  } catch (error) {
    console.error("Order submission failed:", error)
  }
}
```

### Sending Status Update (Admin)

```typescript
import { sendOrderUpdateEmail } from "@/lib/order-utils"

await sendOrderUpdateEmail({
  orderId: "ORD-123",
  status: "shipped",
  trackingNumber: "TRK123456789",
  message: "Your order has been packaged and is ready for shipment"
})
```

### Fetching Order Details

```typescript
import { fetchOrder } from "@/lib/order-utils"

const order = await fetchOrder("ORD-123")
console.log(`Order for ${order.name} containing ${order.quantity} units`)
```

## Best Practices

1. **Always validate** email addresses before submitting orders
2. **Store tracking numbers** when updating order status to "shipped"
3. **Use appropriate messages** for each status update
4. **Handle errors gracefully** in frontend and show user feedback
5. **Test email configuration** before deploying to production
6. **Monitor order creation** to ensure database writes succeed

## Troubleshooting

### Orders not saving to database
- Check if `/data` directory exists and has write permissions
- Verify database path in `lib/db.ts`

### Emails not sending
- Verify EMAIL_HOST, EMAIL_USER, and EMAIL_PASSWORD environment variables
- Check email service allows SMTP connections
- For Gmail, use "App Passwords" instead of regular password
- Check console for specific error messages

### Order not found on confirmation page
- Ensure order ID is passed correctly in URL
- Check `/api/orders/[id]` endpoint responds with order data
- Fallback to URL parameters if database query fails

## Future Enhancements

Potential improvements:
- Admin dashboard for order management
- Order history page for customers
- Email receipt PDF generation
- SMS notifications
- Order tracking dashboard
- Bulk order operations
- Order export functionality
