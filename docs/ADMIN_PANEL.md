# Admin Panel Structure & Features

## Admin Dashboard Overview

The admin panel now includes **4 main management tabs** plus an overview and settings:

### 1. **Overview Tab**
- Quick statistics: Total Categories, Total Products, Pricing Status
- Dashboard summary of the system

### 2. **Categories View Tab**
- View all categories with their products organized
- See category images and product listings
- Quick access to manage products within categories

### 3. **Categories Tab**
- Manage product categories
- Add new categories
- Edit category details (name, description, image)
- Delete categories
- Organize product structure

### 4. **Products Tab**
- Manage all products
- Add new products to existing categories
- Edit product details (name, description, price, images)
- Upload 3D models (GLB files)
- Delete products
- Set pricing and configurations

### 5. **Downloads Tab** ⭐ NEW
- Manage downloadable resources (PDFs, catalogs, datasheets, software)
- Upload files with metadata (name, description, category)
- Organize by file type
- Track file sizes and upload dates
- Delete resources

### 6. **Page Images Tab** ⭐ NEW
- Manage images for all website pages
- Select which page to edit (Home, About, Products, Services, Contact, Careers, Downloads)
- Upload images for specific page sections
- Each page has multiple sections that can have custom images:
  
#### Page Sections Available:

**Home Page:**
- Hero Banner
- About Section
- Industries
- Products Preview

**About Page:**
- Hero Banner
- Company Overview
- Team
- Highlights

**Products Page:**
- Hero Banner
- Product List
- Category Images

**Services Page:**
- Hero Banner
- Service Cards

**Contact Page:**
- Hero Banner
- Map
- Office Image

**Careers Page:**
- Hero Banner
- Job Listings

**Downloads Page:**
- Hero Banner
- Resources

### 7. **Settings Tab**
- Pricing Configuration
- Toggle pricing display on/off
- Control visibility of pricing to customers

## Workflow Example

### Managing Product Images
1. Go to Admin → **Products Tab**
2. Add/Edit a product
3. Upload product images and 3D models
4. Save changes
5. Images appear on Products page for customers

### Managing Page Images
1. Go to Admin → **Page Images Tab**
2. Click on page you want to edit (e.g., "Home Page")
3. Click "Add Image"
4. Select section (e.g., "Hero Banner")
5. Upload image
6. Image appears on website immediately

### Managing Resources
1. Go to Admin → **Downloads Tab**
2. Click "Add Download"
3. Select file category
4. Upload PDF/file
5. File available on public /downloads page

## Data Flow

```
Admin Upload
    ↓
API Processing
    ↓
File Storage (/public/downloads, /public/page-images)
    ↓
Metadata Storage (.json files)
    ↓
Customer View
    ↓
Public Pages Display Updated Content
```

## Security & Access

✅ **Authentication Required**: All admin functions require login
✅ **Admin-Only**: Only authenticated users can upload/delete
✅ **File Validation**: Image and file type checking
✅ **Error Handling**: User-friendly error messages

## Key Features

| Feature | Tab | Admin Can | Customers See |
|---------|-----|-----------|----------------|
| Categories | Categories | Create, Edit, Delete | Organized products |
| Products | Products | Create, Edit, Delete, Upload Models | Product listings, 3D viewers |
| Downloads | Downloads | Upload, Organize, Delete | /downloads page |
| Page Images | Page Images | Upload, Preview, Delete | All website pages |
| Pricing | Settings | Toggle on/off | Products page |
| Orders | Orders* | View, Update | Order confirmation |

*Orders management is available via API, not in UI yet

## Getting Started

1. **Access Admin**: `/admin` → Login with credentials
2. **Dashboard**: See overview of your content
3. **Add Categories**: Start with product categories
4. **Add Products**: Add products to categories
5. **Upload Images**: Add page images and product images
6. **Upload Resources**: Add downloadable catalogs/datasheets
7. **Configure Settings**: Enable/disable pricing display

## Tips

💡 **Organize Early**: Set up categories before adding many products
💡 **Quality Images**: Use high-quality images (images auto-scale)
💡 **Descriptive Names**: Use clear names for downloads and page sections
💡 **Regular Updates**: Keep downloads and page images current
💡 **Test**: View changes on public pages after each update

## API Endpoints Summary

```
GET    /api/admin/categories              - List categories
POST   /api/admin/categories              - Create category
PUT    /api/admin/categories/:id          - Update category
DELETE /api/admin/categories/:id          - Delete category

GET    /api/admin/products                - List products
POST   /api/admin/products                - Create product
PUT    /api/admin/products/:id            - Update product
DELETE /api/admin/products/:id            - Delete product
POST   /api/admin/media/upload       - Upload product/category media

GET    /api/admin/downloads               - List downloads
POST   /api/admin/downloads               - Upload file
DELETE /api/admin/downloads?filename=X   - Delete file

GET    /api/admin/page-images             - List page images
POST   /api/admin/page-images             - Upload image
DELETE /api/admin/page-images?filename=X - Delete image

GET    /api/admin/settings                - Get settings
PUT    /api/admin/settings                - Update settings
```

## Troubleshooting

**Issue**: Images not showing on pages
**Solution**: Refresh page, check browser console for 404 errors

**Issue**: Upload fails silently
**Solution**: Check file format (image for page images, supported formats for downloads)

**Issue**: Changes not visible immediately
**Solution**: Clear browser cache or hard refresh (Ctrl+Shift+R)

**Issue**: Can't login to admin
**Solution**: Check credentials, verify authentication is working
