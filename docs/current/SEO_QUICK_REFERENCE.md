# SEO Quick Reference

## 🚀 Quick Setup (5 Minutes)

1. **Get Google Analytics ID**
   - Go to https://analytics.google.com/
   - Create property → Copy Measurement ID

2. **Add to `.env.local`**
   ```bash
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```

3. **Deploy to Production**
   - Analytics only works in production
   - Test in production environment

---

## 📝 Common Tasks

### Track Product View
```typescript
import { trackProductView } from '@/lib/analytics';

trackProductView({
  id: product.id,
  name: product.name,
  category: product.category,
  price: product.price
});
```

### Track Add to Cart
```typescript
import { trackAddToCart } from '@/lib/analytics';

trackAddToCart({
  id: product.id,
  name: product.name,
  category: product.category,
  price: product.price,
  quantity: 1
});
```

### Track Purchase
```typescript
import { trackPurchase } from '@/lib/analytics';

trackPurchase(
  orderId,
  items,
  totalValue,
  tax,
  shipping
);
```

### Add Structured Data
```typescript
import { StructuredData } from '@/components/StructuredData';
import { generateProductSchema } from '@/lib/seo-utils';

<StructuredData data={generateProductSchema(product)} />
```

### Add Page Metadata
```typescript
export const metadata: Metadata = {
  title: 'Page Title | UBS',
  description: 'Page description',
  openGraph: {
    title: 'Page Title',
    description: 'Description',
    url: 'https://uniquesys.com/page',
  },
};
```

---

## 🧪 Testing

1. **Structured Data**: https://search.google.com/test/rich-results
2. **Performance**: https://pagespeed.web.dev/
3. **Mobile**: https://search.google.com/test/mobile-friendly
4. **Lighthouse**: Chrome DevTools (F12) → Lighthouse tab

---

## 📊 Key Files

- `lib/analytics.ts` - Analytics functions
- `lib/seo-utils.ts` - SEO utilities
- `components/GoogleAnalytics.tsx` - GA component
- `app/layout.tsx` - Global SEO settings
- `.env.local` - Configuration

---

## ✅ SEO Checklist for New Pages

- [ ] Unique title (50-60 chars)
- [ ] Meta description (150-160 chars)
- [ ] Structured data (JSON-LD)
- [ ] Canonical URL
- [ ] Open Graph tags
- [ ] Alt text on images
- [ ] Heading hierarchy (h1 → h2 → h3)
- [ ] Internal links
- [ ] Mobile responsive
- [ ] Fast load time (<3s)
