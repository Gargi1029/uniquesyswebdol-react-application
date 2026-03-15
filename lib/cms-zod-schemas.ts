import { z } from "zod"

const ISODateSchema = z.string().datetime({ offset: true })
const HexColorSchema = z.string().regex(/^#(?:[0-9a-fA-F]{3}){1,2}$/)
const UrlSchema = z.string().url()

const Id = {
  asset: z.string().regex(/^ast_[a-zA-Z0-9_-]+$/),
  user: z.string().regex(/^usr_[a-zA-Z0-9_-]+$/),
  product: z.string().regex(/^prd_[a-zA-Z0-9_-]+$/),
  order: z.string().regex(/^ord_[a-zA-Z0-9_-]+$/),
  author: z.string().regex(/^aut_[a-zA-Z0-9_-]+$/),
  post: z.string().regex(/^pst_[a-zA-Z0-9_-]+$/),
  partner: z.string().regex(/^par_[a-zA-Z0-9_-]+$/),
  category: z.string().regex(/^cat_[a-zA-Z0-9_-]+$/),
  setting: z.string().regex(/^set_[a-zA-Z0-9._-]+$/),
  config: z.literal("cfg_default"),
}

export const AssetSchema = z
  .object({
    id: Id.asset,
    kind: z.enum(["logo", "favicon", "image", "svg", "document", "video"]),
    mimeType: z.string().min(1),
    originalUrl: UrlSchema,
    webpUrl: UrlSchema.optional(),
    variants: z
      .object({
        thumbnail: UrlSchema.optional(),
        mobile: UrlSchema.optional(),
        desktop: UrlSchema.optional(),
      })
      .strict(),
    width: z.number().int().nonnegative().optional(),
    height: z.number().int().nonnegative().optional(),
    sizeBytes: z.number().int().nonnegative(),
    checksumSha256: z.string().min(8),
    isSvgSanitized: z.boolean().default(false),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const UserProfileSchema = z
  .object({
    id: Id.user,
    email: z.string().email(),
    name: z.string().min(1),
    role: z.enum(["owner", "admin", "editor", "viewer"]),
    avatarAssetId: Id.asset.optional(),
    status: z.enum(["active", "invited", "disabled"]),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const ProductSchema = z
  .object({
    id: Id.product,
    name: z.string().min(1),
    slug: z.string().min(1),
    sku: z.string().min(1),
    description: z.string().default(""),
    primaryImageAssetId: Id.asset.optional(),
    galleryAssetIds: z.array(Id.asset).default([]),
    model3dAssetId: Id.asset.optional(),
    categoryId: Id.category,
    price: z.number().nonnegative(),
    currency: z.enum(["CAD", "USD"]).default("CAD"),
    status: z.enum(["draft", "published", "archived"]),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const OrderLineItemSchema = z
  .object({
    productId: Id.product,
    qty: z.number().int().positive(),
    unitPrice: z.number().nonnegative(),
    currency: z.enum(["CAD", "USD"]).default("CAD"),
  })
  .strict()

export const OrderSchema = z
  .object({
    id: Id.order,
    orderNumber: z.string().min(1),
    userId: Id.user,
    status: z.enum(["pending", "paid", "fulfilled", "cancelled", "refunded"]),
    paymentStatus: z.enum(["unpaid", "authorized", "paid", "failed", "refunded"]),
    lineItems: z.array(OrderLineItemSchema).min(1),
    subtotal: z.number().nonnegative(),
    tax: z.number().nonnegative(),
    total: z.number().nonnegative(),
    currency: z.enum(["CAD", "USD"]).default("CAD"),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const AuthorSchema = z
  .object({
    id: Id.author,
    name: z.string().min(1),
    slug: z.string().min(1),
    bio: z.string().default(""),
    avatarAssetId: Id.asset.optional(),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const BlogPostSchema = z
  .object({
    id: Id.post,
    title: z.string().min(1),
    slug: z.string().min(1),
    excerpt: z.string().default(""),
    body: z.string().min(1),
    coverAssetId: Id.asset.optional(),
    authorId: Id.author,
    status: z.enum(["draft", "published", "archived"]),
    publishedAt: ISODateSchema.optional(),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const PartnerSchema = z
  .object({
    id: Id.partner,
    name: z.string().min(1),
    slug: z.string().min(1),
    website: UrlSchema.optional(),
    logoAssetId: Id.asset,
    status: z.enum(["active", "inactive"]),
    createdAt: ISODateSchema,
    updatedAt: ISODateSchema,
  })
  .strict()

export const IntegrationRefSchema = z
  .object({
    enabled: z.boolean(),
    publicKeyRef: z.string().optional(),
    secretKeyRef: z.string().optional(),
    accountSidRef: z.string().optional(),
  })
  .strict()

export const SystemSettingSchema = z
  .object({
    id: Id.setting,
    key: z.string().min(1),
    value: z.unknown(),
    isSecret: z.boolean().default(false),
    updatedByUserId: Id.user,
    updatedAt: ISODateSchema,
  })
  .strict()

export const SiteConfigSchema = z
  .object({
    id: Id.config,
    version: ISODateSchema,
    environment: z.enum(["development", "staging", "production"]),
    branding: z
      .object({
        siteName: z.string().min(1),
        logoAssetId: Id.asset,
        faviconAssetId: Id.asset,
        colors: z
          .object({
            primary: HexColorSchema,
            secondary: HexColorSchema,
            accent: HexColorSchema,
            background: HexColorSchema.optional(),
            text: HexColorSchema.optional(),
          })
          .strict(),
      })
      .strict(),
    media: z
      .object({
        imageFormats: z.array(z.enum(["original", "webp"])) .default(["original", "webp"]),
        presets: z
          .object({
            thumbnail: z.object({ width: z.number().int().positive(), height: z.number().int().positive(), fit: z.enum(["cover", "contain", "fill"]) }).strict(),
            mobile: z.object({ width: z.number().int().positive(), height: z.number().int().positive(), fit: z.enum(["cover", "contain", "fill"]) }).strict(),
            desktop: z.object({ width: z.number().int().positive(), height: z.number().int().positive(), fit: z.enum(["cover", "contain", "fill"]) }).strict(),
          })
          .strict(),
        storage: z
          .object({
            provider: z.enum(["s3", "cloudinary", "vercel-blob"]),
            cdnBaseUrl: UrlSchema,
          })
          .strict(),
        security: z
          .object({
            svgSanitizerEnabled: z.boolean(),
            allowedMimeTypes: z.array(z.string().min(1)).min(1),
            maxUploadBytes: z.number().int().positive(),
          })
          .strict(),
      })
      .strict(),
    integrations: z
      .object({
        stripe: IntegrationRefSchema,
        twilio: IntegrationRefSchema,
        email: z.object({ provider: z.string().min(1), templateSetVersion: z.string().min(1) }).strict(),
      })
      .strict(),
    updatedByUserId: Id.user,
    updatedAt: ISODateSchema,
  })
  .strict()

export const MediaUploadRequestSchema = z
  .object({
    fileName: z.string().min(1),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive().max(20 * 1024 * 1024),
    kind: z.enum(["logo", "favicon", "image", "svg", "document", "video"]).default("image"),
  })
  .strict()

export const SettingsUpdateSchema = z
  .object({
    pricingEnabled: z.boolean().optional(),
    companyName: z.string().min(1).optional(),
    phone: z.string().min(1).optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    primaryColor: HexColorSchema.optional(),
    logo: z.string().min(1).optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.string().optional(),
    newOrderNotifications: z.boolean().optional(),
    lowStockAlerts: z.boolean().optional(),
    customerInquiries: z.boolean().optional(),
    weeklyReports: z.boolean().optional(),
    stripeEnabled: z.boolean().optional(),
    stripePublishableKey: z.string().optional(),
    stripeSecretKey: z.string().optional(),
    paypalEnabled: z.boolean().optional(),
    paypalClientId: z.string().optional(),
    paypalSecret: z.string().optional(),
    currency: z.string().min(1).optional(),
    taxRate: z.number().min(0).max(100).optional(),
  })
  .strict()

export const MediaUploadResponseSchema = z
  .object({
    assetId: Id.asset,
    originalUrl: UrlSchema,
    webpUrl: UrlSchema.optional(),
    variants: z.object({ thumbnail: UrlSchema.optional(), mobile: UrlSchema.optional(), desktop: UrlSchema.optional() }).strict(),
    isSvgSanitized: z.boolean(),
  })
  .strict()

export const ApiSuccessSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z
    .object({
      success: z.literal(true),
      data: dataSchema,
      timestamp: ISODateSchema,
    })
    .strict()

export const ApiErrorSchema = z
  .object({
    success: z.literal(false),
    error: z.object({ code: z.string().min(1), message: z.string().min(1), details: z.unknown().optional() }).strict(),
    timestamp: ISODateSchema,
  })
  .strict()

export type Asset = z.infer<typeof AssetSchema>
export type UserProfile = z.infer<typeof UserProfileSchema>
export type Product = z.infer<typeof ProductSchema>
export type Order = z.infer<typeof OrderSchema>
export type Author = z.infer<typeof AuthorSchema>
export type BlogPost = z.infer<typeof BlogPostSchema>
export type Partner = z.infer<typeof PartnerSchema>
export type SystemSetting = z.infer<typeof SystemSettingSchema>
export type SiteConfig = z.infer<typeof SiteConfigSchema>
export type MediaUploadResponse = z.infer<typeof MediaUploadResponseSchema>

const LegacyProductConfigurationSchema = z
  .object({
    wgSizes: z.array(z.string()).default([]),
    materials: z.array(z.string()).default([]),
    geometries: z.array(z.string()).default([]),
    finishes: z.array(z.string()).default([]),
    paints: z.array(z.string()).default([]),
  })
  .strict()

export const LegacyProductSchema = z
  .object({
    id: z.string().min(1),
    categoryId: z.string().min(1),
    name: z.string().min(1),
    slug: z.string().min(1),
    seriesNo: z.string().default(""),
    description: z.string().default(""),
    partNumberPrefix: z.string().default(""),
    sku: z.string().default(""),
    images: z.array(z.string()).default([]),
    glbModel: z.string().optional(),
    pricingEnabled: z.boolean().default(false),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.array(z.string()).optional(),
    configuration: LegacyProductConfigurationSchema.default({
      wgSizes: [],
      materials: [],
      geometries: [],
      finishes: [],
      paints: [],
    }),
    createdAt: ISODateSchema.optional(),
    updatedAt: ISODateSchema.optional(),
  })
  .strict()

export const LegacyProductsArraySchema = z.array(LegacyProductSchema)

export const LegacyProductsMutationSchema = z
  .object({
    action: z.enum(["create", "update", "delete"]),
    product: z.unknown().optional(),
    productId: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if ((value.action === "create" || value.action === "update") && !value.product) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "product is required for create/update actions",
        path: ["product"],
      })
    }

    if (value.action === "delete" && !value.productId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "productId is required for delete action",
        path: ["productId"],
      })
    }
  })

export const SiteConfigUpdatePayloadSchema = z
  .object({
    general: z.unknown().optional(),
    contact: z.unknown().optional(),
    social: z.unknown().optional(),
    seo: z.unknown().optional(),
    homepage: z.unknown().optional(),
    about: z.unknown().optional(),
    footer: z.unknown().optional(),
    notifications: z.unknown().optional(),
    appearance: z.unknown().optional(),
    ecommerce: z.unknown().optional(),
    security: z.unknown().optional(),
    integrations: z.unknown().optional(),
  })
  .strict()

export type LegacyProduct = z.infer<typeof LegacyProductSchema>
