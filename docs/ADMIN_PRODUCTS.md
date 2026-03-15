# Admin Product Management Backend Documentation

## Overview

The admin product management system allows administrators to create, update, and manage product details including:
- GLB 3D Models
- SKU (Stock Keeping Unit) details
- Pricing configuration and pricing switches

## API Endpoints

### PUT `/api/admin/products/[id]`
Update product details including SKU, pricing, and configuration.

**Authentication:** Required (must be logged in as admin)

**Request Body:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "seriesNo": "Series 100",
  "partNumberPrefix": "WG",
  "sku": "WG-100-001",
  "basePrice": 99.99,
  "pricingEnabled": true,
  "glbModel": "/models/product.glb",
  "images": ["/images/img1.jpg", "/images/img2.jpg"],
  "configuration": {
    "wgSizes": ["WR90", "WR75"],
    "materials": ["ALUMINUM", "BRONZE"],
    "geometries": ["COVER", "GASKET"],
    "finishes": ["NICKEL", "GOLD"],
    "paints": ["NONE", "BLACK"]
  }
}
```

**Response:**
```json
{
  "id": "product-123",
  "name": "Product Name",
  "sku": "WG-100-001",
  "basePrice": 99.99,
  "pricingEnabled": true,
  "glbModel": "/models/product.glb",
  "createdAt": "2026-01-18T10:30:00.000Z",
  "updatedAt": "2026-01-18T10:35:00.000Z"
}
```

### POST `/api/admin/media/upload`
Upload product media (including GLB 3D model files).

**Authentication:** Required

**Request Type:** multipart/form-data

**Form Data:**
- `files`: One or more files (for GLB: max 50MB)
- `assetType`: `"model"` for GLB uploads (`"image"` for images)
- `entityType`: `"product"`
- `entityId`: Product ID

**Response:**
```json
{
  "success": true,
  "files": [
    {
      "url": "/uploads/assets/asset-id/model.glb",
      "type": "model",
      "size": 123456,
      "mimeType": "model/gltf-binary"
    }
  ]
}
```

**Error Responses:**
- 400: No file provided, invalid metadata, or invalid file type
- 401: Unauthorized (not authenticated)
- 500: Server error during upload

## Admin Dashboard Features

### Product Form Sections

#### 1. Basic Information
- **Product Name** - Display name of the product
- **Slug** - URL-friendly identifier (auto-generated)
- **Series Number** - Product series
- **Part Number Prefix** - Prefix for part numbers

#### 2. SKU Details
- **SKU (Stock Keeping Unit)** - Unique identifier for inventory tracking
  - Format: Can include letters, numbers, and hyphens
  - Examples: `WG-100-001`, `WG-108-002`
  - Automatically validates format

#### 3. 3D Model (GLB)
- **Upload GLB File** - Direct file upload to server
  - Accepts .glb files only
  - Maximum file size: 50MB
  - Files stored under `/public/uploads/assets/`
  
- **GLB Model URL** - Alternative to file upload
  - Can use uploaded file path or external URL
  - Shows current model path when set

#### 4. Pricing Settings
- **Enable Pricing Toggle** - Switch to enable/disable pricing
  - When enabled, reveals pricing input
  - When disabled, price is set to 0

- **Base Price** - Product base price in USD
  - Required when pricing is enabled
  - Supports decimal values (e.g., 99.99)
  - Used as reference price for quotes

#### 5. Configuration Options
- **WG Sizes** - Available waveguide sizes
- **Materials** - Available materials
- **Geometries** - Available geometries
- **Finishes** - Available finishes
- **Paints** - Available paint options

Each configuration field accepts comma-separated values.

#### 6. Images
- Add/remove multiple product images
- Each image URL is stored in the database

## Database Schema

### Product Interface
```typescript
interface Product {
  id: string                    // Unique identifier
  categoryId: string            // Category reference
  name: string                  // Product name
  slug: string                  // URL slug
  seriesNo: string              // Series number
  description: string           // Product description
  partNumberPrefix: string      // Part number prefix
  images: string[]              // Image URLs
  glbModel?: string             // Path to GLB model
  sku?: string                  // Stock Keeping Unit
  basePrice?: number            // Base price
  pricingEnabled: boolean       // Pricing enabled flag
  configuration: {              // Product configuration
    wgSizes: string[]
    materials: string[]
    geometries: string[]
    finishes: string[]
    paints: string[]
  }
  createdAt: string             // Created timestamp
  updatedAt: string             // Updated timestamp
}
```

## Utility Functions

### Admin Utils (`lib/admin-utils.ts`)

```typescript
// Update product details
await updateProductDetails(productId, {
  name: "New Name",
  sku: "WG-100-001",
  basePrice: 99.99
})

// Update only pricing
await updateProductPricing(productId, 99.99, true)

// Update only SKU
await updateProductSKU(productId, "WG-100-001")

// Update GLB model
await updateProductGLB(productId, "/models/model.glb")

// Upload GLB file
const result = await uploadGLBFile(productId, glbFile)

// Validate pricing
const validation = validatePricing(99.99, true)

// Validate SKU
const validation = validateSKU("WG-100-001")

// Validate GLB file
const validation = validateGLBFile(file)

// Generate SKU
const sku = generateSKU("WG", "100", 1) // Returns "WG-100-001"
```

## Workflows

### Adding a New Product
1. Fill in basic information (name, series, part number)
2. Add SKU for inventory tracking
3. Add product description and images
4. Configure available options
5. Save product (required before GLB upload)
6. Upload GLB 3D model file (optional)
7. Enable pricing and set base price (optional)
8. Save

### Uploading a GLB Model
1. Product must be created first (has an ID)
2. Click "Upload GLB File" button
3. Select .glb file from computer
4. File is automatically uploaded to `/public/models/`
5. GLB Model URL is automatically populated
6. Save product

### Configuring Pricing
1. Enable "Enable Pricing for this Product" toggle
2. Base Price field becomes active
3. Enter base price in USD
4. Save product
5. Price is now used in customer quote requests

### Managing SKU
1. Enter unique SKU in SKU field
2. Format: Letters, numbers, hyphens (e.g., WG-100-001)
3. Can be auto-generated using `generateSKU()` utility
4. Used for inventory tracking and order references
5. Save product

## File Upload Details

### GLB File Storage
- **Location:** `/public/models/`
- **Naming:** `{product-id}-{timestamp}.glb`
- **Max Size:** 50MB
- **Access:** Public (accessible via `/models/{filename}`)

### File Upload Process
1. Client sends multipart form data with file
2. Server validates file type and size
3. File is saved to disk with timestamp
4. Server returns public URL path
5. URL is stored in product's `glbModel` field

## Validation Rules

### SKU Validation
- Can contain letters, numbers, hyphens
- No special characters except hyphens
- Length: 1-20 characters (alphanumeric only)
- Optional field

### Pricing Validation
- Required when `pricingEnabled` is true
- Must be greater than 0
- Supports decimal values (cents)
- Examples: `99.99`, `1000.00`

### GLB File Validation
- File extension must be `.glb`
- Maximum size: 50MB
- Must be valid binary GLB format

## Error Handling

### Upload Errors
- **400:** Missing file or invalid type
- **400:** File size exceeds limit
- **401:** Unauthorized (not authenticated)
- **500:** Server error during save

### Update Errors
- **400:** Missing required fields
- **401:** Unauthorized
- **404:** Product not found
- **500:** Server error during update

## Security Considerations

1. **Authentication:** All endpoints require admin authentication
2. **File Validation:** GLB files are validated for type and size
3. **Path Sanitization:** Filenames are generated by server to prevent injection
4. **Authorization:** Only authenticated admins can modify products

## Best Practices

1. **SKU Format:** Use consistent format across products
   - Example: `{PREFIX}-{SERIES}-{SEQUENCE}`
   - Easier inventory tracking

2. **GLB Files:** Optimize file size before upload
   - Use compression where possible
   - Keep below 50MB
   - Test in 3D viewer before upload

3. **Pricing:** Set realistic base prices
   - Used as reference for quote calculations
   - Should reflect manufacturing costs
   - Updated regularly for market changes

4. **Configuration:** Keep configuration options organized
   - Use consistent naming conventions
   - Update options as products evolve
   - Document custom configuration options

## Troubleshooting

### GLB Upload Fails
- Verify file is actual .glb format
- Check file size is under 50MB
- Ensure `/public/models/` directory exists
- Check server has write permissions

### Product Update Fails
- Verify authentication token is valid
- Check product ID exists
- Validate pricing data if enabled
- Check for required field: name

### Pricing Not Showing
- Verify `pricingEnabled` is true
- Check `basePrice` is greater than 0
- Refresh browser cache
- Save product again

## Future Enhancements

Potential features for future development:
- Batch SKU generation
- Price calculation formulas
- GLB file preview in admin
- Version history for products
- Bulk pricing updates
- Automatic SKU validation rules
- GLB file compression
