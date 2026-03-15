// This allows admins to enable/customize configurations per product

export interface ConfigOption {
  value: string
  label: string
  code: string
}

export interface ProductConfigSchema {
  productId: string
  seriesNo: string
  name: string
  description: string
  enabled: boolean
  // Configuration options - can be customized per product
  wgSizes: ConfigOption[]
  materials: ConfigOption[]
  geometries: ConfigOption[]
  finishes: ConfigOption[]
  paints: ConfigOption[]
  // Table data for spacers selection
  spacersTable?: {
    size: string
    options: Record<string, boolean>
  }[]
  // Part number format
  partNumberFormat: string // e.g., "{series}-{wgSize}-{material}-{geometry}-{length}-T1-{finish}-{paint}"
}

// Default configuration options (can be overridden per product)
export const defaultWgSizes: ConfigOption[] = [
  { value: "WR28/WG22", label: "WR28/WG22", code: "28" },
  { value: "WR34/WG21", label: "WR34/WG21", code: "34" },
  { value: "WR42/WG20", label: "WR42/WG20", code: "42" },
  { value: "WR51/WG19", label: "WR51/WG19", code: "51" },
  { value: "WR62/WG18", label: "WR62/WG18", code: "62" },
  { value: "WR75/WG17", label: "WR75/WG17", code: "75" },
  { value: "WR90/WG16", label: "WR90/WG16", code: "90" },
  { value: "WR112/WG15", label: "WR112/WG15", code: "112" },
  { value: "WR137/WG14", label: "WR137/WG14", code: "137" },
  { value: "WR159/WG13", label: "WR159/WG13", code: "159" },
]

export const defaultMaterials: ConfigOption[] = [
  { value: "ALUMINUM", label: "Aluminum", code: "A" },
  { value: "BRONZE", label: "Bronze", code: "B" },
]

export const defaultGeometries: ConfigOption[] = [
  { value: "COVER", label: "Cover", code: "C" },
  { value: "CPR_FLAT", label: "CPR Flat", code: "CF" },
  { value: "SQUARE_FLAT", label: "Square Flat", code: "SF" },
  { value: "CIRCULAR_FLAT", label: "Circular Flat", code: "RF" },
  { value: "CMR", label: "CMR", code: "CM" },
]

export const defaultFinishes: ConfigOption[] = [
  { value: "NONE", label: "None", code: "N" },
  { value: "NICKEL", label: "Nickel", code: "NK" },
  { value: "GOLD", label: "Gold", code: "G" },
  { value: "SILVER", label: "Silver", code: "S" },
  { value: "CHEMICAL_CONVERSION", label: "Chemical Conversion", code: "C" },
]

export const defaultPaints: ConfigOption[] = [
  { value: "NONE", label: "None", code: "NP" },
  { value: "BLACK", label: "Black", code: "BK" },
  { value: "GRAY", label: "Gray", code: "GY" },
  { value: "OD_GREEN", label: "OD Green", code: "OD" },
]

export const defaultSpacersTable = [
  { size: "WR28", options: { CPR_FLAT: true, SQUARE_FLAT: false, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR34", options: { CPR_FLAT: false, SQUARE_FLAT: true, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR42", options: { CPR_FLAT: false, SQUARE_FLAT: true, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR51", options: { CPR_FLAT: false, SQUARE_FLAT: true, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR62", options: { CPR_FLAT: false, SQUARE_FLAT: true, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR75", options: { CPR_FLAT: true, SQUARE_FLAT: true, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR90", options: { CPR_FLAT: true, SQUARE_FLAT: true, CIRCULAR_FLAT: true, CMR: false } },
  { size: "WR102", options: { CPR_FLAT: true, SQUARE_FLAT: true, CIRCULAR_FLAT: true, CMR: false } },
  { size: "WR112", options: { CPR_FLAT: true, SQUARE_FLAT: true, CIRCULAR_FLAT: false, CMR: true } },
  { size: "WR137", options: { CPR_FLAT: false, SQUARE_FLAT: true, CIRCULAR_FLAT: true, CMR: false } },
  { size: "WR159", options: { CPR_FLAT: true, SQUARE_FLAT: false, CIRCULAR_FLAT: true, CMR: true } },
  { size: "WR187", options: { CPR_FLAT: true, SQUARE_FLAT: false, CIRCULAR_FLAT: true, CMR: true } },
  { size: "WR229", options: { CPR_FLAT: false, SQUARE_FLAT: false, CIRCULAR_FLAT: true, CMR: true } },
  { size: "WR284", options: { CPR_FLAT: true, SQUARE_FLAT: false, CIRCULAR_FLAT: true, CMR: true } },
  { size: "WR340", options: { CPR_FLAT: true, SQUARE_FLAT: false, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR430", options: { CPR_FLAT: false, SQUARE_FLAT: false, CIRCULAR_FLAT: false, CMR: false } },
  { size: "WR650", options: { CPR_FLAT: false, SQUARE_FLAT: false, CIRCULAR_FLAT: false, CMR: false } },
]

// Product configurations - this would come from a database in production
export const productConfigs: Record<string, ProductConfigSchema> = {
  "waveguide-spacers-shims": {
    productId: "s108",
    seriesNo: "108",
    name: "Waveguide Spacers and Shims",
    description: "UBS offers waveguide spacers and shims as set out in the table below in Aluminum and Bronze",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: defaultGeometries,
    finishes: defaultFinishes,
    paints: defaultPaints,
    spacersTable: defaultSpacersTable,
    partNumberFormat: "{series}-{wgSize}-{material}-{geometry}-{length}-T1-{finish}-{paint}",
  },
  flanges: {
    productId: "s109",
    seriesNo: "109",
    name: "Flanges",
    description: "UBS offers waveguide flanges in various sizes and materials",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [
      { value: "UG", label: "UG Flange", code: "UG" },
      { value: "CPR", label: "CPR Flange", code: "CPR" },
      { value: "CMR", label: "CMR Flange", code: "CMR" },
    ],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{geometry}-{finish}-{paint}",
  },
  "rectangular-waveguide": {
    productId: "s111",
    seriesNo: "111",
    name: "Rectangular Waveguide",
    description: "UBS stocks rectangular waveguide raw materials in sizes ranging from WR-28 to WR-650",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: [...defaultMaterials, { value: "COPPER", label: "Copper", code: "CU" }],
    geometries: [
      { value: "STRAIGHT", label: "Straight", code: "ST" },
      { value: "BENT", label: "Bent", code: "BT" },
    ],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{geometry}-{length}-{finish}-{paint}",
  },
  "hardware-kits": {
    productId: "s110",
    seriesNo: "110",
    name: "Hardware Kits",
    description: "UBS offers complete hardware kits for waveguide assembly",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: [{ value: "STAINLESS", label: "Stainless Steel", code: "SS" }],
    geometries: [{ value: "DEFAULT", label: "Standard Kit", code: "STD" }],
    finishes: [{ value: "NONE", label: "None", code: "N" }],
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}",
  },
  "twist-with-flanges": {
    productId: "s112",
    seriesNo: "112",
    name: "Twist (with Flanges)",
    description: "Waveguide twists with integrated flanges",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "90° Twist", code: "90" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}-{paint}",
  },
  "step-twist": {
    productId: "s113",
    seriesNo: "113",
    name: "Step Twist",
    description: "Step twist waveguide components",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "45° Step Twist", code: "45" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}-{paint}",
  },
  "transitions-flanged": {
    productId: "s114",
    seriesNo: "114",
    name: "Transitions (Flanged)",
    description: "Waveguide transitions with flanges",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard Transition", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}-{paint}",
  },
  "brackets-hangers-hardware": {
    productId: "s115",
    seriesNo: "115",
    name: "Brackets, Hangers & Hardware",
    description: "Mounting brackets, hangers, and hardware for waveguide systems",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "pressure-window": {
    productId: "s116",
    seriesNo: "116",
    name: "Pressure Window",
    description: "Waveguide pressure windows for sealed systems",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard Window", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "pressure-inserter": {
    productId: "s117",
    seriesNo: "117",
    name: "Pressure Inserter",
    description: "Waveguide pressure inserters",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "shorting-plates": {
    productId: "s118",
    seriesNo: "118",
    name: "Shorting Plates",
    description: "Waveguide shorting plates",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "twistable-flexible": {
    productId: "s119",
    seriesNo: "119",
    name: "Twistable Flexible Waveguide",
    description: "Flexible waveguide that can be twisted and bent",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: [{ value: "BRONZE", label: "Bronze", code: "B" }],
    geometries: [{ value: "DEFAULT", label: "Flexible", code: "FLX" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{length}-{finish}",
  },
  "adapter-waveguide-coax": {
    productId: "s121",
    seriesNo: "121",
    name: "Adapter (Waveguide to Coax)",
    description: "Waveguide to coaxial adapters",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [
      { value: "END_LAUNCH", label: "End Launch", code: "EL" },
      { value: "RIGHT_ANGLE", label: "Right Angle", code: "RA" },
    ],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{geometry}-{finish}",
  },
  "termination-low-power": {
    productId: "s161",
    seriesNo: "161",
    name: "Termination (Low Power)",
    description: "Low power waveguide terminations/loads",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "termination-low-power-precision": {
    productId: "s164",
    seriesNo: "164",
    name: "Termination (Low Power / Precision)",
    description: "Precision low power waveguide terminations",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Precision", code: "PR" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "termination-low-power-short": {
    productId: "s165",
    seriesNo: "165",
    name: "Termination (Low Power Short)",
    description: "Short length low power waveguide terminations",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Short", code: "SH" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "termination-medium-power": {
    productId: "s162",
    seriesNo: "162",
    name: "Termination (Medium Power)",
    description: "Medium power waveguide terminations/loads",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "termination-medium-power-short": {
    productId: "s166",
    seriesNo: "166",
    name: "Termination (Medium Power Short)",
    description: "Short length medium power waveguide terminations",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Short", code: "SH" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "termination-high-power": {
    productId: "s163",
    seriesNo: "163",
    name: "Termination (High Power)",
    description: "High power waveguide terminations/loads with cooling fins",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "High Power", code: "HP" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "termination-ram": {
    productId: "s168",
    seriesNo: "168",
    name: "Termination (RAM)",
    description: "RAM (Radar Absorbing Material) waveguide terminations",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "RAM", code: "RAM" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "silica-carbide": {
    productId: "s167",
    seriesNo: "167",
    name: "Silica Carbide Termination",
    description: "High temperature silica carbide waveguide terminations",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: [{ value: "SILICA_CARBIDE", label: "Silica Carbide", code: "SC" }],
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{finish}",
  },
  "liquid-cooled": {
    productId: "s171",
    seriesNo: "171",
    name: "Liquid Cooled Termination",
    description: "Liquid cooled high power waveguide terminations",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Liquid Cooled", code: "LC" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "broadwall-directional-coupler": {
    productId: "s141",
    seriesNo: "141",
    name: "Broadwall Directional Coupler",
    description: "Broadwall directional couplers for power monitoring",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "broadwall-directional-coupler-alt": {
    productId: "s143",
    seriesNo: "143",
    name: "Broadwall Directional Coupler",
    description: "Alternative broadwall directional coupler design",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Alternative", code: "ALT" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "dual-broadwall-directional-coupler": {
    productId: "s144",
    seriesNo: "144",
    name: "Dual Broadwall Directional Coupler",
    description: "Dual broadwall directional couplers",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Dual", code: "DL" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "dual-broadwall-direction-coupler": {
    productId: "s144b",
    seriesNo: "144",
    name: "Dual Broadwall Direction Coupler",
    description: "Dual broadwall direction couplers",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Dual", code: "DL" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "cross-guide-coupler": {
    productId: "s142",
    seriesNo: "142",
    name: "Cross Guide Coupler",
    description: "Cross guide directional couplers",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "dual-cross-guide-coupler": {
    productId: "s145",
    seriesNo: "145",
    name: "Dual Cross Guide Coupler",
    description: "Dual cross guide directional couplers",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Dual", code: "DL" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "loop-coupler": {
    productId: "s146",
    seriesNo: "146",
    name: "Loop Coupler",
    description: "Loop type directional couplers",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "magic-tee": {
    productId: "s151",
    seriesNo: "151",
    name: "Magic Tee",
    description: "4-port waveguide magic tee hybrid junction",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "power-divider": {
    productId: "s152",
    seriesNo: "152",
    name: "Power Divider",
    description: "Waveguide power dividers/splitters",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "quadrature-hybrid-3db": {
    productId: "s153",
    seriesNo: "153",
    name: "Quadrature Hybrid, 3dB",
    description: "3dB quadrature hybrid couplers",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "3dB", code: "3DB" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "non-isolated-combiner": {
    productId: "s154",
    seriesNo: "154",
    name: "Non-Isolated Combiner",
    description: "Non-isolated waveguide power combiners",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "power-samplers": {
    productId: "s155",
    seriesNo: "155",
    name: "Power Samplers",
    description: "Waveguide power samplers for monitoring",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "hybrid-waveguide-l-band": {
    productId: "s156",
    seriesNo: "156",
    name: "Hybrid Waveguide L-Band",
    description: "L-Band waveguide hybrid components",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "L-Band", code: "LB" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
  "arc-detectors": {
    productId: "s180",
    seriesNo: "180",
    name: "Arc Detectors",
    description: "Waveguide arc detection systems",
    enabled: true,
    wgSizes: defaultWgSizes,
    materials: defaultMaterials,
    geometries: [{ value: "DEFAULT", label: "Standard", code: "STD" }],
    finishes: defaultFinishes,
    paints: defaultPaints,
    partNumberFormat: "{series}-{wgSize}-{material}-{finish}",
  },
}

export function getProductConfig(productSlug: string): ProductConfigSchema | null {
  return productConfigs[productSlug] || null
}

export function isConfigurableProduct(productSlug: string): boolean {
  const config = productConfigs[productSlug]
  return config?.enabled ?? false
}

// Product category data for pages that need static data
export interface CategoryProduct {
  id: string
  name: string
  slug: string
  seriesNo?: string
  image?: string
}

export interface ProductCategory {
  name: string
  slug: string
  description: string
  image: string
  products: CategoryProduct[]
}

// Static data for product categories - used by pages that need pre-defined product lists
export const productCategories: ProductCategory[] = [
  {
    name: "Waveguides",
    slug: "waveguides",
    description: "Rectangular, Pressure Windows, Shorting Plates, Step Twist, Transitions, Twistable/Flexible...",
    image: "/images/categories/waveguides-category.jpg",
    products: [
      { id: "w1", name: "Waveguide Spacers and Shims", slug: "waveguide-spacers-shims", seriesNo: "108", image: "/images/products/gold-waveguide-spacer-circular-flange-front-view.jpg" },
      { id: "w2", name: "Flanges", slug: "flanges", seriesNo: "109", image: "/images/products/gold-waveguide-flange-circular.jpg" },
      { id: "w3", name: "Hardware Kits", slug: "hardware-kits", seriesNo: "110", image: "/images/products/waveguide-gasket-kit-hardware.jpg" },
      { id: "w4", name: "Rectangular Waveguide", slug: "rectangular-waveguide", seriesNo: "111", image: "/images/products/rectangular-waveguide-copper-bronze.jpg" },
      { id: "w5", name: "Pressure Windows", slug: "pressure-windows", seriesNo: "120", image: "/images/products/waveguide-pressure-window.jpg" },
      { id: "w6", name: "Shorting Plates", slug: "shorting-plates", seriesNo: "121", image: "/images/products/waveguide-shorting-plate-metal.jpg" },
      { id: "w7", name: "Step Twist", slug: "step-twist", seriesNo: "122", image: "/images/products/waveguide-step-twist-electroformed.jpg" },
      { id: "w8", name: "Transitions", slug: "transitions", seriesNo: "123", image: "/images/products/waveguide-transition-adapter.jpg" },
      { id: "w9", name: "Twistable/Flexible", slug: "twistable-flexible", seriesNo: "124", image: "/images/products/flexible-waveguide-black-neoprene.jpg" },
      { id: "w10", name: "Twist Sections", slug: "twist-sections", seriesNo: "125", image: "/images/products/waveguide-twist-section-metal.jpg" },
      { id: "w11", name: "Coax-to-Waveguide Adapters", slug: "coax-to-waveguide-adapters", seriesNo: "126", image: "/images/products/waveguide-coax-right-angle-adapter.jpg" },
      { id: "w12", name: "Bracket Hangers", slug: "bracket-hangers", seriesNo: "127", image: "/images/products/waveguide-bracket-hanger-mounting.jpg" },
      { id: "w13", name: "Pressure Inserters", slug: "pressure-inserters", seriesNo: "128", image: "/images/products/waveguide-pressure-inserter-aluminum.jpg" },
    ],
  },
  {
    name: "Couplers",
    slug: "couplers",
    description: "Cross Guide, Dual Broadwall Directional, Loop Coupler, Power Samplers, Triple-Arm-Coaxial",
    image: "/images/categories/couplers-category.jpg",
    products: [
      { id: "c1", name: "Broadwall Directional Coupler", slug: "broadwall-directional-coupler", seriesNo: "140", image: "/images/products/broadwall-directional-coupler-silver.jpg" },
      { id: "c2", name: "Cross Guide Coupler", slug: "cross-guide-coupler", seriesNo: "141", image: "/images/products/cross-guide-coupler-black-waveguide.jpg" },
      { id: "c3", name: "Dual Broadwall Directional Coupler", slug: "dual-broadwall-directional-coupler", seriesNo: "142", image: "/images/products/dual-broadwall-directional-coupler-waveguide.jpg" },
      { id: "c4", name: "Dual Cross Guide Coupler", slug: "dual-cross-guide-coupler", seriesNo: "145", image: "/images/products/dual-cross-guide-coupler-red-ports.jpg" },
      { id: "c5", name: "Loop Coupler", slug: "loop-coupler", seriesNo: "146", image: "/images/products/loop-coupler-waveguide-white-aluminum.jpg" },
    ],
  },
  {
    name: "Splitter Combiners",
    slug: "splitters-combiners",
    description: "Hybrid Waveguide, L-Band, Quadrature Hybrid, Magic Tee, Non Isolated, Power Divider",
    image: "/images/categories/splitter-combiners-category.jpg",
    products: [
      { id: "s1", name: "Magic Tee", slug: "magic-tee", seriesNo: "151", image: "/images/products/dual-broadwall-coupler-long-waveguide.jpg" },
      { id: "s2", name: "Power Divider", slug: "power-divider", seriesNo: "152" },
      { id: "s3", name: "Quadrature Hybrid, 3dB", slug: "quadrature-hybrid-3db", seriesNo: "153" },
      { id: "s4", name: "Non-Isolated Combiner", slug: "non-isolated-combiner", seriesNo: "154" },
      { id: "s5", name: "Power Samplers", slug: "power-samplers", seriesNo: "155" },
      { id: "s6", name: "Hybrid Waveguide L-Band", slug: "hybrid-waveguide-l-band", seriesNo: "156" },
    ],
  },
  {
    name: "Waveguide Terminations",
    slug: "terminations",
    description: "Silica Carbide, HP, LP, LPP, MP short, RAM, liquid cooled",
    image: "/images/categories/terminations-category.jpg",
    products: [
      { id: "t1", name: "Low Power Terminations", slug: "low-power-terminations", seriesNo: "160", image: "/images/products/waveguide-termination-low-power-precision.jpg" },
      { id: "t2", name: "Medium Power Terminations", slug: "medium-power-terminations", seriesNo: "161" },
      { id: "t3", name: "High Power Terminations", slug: "high-power-terminations", seriesNo: "162" },
    ],
  },
  {
    name: "Arc Detectors",
    slug: "arc-detectors",
    description: "High-performance arc detection systems for waveguide protection",
    image: "/images/categories/arc-detectors-category.jpg",
    products: [
      { id: "a1", name: "Arc Detectors", slug: "arc-detectors", seriesNo: "180", image: "/images/products/arc-detector-waveguide-components.jpg" },
    ],
  },
]

// Get category by slug
export function getCategoryBySlug(slug: string): ProductCategory | null {
  return productCategories.find((cat) => cat.slug === slug) || null
}

// Get product by category and product slug
export function getProductBySlug(categorySlug: string, productSlug: string): CategoryProduct | null {
  const category = getCategoryBySlug(categorySlug)
  if (!category) return null
  return category.products.find((p) => p.slug === productSlug) || null
}

// Products for couplers page display
export const couplersPageProducts = productCategories.find((c) => c.slug === "couplers")?.products || []

// Products for waveguide index
export const waveguideIndexProducts = productCategories.find((c) => c.slug === "waveguides")?.products || []
