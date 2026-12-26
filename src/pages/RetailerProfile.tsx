import { motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck, Building2, Clock, CreditCard, Flag, HelpCircle, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useRetailer, useRetailerProducts } from '@/hooks/queries';
import { computeTrustScore } from '@/lib/trust';
import { useApp } from '@/store/useApp';
import { trackEvent } from '@/lib/analytics';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Overlays';
import { Skeleton } from '@/components/ui/Glass';
import { EmptyState } from '@/components/ui/EmptyState';
import { SellerTierBadge, TrustFormulaDrawer, TrustRing } from '@/components/ui/TrustRing';
import { ProductCard } from '@/components/features/ProductCard';
import { RevealItem } from '@/components/ui/Reveal';
import type { SellerReport } from '@/types';
import { easeApple } from '@/lib/motion';

const outline = [[79.85, 9.8], [80.3, 9.75], [80.75, 9.4], [81.2, 8.6], [81.6, 7.9], [81.85, 7.2], [81.7, 6.5], [81.3, 6.1], [80.7, 5.95], [80.1, 6.0], [79.85, 6.7], [79.8, 7.5], [79.85, 8.2], [80.05, 8.8], [79.7, 9.2]];
const W = 280, H = 400;
const px = (lng: number) => ((lng - 79.5) / 2.5) * W;
const py = (lat: number) => ((10 - lat) / 4.2) * H;
const mapPath = outline.map(([lng, lat], i) => `${i ? 'L' : 'M'}${px(lng).toFixed(1)} ${py(lat).toFixed(1)}`).join(' ') + 'Z';

export default function RetailerProfile() {
  const { slug = '' } = useParams();
  const { data: retailer, isLoading } = useRetailer(slug);
  const { data: listedProducts = [] } = useRetailerProducts(retailer?.id ?? '');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [issueType, setIssueType] = useState<SellerReport['issueType']>('wrong_price');
  const [details, setDetails] = useState('');
  const addReport = useApp((s) => s.addSellerReport);
  const push = useApp((s) => s.pushToast);

  if (isLoading) return <div className="wrap pt-28"><Skeleton className="h-96 rounded-[36px]" /></div>;
  if (!retailer) return <EmptyState title="Seller not found" body="This retailer profile does not exist." action={<Button to="/retailers">Browse sellers</Button>} />;

  const trust = computeTrustScore(retailer.trustInputs);

  const submitReport = (e: React.FormEvent) => {
    e.preventDefault();
    addReport({ retailerId: retailer.id, retailerName: retailer.name, issueType, details: details.trim() });
    trackEvent('seller_report', `${retailer.name} · ${issueType}`);
    setReportOpen(false);
    setDetails('');
    push({ title: 'Report submitted', body: `Logged for review on ${retailer.name}. Thank you for keeping prices accurate.`, tone: 'success' });
  };

  return (
    <div className="wrap pb-32 pt-24">
      <nav aria-label="Breadcrumb" className="mb-6 text-[14px] text-fg3">
        <Link to="/retailers" className="hover:text-fg">Sellers</Link> / <span className="text-fg2">{retailer.name}</span>
      </nav>

      {/* Banner + Hero Card */}
      <div className="glass relative overflow-hidden rounded-[36px] p-7 md:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-[110px]"
          style={{ background: retailer.accentColor, opacity: 0.25 }}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-4">
              <span
                className="grid h-16 w-16 place-items-center rounded-3xl bg-[var(--bg-elevated)] text-[22px] font-semibold ring-1 ring-[var(--border)]"
                style={{ color: retailer.accentColor }}
              >
                {retailer.logo}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[clamp(1.75rem,4vw,2.75rem)] font-semibold tracking-[-0.035em] leading-none">{retailer.name}</h1>
                  <SellerTierBadge tier={retailer.verificationTier} hasSignedAgreement={retailer.hasSignedAgreement} isMarketplace={retailer.isMarketplace} />
                </div>
                <p className="mt-2 text-[15px] text-fg2">
                  {retailer.headOffice}{retailer.yearEstablished ? ` · Est. ${retailer.yearEstablished}` : ''} · {retailer.focus}
                </p>
              </div>
            </div>
            <p className="mt-6 text-[16px] text-fg2 leading-relaxed">{retailer.description}</p>
            <p className="mt-3 text-[13px] text-fg3">{retailer.notes}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={retailer.website} icon={<ArrowUpRight size={18} strokeWidth={1.5} />}>Visit {retailer.website.replace(/^https?:\/\/(www\.)?/, '')}</Button>
              <Button to={`/seller-portal?claim=${encodeURIComponent(retailer.name)}`} variant="secondary" icon={<Building2 size={17} strokeWidth={1.5} />}>Claim this store</Button>
              <Button variant="ghost" onClick={() => setReportOpen(true)} icon={<Flag size={16} strokeWidth={1.5} />}>Report a problem</Button>
            </div>
          </div>

          <div className="glass flex flex-col items-center rounded-[28px] p-6 text-center min-w-[220px]">
            <TrustRing score={trust.score} size={84} stroke={6} />
            <p className="mt-3 text-[15px] font-semibold">Pricora Trust Score</p>
            <p className="mt-0.5 text-[12px] text-fg3">Computed from 7 signals</p>
            <button onClick={() => setFormulaOpen(true)} className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-fg2 underline-offset-4 hover:text-fg hover:underline">
              <HelpCircle size={14} strokeWidth={1.5} /> How we score
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative mt-10 grid grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-4">
          {[
            ['Tracked listings', `${listedProducts.length} models`],
            ['Integration', retailer.integrationType.replace('_', ' ')],
            ['Branches mapped', retailer.physicalShops.length ? `${retailer.physicalShops.length} locations` : 'Online marketplace'],
            ['Partnership status', retailer.hasSignedAgreement ? 'Signed agreement' : 'Listed retailer (independent)'],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-[12px] text-fg3">{k}</p>
              <p className="mt-1 text-[15px] font-semibold capitalize">{v}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Policies + Contact + Branch Map */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <RevealItem>
            <div className="glass rounded-[32px] p-7">
              <h2 className="h-card flex items-center gap-2"><ShieldCheck size={20} strokeWidth={1.5} /> Warranty breakdown</h2>
              <dl className="mt-5 space-y-4">
                {[
                  ['Official agent warranty', retailer.warrantyBreakdown.official],
                  ['Seller warranty', retailer.warrantyBreakdown.seller],
                  ['No warranty / checking', retailer.warrantyBreakdown.none],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl border border-line bg-surface p-4">
                    <dt className="text-[13px] font-semibold text-fg">{k}</dt>
                    <dd className="mt-1 text-[14px] text-fg2">{v}</dd>
                  </div>
                ))}
              </dl>
              {retailer.authorisedBrandNotes.length > 0 && (
                <div className="mt-5 rounded-2xl border border-info/25 bg-info/[0.06] p-4 text-[13px] text-fg2">
                  <p className="mb-1 flex items-center gap-1.5 font-semibold text-info"><BadgeCheck size={15} strokeWidth={1.5} /> Brand authorisation notes</p>
                  {retailer.authorisedBrandNotes.map((n) => <p key={n}>{n}</p>)}
                </div>
              )}
            </div>
          </RevealItem>

          <RevealItem>
            <div className="glass grid gap-6 rounded-[32px] p-7 sm:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 text-[16px] font-semibold"><Truck size={18} strokeWidth={1.5} /> Delivery & returns</h3>
                <p className="mt-2 text-[14px] text-fg2">{retailer.deliveryInfo}</p>
                <p className="mt-3 text-[14px] text-fg3">{retailer.returnPolicy}</p>
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-[16px] font-semibold"><CreditCard size={18} strokeWidth={1.5} /> Payment & installments</h3>
                <ul className="mt-2 space-y-1.5 text-[14px] text-fg2">
                  {retailer.paymentOptions.map((o) => <li key={o}>· {o}</li>)}
                </ul>
              </div>
            </div>
          </RevealItem>

          <RevealItem>
            <div className="glass rounded-[32px] p-7">
              <h3 className="text-[16px] font-semibold">Categories & brands stocked</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {retailer.categories.map((c) => (
                  <Link key={c} to={`/search?category=${c}`} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] capitalize text-fg2 hover:text-fg">{c}</Link>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {retailer.brands.map((b) => (
                  <span key={b} className="rounded-full bg-[var(--surface-strong)] px-3 py-1 text-[13px] text-fg">{b}</span>
                ))}
              </div>
            </div>
          </RevealItem>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-[32px] p-7">
            <h2 className="h-card mb-4">Contact & hours</h2>
            <ul className="space-y-3 text-[14px] text-fg2">
              <li className="flex items-start gap-3"><Phone size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-fg3" /><span>Phone: {retailer.contact.phone}{retailer.contact.whatsapp ? ` · WhatsApp: ${retailer.contact.whatsapp}` : ''}</span></li>
              <li className="flex items-start gap-3"><MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-fg3" /><span>{retailer.contact.address}</span></li>
              <li className="flex items-start gap-3"><Clock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-fg3" /><span>{retailer.contact.hours}</span></li>
            </ul>
            <p className="mt-4 text-[12px] text-fg3">Verify contact details and branch opening hours directly on {retailer.website.replace(/^https?:\/\/(www\.)?/, '')} before visiting.</p>
          </div>

          <div className="glass rounded-[32px] p-6">
            <h2 className="h-card mb-4">Branch map</h2>
            <div className="rounded-[24px] bg-[var(--bg-elevated)] p-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-[280px] w-full" role="img" aria-label={`${retailer.name} branches in Sri Lanka`}>
                <path d={mapPath} fill="var(--surface-strong)" stroke="var(--text-tertiary)" strokeWidth="1.2" />
                {retailer.physicalShops.map((s) => (
                  <g key={s.name} transform={`translate(${px(s.lng)} ${py(s.lat)})`}>
                    <motion.circle r={12} fill={retailer.accentColor} opacity=".28" animate={{ r: [9, 16, 9] }} transition={{ duration: 2.8, repeat: Infinity }} />
                    <circle r={5} fill={retailer.accentColor} stroke="#fff" strokeWidth="1.5" />
                  </g>
                ))}
              </svg>
            </div>
            {retailer.physicalShops.length > 0 ? (
              <ul className="mt-4 space-y-2 text-[14px]">
                {retailer.physicalShops.map((s) => (
                  <li key={s.name} className="rounded-xl bg-surface px-3.5 py-2.5">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-[12px] text-fg3">{s.city} · {s.address}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-[14px] text-fg2">Online marketplace — no single physical retail showroom.</p>
            )}
          </div>

          <div className="glass rounded-[32px] p-6">
            <h3 className="text-[16px] font-semibold">Trust score breakdown</h3>
            <ul className="mt-4 space-y-3">
              {trust.factors.slice(0, 5).map((f) => (
                <li key={f.key}>
                  <div className="mb-1 flex justify-between text-[13px]"><span className="text-fg2">{f.label}</span><span className="tnum">{f.score}</span></div>
                  <div className="h-1.5 rounded-full bg-[var(--surface-strong)]"><motion.div className="bg-accent-grad h-full origin-left rounded-full" initial={{ scaleX: 0 }} whileInView={{ scaleX: f.score / 100 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeApple }} style={{ width: '100%' }} /></div>
                </li>
              ))}
            </ul>
            <button onClick={() => setFormulaOpen(true)} className="mt-4 text-[13px] text-fg2 underline-offset-4 hover:text-fg hover:underline">See full 7-factor formula →</button>
          </div>
        </div>
      </div>

      {/* Products from this retailer */}
      {listedProducts.length > 0 && (
        <section className="mt-24">
          <h2 className="h-section">Sample tracked listings at {retailer.name}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {listedProducts.slice(0, 8).map((p, i) => <ProductCard key={p.product.id} item={p} index={i} />)}
          </div>
        </section>
      )}

      <TrustFormulaDrawer open={formulaOpen} onClose={() => setFormulaOpen(false)} retailer={retailer} />

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={`Report a problem with ${retailer.name}`}>
        <h2 className="h-card mb-1">Report a problem</h2>
        <p className="mb-5 text-[14px] text-fg2">Help keep {retailer.name} listings honest. Reports feed into trust review.</p>
        <form onSubmit={submitReport} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] text-fg2">Issue type</span>
            <select value={issueType} onChange={(e) => setIssueType(e.target.value as SellerReport['issueType'])} className="h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] outline-none">
              <option value="wrong_price">Listed price did not match checkout</option>
              <option value="out_of_stock">Item advertised in stock was unavailable</option>
              <option value="warranty_mismatch">Warranty terms did not match listing</option>
              <option value="counterfeit_concern">Authenticity / seal concern</option>
              <option value="other">Other issue</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] text-fg2">Details</span>
            <textarea value={details} onChange={(e) => setDetails(e.target.value)} required rows={4} placeholder="Product model, date, and what differed…" className="w-full rounded-2xl border border-line bg-surface p-4 text-[15px] outline-none placeholder:text-fg3 focus:border-[var(--accent-a)]" />
          </label>
          <Button type="submit" size="lg" className="w-full">Submit report</Button>
        </form>
      </Modal>
    </div>
  );
}
