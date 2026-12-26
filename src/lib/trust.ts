import type { TrustBreakdownFactor, TrustInputs, TrustScoreResult, VerificationTier } from '@/types';

/**
 * Transparent Pricora Trust Score formula (0–100).
 * Calculated strictly from observable signals — never hand-picked or sold.
 */
export function computeTrustScore(inputs: TrustInputs): TrustScoreResult {
  const branchScore = inputs.verifiedBranch ? 100 : 40;
  const reportsScore = Math.max(0, 100 - inputs.userReportsPenalty * 3.3);

  const factors: TrustBreakdownFactor[] = [
    { key: 'priceAccuracy', label: 'Price accuracy history', weight: '22%', score: inputs.priceAccuracy, note: 'Match between listed price and checkout price on spot checks' },
    { key: 'stockAccuracy', label: 'Stock accuracy', weight: '18%', score: inputs.stockAccuracy, note: 'Availability confirmed when shoppers click through' },
    { key: 'listingFreshness', label: 'Listing freshness', weight: '15%', score: inputs.listingFreshness, note: 'Share of listings refreshed within the 48-hour freshness window' },
    { key: 'warrantyClarity', label: 'Warranty clarity', weight: '15%', score: inputs.warrantyClarity, note: 'Clear separation of official agent vs seller warranty terms' },
    { key: 'deliveryReliability', label: 'Delivery reliability', weight: '12%', score: inputs.deliveryReliability, note: 'Transparent island-wide delivery fees and dispatch windows' },
    { key: 'verifiedBranch', label: 'Verified physical branch', weight: '10%', score: branchScore, note: inputs.verifiedBranch ? 'Physical showroom address recorded' : 'Online-only or marketplace presence' },
    { key: 'userReports', label: 'User reports & disputes', weight: '8%', score: Math.round(reportsScore), note: inputs.userReportsPenalty <= 2 ? 'Low unresolved shopper issue rate' : 'Some shopper reports under review' },
  ];

  const raw =
    inputs.priceAccuracy * 0.22 +
    inputs.stockAccuracy * 0.18 +
    inputs.listingFreshness * 0.15 +
    inputs.warrantyClarity * 0.15 +
    inputs.deliveryReliability * 0.12 +
    branchScore * 0.10 +
    reportsScore * 0.08;

  return { score: Math.round(Math.max(0, Math.min(100, raw))), factors };
}

export const tierMeta: Record<VerificationTier, { label: string; short: string; description: string }> = {
  listed: {
    label: 'Listed retailer',
    short: 'Listed',
    description: 'Publicly listed Sri Lankan retailer. Not an endorsed partner unless a signed agreement exists.',
  },
  verified: {
    label: 'Verified business',
    short: 'Verified',
    description: 'Business registration, domain ownership and showroom details reviewed.',
  },
  authorised: {
    label: 'Authorised reseller',
    short: 'Authorised',
    description: 'Brand-confirmed authorised reseller or service provider for selected brands.',
  },
};
