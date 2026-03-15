// Google Analytics utilities for tracking events and page views

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

// Type definitions for GA events
export interface GAEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
}

// Initialize Google Analytics
export const initGA = () => {
  if (typeof window === 'undefined') return;
  
  if (GA_MEASUREMENT_ID && window.gtag) {
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: window.location.pathname,
    });
  }
};

// Track page views
export const pageview = (url: string) => {
  if (typeof window === 'undefined') return;
  
  if (GA_MEASUREMENT_ID && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
    });
  }
};

// Track events
export const event = ({ action, category, label, value }: GAEvent) => {
  if (typeof window === 'undefined') return;
  
  if (window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

// E-commerce tracking
export const trackProductView = (product: {
  id: string;
  name: string;
  category: string;
  price: number;
}) => {
  event({
    action: 'view_item',
    category: 'ecommerce',
    label: product.name,
    value: product.price,
  });
  
  if (window.gtag) {
    window.gtag('event', 'view_item', {
      currency: 'USD',
      value: product.price,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.category,
          price: product.price,
        },
      ],
    });
  }
};

export const trackAddToCart = (product: {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
}) => {
  event({
    action: 'add_to_cart',
    category: 'ecommerce',
    label: product.name,
    value: product.price * product.quantity,
  });
  
  if (window.gtag) {
    window.gtag('event', 'add_to_cart', {
      currency: 'USD',
      value: product.price * product.quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.category,
          price: product.price,
          quantity: product.quantity,
        },
      ],
    });
  }
};

export const trackRemoveFromCart = (product: {
  id: string;
  name: string;
  price: number;
  quantity: number;
}) => {
  if (window.gtag) {
    window.gtag('event', 'remove_from_cart', {
      currency: 'USD',
      value: product.price * product.quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          quantity: product.quantity,
        },
      ],
    });
  }
};

export const trackBeginCheckout = (items: Array<{
  id: string;
  name: string;
  price: number;
  quantity: number;
}>, totalValue: number) => {
  if (window.gtag) {
    window.gtag('event', 'begin_checkout', {
      currency: 'USD',
      value: totalValue,
      items: items.map(item => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    });
  }
};

export const trackPurchase = (
  transactionId: string,
  items: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    quantity: number;
  }>,
  totalValue: number,
  tax: number = 0,
  shipping: number = 0
) => {
  if (window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: transactionId,
      currency: 'USD',
      value: totalValue,
      tax: tax,
      shipping: shipping,
      items: items.map(item => ({
        item_id: item.id,
        item_name: item.name,
        item_category: item.category,
        price: item.price,
        quantity: item.quantity,
      })),
    });
  }
};

export const trackSearch = (searchTerm: string) => {
  event({
    action: 'search',
    category: 'engagement',
    label: searchTerm,
  });
  
  if (window.gtag) {
    window.gtag('event', 'search', {
      search_term: searchTerm,
    });
  }
};

export const trackDownload = (fileName: string, fileType: string) => {
  event({
    action: 'file_download',
    category: 'engagement',
    label: `${fileName} (${fileType})`,
  });
};

export const track3DModelInteraction = (productName: string) => {
  event({
    action: '3d_model_interaction',
    category: 'engagement',
    label: productName,
  });
};

export const trackFormSubmit = (formName: string) => {
  event({
    action: 'form_submit',
    category: 'conversion',
    label: formName,
  });
};

export const trackOutboundLink = (url: string, label: string) => {
  event({
    action: 'outbound_click',
    category: 'engagement',
    label: `${label} - ${url}`,
  });
};

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js',
      targetId: string | Date,
      config?: Record<string, any>
    ) => void;
    dataLayer: Array<any>;
  }
}
