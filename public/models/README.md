# GLB 3D Model Files

This folder contains GLB (GL Transmission Format Binary) 3D model files for product visualization.

## Folder Structure

```
models/
├── products/
│   ├── waveguide-spacers-shims/
│   │   ├── cover/           # Cover geometry models
│   │   ├── cpr-flat/        # CPR Flat geometry models
│   │   ├── square-flat/     # Square Flat geometry models
│   │   ├── circular-flat/   # Circular Flat geometry models
│   │   └── cmr/             # CMR geometry models
│   ├── flanges/
│   │   ├── ug-flange/       # UG Flange models
│   │   ├── cpr-flange/      # CPR Flange models
│   │   └── cmr-flange/      # CMR Flange models
│   ├── rectangular-waveguide/
│   │   ├── straight/        # Straight waveguide models
│   │   └── bent/            # Bent waveguide models
│   ├── adapter-waveguide-coax/
│   │   ├── end-launch/      # End launch adapter models
│   │   └── right-angle/     # Right angle adapter models
│   └── [other-products]/    # Single geometry products
```

## File Naming Convention

GLB files should follow this naming pattern:

```
{wg-size}.glb
```

### Examples:
- `wr28.glb` - WR28 size model
- `wr90.glb` - WR90 size model
- `wr137.glb` - WR137 size model

### For products with material variations:
```
{wg-size}-{material}.glb
```

### Examples:
- `wr28-aluminum.glb`
- `wr90-bronze.glb`
- `wr137-copper.glb`

## Supported WG Sizes

| Size Code | Label       |
|-----------|-------------|
| wr28      | WR28/WG22   |
| wr34      | WR34/WG21   |
| wr42      | WR42/WG20   |
| wr51      | WR51/WG19   |
| wr62      | WR62/WG18   |
| wr75      | WR75/WG17   |
| wr90      | WR90/WG16   |
| wr112     | WR112/WG15  |
| wr137     | WR137/WG14  |
| wr159     | WR159/WG13  |

## Usage in Code

The Three.js viewer loads models from:
```javascript
const modelPath = `/models/products/${productSlug}/${geometry}/${wgSize}.glb`
```

## Creating GLB Files

GLB files can be created using:
- **Blender** - Export as glTF 2.0 (.glb)
- **3ds Max** - With glTF exporter plugin
- **Maya** - With glTF exporter plugin
- **Online converters** - From OBJ, FBX, STL, etc.

### Recommended Settings:
- Keep file size under 5MB for fast loading
- Use Draco compression if available
- Include PBR materials (metallic-roughness workflow)
- Center model at origin
- Scale appropriately (1 unit = 1 meter recommended)
