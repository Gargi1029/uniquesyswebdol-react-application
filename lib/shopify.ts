/**
 * Shopify Storefront API client — server-side only.
 * Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN in .env.local
 * to enable fetching categories (collections) from Shopify.
 */

export interface ShopifyCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

interface CollectionsQueryResult {
  collections: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        handle: string;
        description: string;
        updatedAt: string;
      };
    }>;
  };
}

const COLLECTIONS_QUERY = `
  query AllCollections {
    collections(first: 10) {
      edges {
        node {
          id
          handle
          title
          description
          updatedAt
        }
      }
    }
  }
`;

async function shopifyFetch<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN!;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!;

  const res = await fetch(`https://${domain}/api/2024-01/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, ...(variables ? { variables } : {}) }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(
      `Shopify Storefront API error: ${res.status} ${res.statusText}`,
    );
  }

  const json = await res.json();

  if (json.errors?.length) {
    throw new Error(`Shopify GraphQL error: ${json.errors[0].message}`);
  }

  return json.data as T;
}

// ========================
// PRODUCTS BY COLLECTION
// ========================

export interface ShopifyProductMetafield {
  namespace: string;
  key: string;
  value: string;
  type: string;
}

export interface ShopifyProductVariant {
  id: string;
  title: string;
  sku: string;
  price: { amount: string; currencyCode: string };
  availableForSale: boolean;
  quantityAvailable: number | null;
  selectedOptions: Array<{ name: string; value: string }>;
  image: { url: string; altText: string | null } | null;
}

export interface ShopifyProduct {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  sku: string;
  images: string[];
  basePrice: number;
  pricingEnabled: boolean;
  availableForSale: boolean;
  totalInventory: number | null;
  currencyCode: string;
  createdAt: string;
  updatedAt: string;
  metaTitle?: string;
  metaDescription?: string;
  metafields?: ShopifyProductMetafield[];
  variants?: ShopifyProductVariant[];
}

interface ProductsQueryResult {
  collection: {
    id: string;
    handle: string;
    title: string;
    products: {
      edges: Array<{
        node: {
          id: string;
          handle: string;
          title: string;
          description: string;
          availableForSale: boolean;
          totalInventory: number | null;
          priceRange: {
            minVariantPrice: { amount: string; currencyCode: string };
            maxVariantPrice: { amount: string; currencyCode: string };
          };
          featuredImage: { url: string; altText: string | null } | null;
        };
      }>;
    };
  } | null;
}

const PRODUCTS_BY_COLLECTION_QUERY = `
  query CollectionProducts($handle: String!) {
    collection(handle: $handle) {
      id
      handle
      title
      products(first: 250) {
        edges {
          node {
            id
            handle
            title
            description
            availableForSale
            totalInventory
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
              maxVariantPrice {
                amount
                currencyCode
              }
            }
            featuredImage {
              url
              altText
            }
          }
        }
      }
    }
  }
`;

type CollectionProducts = NonNullable<ProductsQueryResult['collection']>['products'];

/**
 * Fetch all products for a given collection handle from Shopify.
 * Server-side only — never import in a Client Component.
 */
export async function fetchShopifyProductsByCollection(
  collectionHandle: string,
): Promise<ShopifyProduct[]> {
  const data: ProductsQueryResult = await shopifyFetch<ProductsQueryResult>(
    PRODUCTS_BY_COLLECTION_QUERY,
    { handle: collectionHandle },
  );

  if (!data.collection) return [];

  const collectionId = data.collection.id;

  return data.collection.products.edges.map(({ node }) => ({
    id: node.id,
    name: node.title,
    slug: node.handle,
    categoryId: collectionId,
    description: node.description ?? '',
    sku: '',
    images: node.featuredImage ? [node.featuredImage.url] : [],
    basePrice: parseFloat(node.priceRange.minVariantPrice.amount),
    pricingEnabled: parseFloat(node.priceRange.minVariantPrice.amount) > 0,
    availableForSale: node.availableForSale,
    totalInventory: node.totalInventory,
    currencyCode: node.priceRange.minVariantPrice.currencyCode,
    createdAt: '',
    updatedAt: '',
  }));
}

// ========================
// SINGLE PRODUCT BY HANDLE
// ========================

interface ProductByHandleQueryResult {
  product: {
    id: string;
    handle: string;
    title: string;
    description: string;
    availableForSale: boolean;
    totalInventory: number | null;
    priceRange: {
      minVariantPrice: { amount: string; currencyCode: string };
    };
    metafields: Array<ShopifyProductMetafield | null>;
    variants: {
      nodes: Array<{
        id: string;
        title: string;
        sku: string;
        price: { amount: string; currencyCode: string };
        availableForSale: boolean;
        quantityAvailable: number | null;
        selectedOptions: Array<{ name: string; value: string }>;
        image: { url: string; altText: string | null } | null;
      }>;
    };
    seo: { title: string; description: string };
  } | null;
}

const PRODUCT_BY_HANDLE_QUERY = `
  query ProductByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      availableForSale
      totalInventory
      priceRange {
        minVariantPrice { amount currencyCode }
      }
      metafields(
        identifiers: [
          { namespace: "custom", key: "paint" }
          { namespace: "custom", key: "finish" }
          { namespace: "custom", key: "material" }
        ]
      ) {
        namespace
        key
        value
        type
      }
      variants(first: 50) {
        nodes {
          id
          title
          sku
          price { amount currencyCode }
          availableForSale
          quantityAvailable
          selectedOptions { name value }
          image { url altText }
        }
      }
      seo { title description }
    }
  }
`;

type ProductNode = NonNullable<ProductByHandleQueryResult['product']>;

function mapProductNode(node: ProductNode): ShopifyProduct {
  const variantNodes = node.variants.nodes;
  const images = Array.from(
    new Set(variantNodes.map((v) => v.image?.url).filter(Boolean) as string[])
  );
  return {
    id: node.id,
    name: node.title,
    slug: node.handle,
    categoryId: '',
    description: node.description ?? '',
    sku: variantNodes[0]?.sku ?? '',
    images,
    basePrice: parseFloat(node.priceRange.minVariantPrice.amount),
    pricingEnabled: parseFloat(node.priceRange.minVariantPrice.amount) > 0,
    availableForSale: node.availableForSale,
    totalInventory: node.totalInventory,
    currencyCode: node.priceRange.minVariantPrice.currencyCode,
    createdAt: '',
    updatedAt: '',
    metaTitle: node.seo.title || undefined,
    metaDescription: node.seo.description || undefined,
    metafields: node.metafields.filter((m): m is ShopifyProductMetafield => m !== null),
    variants: variantNodes,
  };
}

/**
 * Fetch a single product by handle from Shopify.
 * Server-side only — never import in a Client Component.
 */
export async function fetchShopifyProduct(handle: string): Promise<ShopifyProduct | null> {
  const data = await shopifyFetch<ProductByHandleQueryResult>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle },
  );
  return data.product ? mapProductNode(data.product) : null;
}

const PRODUCT_BY_ID_QUERY = `
  query ProductById($id: ID!) {
    product(id: $id) {
      id
      handle
      title
      description
      availableForSale
      totalInventory
      priceRange {
        minVariantPrice { amount currencyCode }
      }
      metafields(
        identifiers: [
          { namespace: "custom", key: "paint" }
          { namespace: "custom", key: "finish" }
          { namespace: "custom", key: "material" }
        ]
      ) {
        namespace
        key
        value
        type
      }
      variants(first: 50) {
        nodes {
          id
          title
          sku
          price { amount currencyCode }
          availableForSale
          quantityAvailable
          selectedOptions { name value }
          image { url altText }
        }
      }
      seo { title description }
    }
  }
`;

/**
 * Fetch a single product by Shopify GID (e.g. "gid://shopify/Product/123").
 * Server-side only — never import in a Client Component.
 */
export async function fetchShopifyProductById(id: string): Promise<ShopifyProduct | null> {
  const data = await shopifyFetch<ProductByHandleQueryResult>(
    PRODUCT_BY_ID_QUERY,
    { id },
  );
  return data.product ? mapProductNode(data.product) : null;
}

// ========================
// COLLECTIONS
// ========================

/**
 * Fetch all Shopify collections and map them to the app's Category shape.
 * Server-side only — never import in a Client Component.
 */
export async function fetchShopifyCategories(): Promise<ShopifyCategory[]> {
  const data = await shopifyFetch<CollectionsQueryResult>(COLLECTIONS_QUERY);

  return data.collections.edges.map(({ node }) => ({
    id: node.id,
    name: node.title,
    slug: node.handle,
    description: node.description ?? '',
    image: '',
    createdAt: node.updatedAt,
    updatedAt: node.updatedAt,
  }));
}


