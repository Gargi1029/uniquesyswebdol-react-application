#!/bin/bash

# Supabase Order Testing Script
# This script helps test the Supabase integration for orders

BASE_URL="http://localhost:3000"
API_ENDPOINT="${BASE_URL}/api/orders/test-supabase"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Supabase Order Testing Script${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Function to print section header
print_section() {
    echo -e "\n${YELLOW}>>> $1${NC}\n"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print error
print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Test 1: Check Configuration
print_section "Test 1: Checking Supabase Configuration"
response=$(curl -s "${API_ENDPOINT}?action=check")
echo "$response" | jq '.'

if echo "$response" | jq -e '.configured == true' > /dev/null 2>&1; then
    print_success "Supabase is configured"
else
    print_error "Supabase is not configured. Please check your environment variables."
    echo ""
    echo "Make sure you have set these variables in .env.local:"
    echo "  NEXT_PUBLIC_SUPABASE_URL"
    echo "  NEXT_PUBLIC_SUPABASE_ANON_KEY"
    exit 1
fi

# Test 2: Create a Test Order
print_section "Test 2: Creating Test Order"
order_response=$(curl -s -X POST "${API_ENDPOINT}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Customer",
    "email": "test@example.com",
    "phone": "555-1234",
    "company": "Test Corp",
    "partNumber": "AMP-TEST-001",
    "description": "RF Power Amplifier (Test)",
    "quantity": "2",
    "message": "This is a test order"
  }')

echo "$order_response" | jq '.'

if echo "$order_response" | jq -e '.success == true' > /dev/null 2>&1; then
    ORDER_ID=$(echo "$order_response" | jq -r '.orderId')
    print_success "Test order created: $ORDER_ID"
else
    print_error "Failed to create test order"
    exit 1
fi

# Test 3: Retrieve the Order
print_section "Test 3: Retrieving Order by ID"
get_response=$(curl -s "${API_ENDPOINT}?orderId=${ORDER_ID}")
echo "$get_response" | jq '.'

if echo "$get_response" | jq -e '.success == true' > /dev/null 2>&1; then
    print_success "Order retrieved successfully"
else
    print_error "Failed to retrieve order"
fi

# Test 4: List All Orders
print_section "Test 4: Listing All Orders"
list_response=$(curl -s "${API_ENDPOINT}?action=list&limit=5")
echo "$list_response" | jq '.'

if echo "$list_response" | jq -e '.success == true' > /dev/null 2>&1; then
    order_count=$(echo "$list_response" | jq '.count')
    print_success "Retrieved $order_count orders"
else
    print_error "Failed to list orders"
fi

# Test 5: Update Order Status
print_section "Test 5: Updating Order Status to 'processing'"
update_response=$(curl -s -X PUT "${API_ENDPOINT}" \
  -H "Content-Type: application/json" \
  -d "{
    \"orderId\": \"${ORDER_ID}\",
    \"status\": \"processing\",
    \"message\": \"Order is being processed\"
  }")

echo "$update_response" | jq '.'

if echo "$update_response" | jq -e '.success == true' > /dev/null 2>&1; then
    print_success "Order status updated to processing"
else
    print_error "Failed to update order status"
fi

# Test 6: Update Order Status to Shipped
print_section "Test 6: Updating Order Status to 'shipped'"
shipped_response=$(curl -s -X PUT "${API_ENDPOINT}" \
  -H "Content-Type: application/json" \
  -d "{
    \"orderId\": \"${ORDER_ID}\",
    \"status\": \"shipped\",
    \"trackingNumber\": \"TRACK123456789\",
    \"message\": \"Order has been shipped via FedEx\"
  }")

echo "$shipped_response" | jq '.'

if echo "$shipped_response" | jq -e '.success == true' > /dev/null 2>&1; then
    print_success "Order status updated to shipped with tracking number"
else
    print_error "Failed to update order to shipped"
fi

# Test 7: Filter Orders by Status
print_section "Test 7: Filtering Orders by Status (shipped)"
filter_response=$(curl -s "${API_ENDPOINT}?action=list&status=shipped&limit=10")
echo "$filter_response" | jq '.'

if echo "$filter_response" | jq -e '.success == true' > /dev/null 2>&1; then
    shipped_count=$(echo "$filter_response" | jq '.count')
    print_success "Found $shipped_count shipped orders"
else
    print_error "Failed to filter orders by status"
fi

# Summary
echo ""
echo -e "${BLUE}================================================${NC}"
echo -e "${GREEN}All tests completed!${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""
echo "Test Order ID: $ORDER_ID"
echo ""
echo "You can view this order in your Supabase dashboard:"
echo "  https://app.supabase.com/project/_/editor/orders"
echo ""
echo "To verify the order manually:"
echo "  curl \"${API_ENDPOINT}?orderId=${ORDER_ID}\" | jq '.'"
echo ""
