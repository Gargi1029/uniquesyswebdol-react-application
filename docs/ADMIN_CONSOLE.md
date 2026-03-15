# Admin Console Documentation

## Overview
The new admin console has been completely rebuilt from scratch with a modern, clean interface. It features three main management areas: **Products**, **Categories**, and **Settings**.

## Admin Dashboard Structure

### Access
- **URL**: `http://localhost:3001/admin`
- **Default Credentials**: 
  - Password: `admin123`
  - Username: Not required (password-based authentication only)

### Dashboard Tabs

#### 1. Products Tab
Manage all RF and microwave components in your catalog.

**Features:**
- **Add New Products**: Create products with the following fields:
  - Product Name (required)
  - Series Number (e.g., S108, S109)
  - SKU (Stock Keeping Unit)
  - Category Selection (required)
  - Description
  - Part Number Prefix
  - GLB 3D Model (URL or file upload)
  - Product Image Upload
  - Pricing Enabled Toggle (per-product)

- **Edit Products**: Click the pencil icon to modify any product
- **Delete Products**: Click the trash icon to remove products
- **Display**: Shows all products with their series number, SKU, and category reference

**GLB Model Support:**
- Upload GLB files for 3D model visualization
- Or provide a direct URL to a hosted GLB model
- Models can be used in product detail pages

**Image Upload:**
- Upload high-quality product images
- Images stored in `/public/uploads/` directory
- Supported formats: JPG, PNG, GIF, WebP

#### 2. Categories Tab
Organize products into logical categories.

**Features:**
- **Add New Categories**: Create categories with:
  - Category Name (required) - e.g., "Waveguides", "Couplers"
  - Description
  - Category Image Upload

- **Edit Categories**: Modify existing category information
- **Delete Categories**: Remove categories (products aren't deleted)
- **Display**: Shows all categories with descriptions and image references

**Category Management:**
- Categories serve as the primary way customers browse products
- Each product must be assigned to exactly one category
- Categories appear on the main products page with product counts

#### 3. Settings Tab
Configure global settings for the entire system.

**Global Pricing Control:**
- **Master Toggle**: Enable/Disable pricing globally
- When ENABLED: All products show prices to customers
- When DISABLED: Products display "Contact for pricing" instead
- Individual products can also have pricing enabled/disabled independently

**Company Information:**
- Company Name (default: "Unique Broadband Systems")
- Phone Number (default: "1-877-669-8533")
- Email Address (default: "sales@uniquesys.com")

## Data Storage

### File-Based Database
All data is stored as JSON files in `/data/` directory:

```
/data/
├── categories.json    - All product categories
├── products.json      - All product listings
├── settings.json      - Global system settings
└── orders.json        - Customer orders (created by order system)
```

### Uploaded Files
- **Product Images**: `/public/uploads/`
- **GLB Models**: `/public/uploads/` (can also be hosted externally)
- **Downloads**: `/public/downloads/`

## API Endpoints

### Public Endpoints (No Authentication)
```
GET /api/categories          - List all categories
GET /api/products            - List all products
```

### Admin Endpoints (Authentication Required)
```
GET    /api/admin/products           - List products
POST   /api/admin/products           - Create product
PUT    /api/admin/products/{id}      - Update product
DELETE /api/admin/products/{id}      - Delete product

GET    /api/admin/categories         - List categories
POST   /api/admin/categories         - Create category
PUT    /api/admin/categories/{id}    - Update category
DELETE /api/admin/categories/{id}    - Delete category

GET    /api/admin/settings           - Get settings
PUT    /api/admin/settings           - Update settings

POST   /api/admin/media/upload       - Upload files (images/GLB)
GET    /api/admin/check              - Verify authentication
POST   /api/admin/logout             - Logout and clear session
```

## Product Management Workflow

### Creating a New Product

1. **Navigate to Products Tab**
2. **Fill in Product Details:**
   - Enter product name
   - Enter series number (must be unique)
   - Enter SKU code
   - Select category from dropdown
   - Enter description
   - Enter part number prefix
3. **Upload Resources:**
   - Upload product image (JPG/PNG recommended)
   - Upload or link GLB 3D model file
4. **Configure Pricing:**
   - Check "Enable Pricing for this product" if applicable
5. **Click "Add Product"**
6. Success message appears, product added to list

### Editing a Product

1. **Find Product in List**
2. **Click Edit Icon (Pencil)**
3. **Modify Fields** as needed
4. **Upload New Image/GLB** if desired
5. **Click "Update Product"**

### Deleting a Product

1. **Find Product in List**
2. **Click Delete Icon (Trash)**
3. **Confirm Deletion**
4. **Product Removed** from database

## Category Management Workflow

### Creating a New Category

1. **Navigate to Categories Tab**
2. **Enter Category Name** (e.g., "Waveguides")
3. **Enter Description** (describes what's in this category)
4. **Upload Category Image** (JPG/PNG recommended)
5. **Click "Add Category"**

### Using Categories

- Products must be assigned to a category
- Categories appear as the main navigation on `/products` page
- Each category shows a count of products within it
- Clicking a category filters products on the website

## Pricing Management

### Global Pricing Control

**Via Settings Tab:**
1. Navigate to Settings
2. Toggle "Enable Pricing" switch
3. Click "Save Settings"
4. All products will show/hide prices globally

### Per-Product Pricing

When creating or editing a product:
- Check "Enable Pricing for this product" to show price input on product details
- Leave unchecked to disable pricing for that specific product (overrides global setting)

### Pricing Display on Website

- When pricing is **ENABLED**: Customer sees prices and can add to cart
- When pricing is **DISABLED**: Shows "Contact for pricing" instead
- Mix-and-match: Some products can show prices while others show "Contact"

## File Upload Guide

### Supported File Types

**Product Images:**
- JPG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)
- GIF (.gif)

**3D Models:**
- GLB (.glb) - Binary GLTF format

### Recommended Image Specifications

- **Dimensions**: 1200x1200px or larger
- **Format**: PNG or WebP (for transparency support)
- **File Size**: Under 5MB
- **Background**: White or transparent background recommended

### GLB Model Guidelines

- **Export**: From Blender, Maya, or other 3D software as GLB
- **Scale**: Ensure model is properly scaled for preview
- **File Size**: Keep under 50MB for web delivery
- **Testing**: Models can be tested in `/products/[category]` detail pages

## Security

### Authentication
- Password-based admin authentication
- Session stored in HTTP-only cookie
- 24-hour session timeout
- Automatic logout on browser close

### Data Validation
- All inputs are validated before saving
- Required fields enforced
- Duplicate checking where applicable

### File Security
- Uploaded files scanned for type verification
- Files stored outside web-accessible directories when possible
- File naming randomized to prevent direct access

## Troubleshooting

### Admin Login Issues

**Problem**: "Invalid password"
- **Solution**: Default password is `admin123`
- Check environment variable `ADMIN_PASSWORD` if different

**Problem**: Session expires frequently
- **Solution**: Sessions last 24 hours. Log back in if expired.

### File Upload Issues

**Problem**: Upload fails silently
- **Solution**: 
  - Check file size (max 5MB for images)
  - Ensure correct file format
  - Check `/public/uploads/` directory permissions

**Problem**: Uploaded file not displaying
- **Solution**: 
  - Verify file uploaded successfully (check in `/public/uploads/`)
  - Ensure URL is correctly saved in product/category
  - Check web browser cache

### Product Not Appearing on Website

**Problem**: Product created but not visible on `/products` page
- **Solution**:
  - Verify product is assigned to a category
  - Check category exists and has products
  - Clear browser cache and reload

## Best Practices

### Product Information
- Always provide meaningful product names
- Use consistent series numbering (e.g., S100, S101, etc.)
- Include technical specifications in description
- Provide high-quality product images

### Category Organization
- Keep categories focused and not too broad
- Use clear, descriptive category names
- Limit categories to 10-15 maximum for best UX
- Ensure categories match customer search terminology

### Pricing Strategy
- Enable pricing if items are in public catalog
- Use "Contact for pricing" for custom/quote items
- Keep pricing consistent across sales channels
- Review pricing periodically for competitiveness

### Image Management
- Use consistent image styles across products
- Maintain high image quality standards
- Include multiple product views when possible
- Optimize images for web (compress when appropriate)

## Future Enhancements

- Email notifications for new orders
- Product bulk import/export (CSV)
- Advanced analytics and reporting
- Multi-language support
- Integration with payment processors
- Advanced search and filtering
- Product variants and configurations
- Customer review system

---

**Last Updated**: January 2026
**Version**: 2.0 (Complete Rebuild)
