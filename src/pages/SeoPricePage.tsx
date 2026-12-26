import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useProductBySeoSlug } from '@/hooks/queries';
import { brandConfig } from '@/config/brand.config';
import { formatLkr } from '@/lib/format';
import { Skeleton } from '@/components/ui/Glass';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import Product from './Product';

/**
 * Programmatic SEO landing page for patterns like:
 * /price/iphone-18-pro-max-256gb-price-in-sri-lanka
 */
export default function SeoPricePage() {
  const { slug = '' } = useParams();
  const { data: productSummary, isLoading } = useProductBySeoSlug(slug);

  useEffect(() => {
    if (!productSummary) return;
    const p = productSummary.product;
    const title = `${p.brand} ${p.name} ${p.storage ?? ''} price in ${brandConfig.country} — From ${formatLkr(productSummary.lowestPriceLkr)} | ${brandConfig.name}`;
    document.title = title;
    const desc = `Compare ${p.brand} ${p.name} ${p.storage ?? ''} (${p.model}) prices across ${productSummary.storeCount} Sri Lankan electronics sellers. Track 12-month price history, warranty terms and genuine deals on ${brandConfig.name}.`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', desc);
  }, [productSummary]);

  if (isLoading) return <div className="wrap pt-28"><Skeleton className="h-[520px] rounded-[36px]" /></div>;
  if (!productSummary) {
    return (
      <EmptyState
        title="Price guide not found"
        body={`We could not match “${slug}” to a tracked model in ${brandConfig.country}.`}
        action={<Button to="/search">Search all models</Button>}
      />
    );
  }

  return <Product overrideId={productSummary.product.id} />;
}
