import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, Download, Image as ImageIcon, Plus, ShieldCheck, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAdmin, useRetailers } from '@/hooks/queries';
import { CountUp } from '@/components/ui/PriceTag';
import { Skeleton } from '@/components/ui/Glass';
import { IllustrativeLabel } from '@/components/ui/Pills';
import { RevealItem } from '@/components/ui/Reveal';
import { Tabs } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { SellerTierBadge } from '@/components/ui/TrustRing';
import { getAllImageAssets, getMissingMediaVariants, subscribeImages, updateImageLicence, upsertManualImageAsset } from '@/services/imageProvider';
import { getAnalyticsEvents, subscribeAnalytics } from '@/lib/analytics';
import { useApp } from '@/store/useApp';
import { products } from '@/data/seed';
import { computeTrustScore } from '@/lib/trust';
import { formatLkr, timeAgo, cn } from '@/lib/format';
import type { ImageAngle, ImageSourceType, IntegrationType, Retailer } from '@/types';

const statusStyle = { healthy: 'text-success bg-success/10', degraded: 'text-warning bg-warning/10', paused: 'text-fg3 bg-surface' } as const;
const tip = { contentStyle: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 16, color: 'var(--text)' }, cursor: { stroke: 'var(--text-tertiary)', strokeDasharray: '3 4' } };

export default function Admin() {
  const { data, refetch } = useAdmin();
  const { data: retailers = [], refetch: refetchRetailers } = useRetailers();
  const [tab, setTab] = useState<'health' | 'images' | 'retailers' | 'matching' | 'revenue'>('health');
  const [, setImgTick] = useState(0);
  const [events, setEvents] = useState(getAnalyticsEvents);

  // Manual licensed image upload state
  const [upModel, setUpModel] = useState(products[0].modelKey);
  const [upColor, setUpColor] = useState(products[0].availableColors[0].colourKey);
  const [upAngle, setUpAngle] = useState<ImageAngle>('hero');
  const [upSource, setUpSource] = useState<ImageSourceType>('official_press');
  const [upAttrib, setUpAttrib] = useState('Official Apple Newsroom Press Kit');
  const [upPreview, setUpPreview] = useState('');

  // Quick add retailer state
  const [newName, setNewName] = useState('');
  const [newWebsite, setNewWebsite] = useState('');
  const [newFocus, setNewFocus] = useState('');
  const [newCity, setNewCity] = useState('Colombo, Sri Lanka');
  const [newIntegration, setNewIntegration] = useState<IntegrationType>('seller_portal');

  const addCustomRetailer = useApp((s) => s.addCustomRetailer);
  const setMatchDecision = useApp((s) => s.setMatchDecision);
  const reports = useApp((s) => s.sellerReports);
  const alerts = useApp((s) => s.alerts);
  const push = useApp((s) => s.pushToast);

  useEffect(() => subscribeImages(() => setImgTick((n) => n + 1)), []);
  useEffect(() => subscribeAnalytics(setEvents), []);

  const allAssets = getAllImageAssets();
  const missingVariants = getMissingMediaVariants();
  const selectedProd = products.find((p) => p.modelKey === upModel) ?? products[0];

  const onImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUpPreview(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  };

  const uploadAndApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upPreview) {
      push({ title: 'Select an image file first', body: 'Upload an official press PNG/WebP/JPG you hold rights to.' });
      return;
    }
    const colorObj = selectedProd.availableColors.find((c) => c.colourKey === upColor) ?? selectedProd.availableColors[0];
    upsertManualImageAsset({
      sourceUrl: upPreview,
      sourceType: upSource,
      licenceStatus: 'approved',
      attribution: upAttrib,
      width: 1600,
      height: 1600,
      modelKey: upModel,
      colourKey: colorObj.colourKey,
      angle: upAngle,
      angleLabel: upAngle === 'hero' ? 'Front hero' : upAngle,
      dominantColor: colorObj.glowHex,
      responsiveWidths: [320, 640, 960, 1600],
    });
    setUpPreview('');
    push({ title: 'Licensed image approved', body: `Live immediately for ${selectedProd.name} (${colorObj.name}).`, tone: 'success' });
  };

  const addRetailer = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const trustInputs = { priceAccuracy: 88, stockAccuracy: 86, listingFreshness: 90, warrantyClarity: 88, deliveryReliability: 87, verifiedBranch: true, userReportsPenalty: 0 };
    const r: Retailer = {
      id: slug,
      slug,
      name: newName,
      logo: newName.slice(0, 2).toUpperCase(),
      accentColor: '#7C5CFF',
      focus: newFocus || 'Consumer electronics',
      description: `${newName} — added via Admin Console.`,
      notes: 'Added via Admin Console; verify legal details before publishing.',
      headOffice: newCity,
      website: newWebsite,
      isMarketplace: false,
      verificationTier: 'listed',
      hasSignedAgreement: false,
      integrationType: newIntegration,
      imagePermission: 'pending',
      categories: ['phones', 'laptops', 'accessories'],
      brands: ['Apple', 'Samsung'],
      authorisedBrandNotes: [],
      warrantyPolicy: 'Confirm warranty terms on seller website.',
      warrantyBreakdown: { official: 'Where applicable.', seller: 'Store warranty per SKU.', none: 'Accessories.' },
      returnPolicy: 'Per store policy.',
      deliveryInfo: 'Island-wide delivery.',
      paymentOptions: ['Cash on delivery', 'Card'],
      contact: { phone: 'Verify on website', address: newCity, hours: 'Mon–Sat 10:00 AM – 7:00 PM' },
      trustInputs,
      reliabilityScore: computeTrustScore(trustInputs).score,
      physicalShops: [{ name: `${newName} Main`, city: newCity, address: newCity, lat: 6.912, lng: 79.855 }],
      featured: false,
    };
    addCustomRetailer(r);
    refetchRetailers();
    setNewName(''); setNewWebsite(''); setNewFocus('');
    push({ title: 'Retailer added', body: `${r.name} is now live in the Seller Directory as Listed retailer.`, tone: 'success' });
  };

  const exportAnalytics = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), events, reportsCount: reports.length, activeAlerts: alerts.length }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pricora-analytics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    push({ title: 'Analytics exported', body: 'Downloaded JSON report.', tone: 'success' });
  };

  const field = 'h-11 w-full rounded-2xl border border-line bg-surface px-4 text-[14px] outline-none placeholder:text-fg3 focus:border-[var(--accent-a)]';

  return (
    <div className="wrap pb-32 pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">Commercial Admin Console</p>
          <h1 className="h-section">Operations, licensing & revenue.</h1>
          <p className="mt-2 max-w-2xl text-fg2">Manage Sri Lankan sellers, approve licensed product imagery, review variant matches and export analytics. <IllustrativeLabel className="inline" /></p>
        </div>
        <Button variant="secondary" onClick={exportAnalytics} icon={<Download size={16} strokeWidth={1.5} />}>Export analytics JSON</Button>
      </div>

      <div className="mt-8 overflow-x-auto pb-1">
        <Tabs
          layoutId="admin-tabs"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'health', label: 'Crawl health' },
            { id: 'images', label: `Image approvals (${missingVariants.length})` },
            { id: 'retailers', label: `Retailers (${retailers.length})` },
            { id: 'matching', label: `Match queue (${data?.totals.pendingMatches ?? 0})` },
            { id: 'revenue', label: 'Revenue & logs' },
          ]}
        />
      </div>

      {tab === 'health' && (
        !data ? <Skeleton className="mt-8 h-96 rounded-[32px]" /> : (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[
                ['Listings tracked', data.totals.listings, (n: number) => Math.round(n).toLocaleString('en-US')],
                ['Catalog models', data.totals.products, (n: number) => Math.round(n).toString()],
                ['Match confidence', data.totals.avgMatchConfidence, (n: number) => `${Math.round(n)}%`],
                ['Avg error rate', data.totals.avgErrorRate, (n: number) => `${n.toFixed(1)}%`],
                ['Missing media variants', missingVariants.length, (n: number) => Math.round(n).toString()],
              ].map(([l, v, f]) => (
                <RevealItem key={l as string}>
                  <div className="glass rounded-[24px] p-5">
                    <p className="text-[12px] text-fg3">{l as string}</p>
                    <p className="price mt-1 text-[clamp(1.5rem,3vw,2.25rem)]"><CountUp to={v as number} format={f as (n: number) => string} /></p>
                  </div>
                </RevealItem>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <div className="glass rounded-[32px] p-6">
                <h2 className="h-card mb-5">Listings synced, last 24 hours</h2>
                <div className="h-64" role="img" aria-label="Area chart of listings synced per hour">
                  <ResponsiveContainer width="100%" height="100%"><AreaChart data={data.throughput}>
                    <defs><linearGradient id="adm" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7C5CFF" stopOpacity=".4" /><stop offset="1" stopColor="#2DD4FF" stopOpacity="0" /></linearGradient></defs>
                    <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="2 6" />
                    <XAxis dataKey="t" tickLine={false} axisLine={false} interval={3} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                    <YAxis hide /><Tooltip {...tip} />
                    <Area type="monotone" dataKey="listings" stroke="#7C5CFF" strokeWidth={2.5} fill="url(#adm)" animationDuration={1200} />
                  </AreaChart></ResponsiveContainer>
                </div>
              </div>
              <div className="glass rounded-[32px] p-6">
                <h2 className="h-card mb-5">Adapter errors per hour</h2>
                <div className="h-64" role="img" aria-label="Bar chart of errors per hour">
                  <ResponsiveContainer width="100%" height="100%"><BarChart data={data.throughput}>
                    <XAxis dataKey="t" tickLine={false} axisLine={false} interval={5} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                    <YAxis hide /><Tooltip {...tip} cursor={{ fill: 'var(--surface)' }} />
                    <Bar dataKey="errors" fill="#FF453A" radius={[6, 6, 0, 0]} animationDuration={1000} />
                  </BarChart></ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <div className="glass overflow-x-auto rounded-[32px] p-6">
                <h2 className="h-card mb-5">Retailer adapter status</h2>
                <table className="w-full min-w-[620px] text-left text-[14px]">
                  <thead className="text-[12px] text-fg3"><tr><th className="pb-3 font-medium">Seller</th><th className="pb-3 font-medium">Adapter</th><th className="pb-3 font-medium">Status</th><th className="pb-3 text-right font-medium">Listings</th><th className="pb-3 text-right font-medium">Match</th><th className="pb-3 text-right font-medium">Errors</th><th className="pb-3 text-right font-medium">Last sync</th></tr></thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {data.crawls.map((c) => (
                      <tr key={c.retailerId}>
                        <td className="py-3 font-medium">{c.retailer}</td>
                        <td className="text-fg2 capitalize">{c.integrationType.replace('_', ' ')}</td>
                        <td><span className={cn('rounded-full px-2.5 py-1 text-[12px] font-medium capitalize', statusStyle[c.status])}>{c.status}</span></td>
                        <td className="text-right tnum">{c.listings.toLocaleString('en-US')}</td>
                        <td className="text-right tnum">{c.matchConfidence}%</td>
                        <td className="text-right"><span className={cn('tnum', c.errorRate > 3 ? 'text-warning' : 'text-fg2')}>{c.errorRate}%</span></td>
                        <td className="text-right text-fg3">{timeAgo(c.lastRun)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="glass rounded-[32px] p-6">
                <h2 className="h-card mb-5">Price-change feed</h2>
                <ul className="space-y-4">
                  {data.feed.map((f, i) => {
                    const down = f.to < f.from;
                    return (
                      <motion.li key={f.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-3">
                        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full', down ? 'bg-success/12 text-success' : 'bg-warning/12 text-warning')}>{down ? <ArrowDownRight size={17} strokeWidth={1.5} /> : <ArrowUpRight size={17} strokeWidth={1.5} />}</span>
                        <span className="min-w-0 flex-1 text-[14px]"><span className="block truncate font-medium">{f.productName}</span><span className="text-fg3">{f.retailer} · {timeAgo(f.at)}</span></span>
                        <span className="text-right text-[13px] tnum"><span className="block text-fg3 line-through">{formatLkr(f.from)}</span><span className="price text-[14px]">{formatLkr(f.to)}</span></span>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        )
      )}

      {tab === 'images' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <form onSubmit={uploadAndApprove} className="glass space-y-4 rounded-[32px] p-7">
            <h2 className="h-card flex items-center gap-2"><ImageIcon size={20} strokeWidth={1.5} /> Upload licensed press image</h2>
            <p className="text-[13px] text-fg2">Only images with <code className="text-fg">licenceStatus = approved</code> render in the UI. Upload official press-kit assets you hold rights to.</p>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Product model (generation-strict)</span>
              <select value={upModel} onChange={(e) => { setUpModel(e.target.value); const p = products.find((x) => x.modelKey === e.target.value); if (p) setUpColor(p.availableColors[0].colourKey); }} className={field}>
                {[...new Map(products.map((p) => [p.modelKey, p])).values()].map((p) => <option key={p.modelKey} value={p.modelKey}>{p.brand} {p.name} ({p.model})</option>)}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="mb-1 block text-[12px] text-fg3">Colour variant</span>
                <select value={upColor} onChange={(e) => setUpColor(e.target.value)} className={field}>
                  {selectedProd.availableColors.map((c) => <option key={c.colourKey} value={c.colourKey}>{c.name}</option>)}
                </select>
              </label>
              <label className="block"><span className="mb-1 block text-[12px] text-fg3">Gallery angle</span>
                <select value={upAngle} onChange={(e) => setUpAngle(e.target.value as ImageAngle)} className={field}>
                  <option value="hero">Front hero</option><option value="back">Rear finish</option><option value="side">Side profile</option><option value="camera">Camera & detail</option><option value="angle">Three-quarter</option>
                </select>
              </label>
            </div>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Source type</span>
              <select value={upSource} onChange={(e) => setUpSource(e.target.value as ImageSourceType)} className={field}>
                <option value="official_press">1. Official manufacturer press kit</option>
                <option value="retailer_permitted">2. Retailer-supplied (written permission)</option>
                <option value="licensed_api">3. Licensed product-data API</option>
                <option value="manual_upload">4. Manual upload (owner rights)</option>
              </select>
            </label>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Attribution & licence record</span>
              <input value={upAttrib} onChange={(e) => setUpAttrib(e.target.value)} required className={field} />
            </label>
            <label className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-4 text-[14px] text-fg2 hover:border-[var(--accent-b)]">
              <Upload size={16} strokeWidth={1.5} /> {upPreview ? 'Image loaded — ready to approve' : 'Choose transparent PNG / WebP / JPG'}
              <input type="file" accept="image/*" className="hidden" onChange={onImageFile} />
            </label>
            {upPreview && <img src={upPreview} alt="Upload preview" className="mx-auto h-36 rounded-2xl object-contain bg-[var(--bg-elevated)] p-2" />}
            <Button type="submit" className="w-full" icon={<ShieldCheck size={17} strokeWidth={1.5} />}>Upload & approve licence</Button>
          </form>

          <div className="glass rounded-[32px] p-7">
            <h2 className="h-card mb-2">Image licence registry & missing-media flags</h2>
            <p className="mb-5 text-[13px] text-fg2">{missingVariants.length} model/colour variants currently show the branded “Image coming soon” state until approved press media is uploaded.</p>
            <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
              {allAssets.filter((a) => a.angle === 'hero').slice(0, 30).map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-[13px]">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{a.modelKey} · <span className="capitalize text-fg2">{a.colourKey.replace(/-/g, ' ')}</span></p>
                    <p className="truncate text-[12px] text-fg3">{a.sourceType} · {a.attribution}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize', a.licenceStatus === 'approved' ? 'bg-success/15 text-success' : a.licenceStatus === 'rejected' ? 'bg-danger/15 text-danger' : 'bg-warning/15 text-warning')}>
                      {a.licenceStatus}
                    </span>
                    <button onClick={() => updateImageLicence(a.id, 'rejected')} title="Reject licence" className="grid h-8 w-8 place-items-center rounded-full bg-surface text-fg3 hover:text-danger"><X size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'retailers' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <form onSubmit={addRetailer} className="glass space-y-4 rounded-[32px] p-7">
            <h2 className="h-card flex items-center gap-2"><Plus size={20} strokeWidth={1.5} /> Add Sri Lankan retailer</h2>
            <p className="text-[13px] text-fg2">New sellers start as “Listed retailer” until business documents or a partnership agreement are signed.</p>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Retailer name</span><input value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="e.g. Nanotek Computer Solutions" className={field} /></label>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Website</span><input value={newWebsite} onChange={(e) => setNewWebsite(e.target.value)} required type="url" placeholder="https://www.nanotek.lk" className={field} /></label>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Focus categories</span><input value={newFocus} onChange={(e) => setNewFocus(e.target.value)} required placeholder="PC components, gaming laptops, monitors" className={field} /></label>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Head office</span><input value={newCity} onChange={(e) => setNewCity(e.target.value)} required className={field} /></label>
            <label className="block"><span className="mb-1 block text-[12px] text-fg3">Data integration</span>
              <select value={newIntegration} onChange={(e) => setNewIntegration(e.target.value as IntegrationType)} className={field}>
                <option value="official_feed">Official partnership feed</option>
                <option value="affiliate_feed">Affiliate network feed</option>
                <option value="permitted_crawl">Permitted public collection</option>
                <option value="seller_portal">Seller Portal self-service</option>
              </select>
            </label>
            <Button type="submit" className="w-full">Add to directory</Button>
          </form>

          <div className="glass overflow-x-auto rounded-[32px] p-7">
            <h2 className="h-card mb-4">Registered sellers ({retailers.length})</h2>
            <table className="w-full min-w-[520px] text-left text-[14px]">
              <thead className="text-[12px] text-fg3"><tr><th className="pb-3 font-medium">Seller</th><th className="pb-3 font-medium">Tier</th><th className="pb-3 font-medium">Adapter</th><th className="pb-3 text-right font-medium">Trust</th></tr></thead>
              <tbody className="divide-y divide-[var(--border)]">
                {retailers.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 font-medium">{r.name}<span className="block text-[12px] text-fg3">{r.website}</span></td>
                    <td><SellerTierBadge tier={r.verificationTier} hasSignedAgreement={r.hasSignedAgreement} isMarketplace={r.isMarketplace} /></td>
                    <td className="capitalize text-fg2">{r.integrationType.replace('_', ' ')}</td>
                    <td className="text-right price">{r.reliabilityScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'matching' && (
        <div className="mt-8 glass rounded-[32px] p-7">
          <h2 className="h-card mb-2">Product matching review queue</h2>
          <p className="mb-6 text-[14px] text-fg2">Low-confidence or ambiguous feed titles are held here so different storage sizes, generations or warranty types never merge incorrectly.</p>
          <ul className="space-y-3">
            {data?.matchQueue.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium">{m.rawTitle}</p>
                  <p className="mt-1 text-[13px] text-fg2">{m.retailerName} → <strong className="text-fg">{m.proposedProductName}</strong> ({m.confidence}% confidence)</p>
                  <p className="mt-0.5 text-[12px] text-fg3">{m.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  {m.status === 'pending' ? (
                    <>
                      <Button size="sm" onClick={() => { setMatchDecision(m.id, 'approved'); refetch(); push({ title: 'Match approved', tone: 'success' }); }} icon={<Check size={14} />}>Approve</Button>
                      <Button size="sm" variant="secondary" onClick={() => { setMatchDecision(m.id, 'rejected'); refetch(); push({ title: 'Match rejected' }); }} icon={<X size={14} />}>Reject</Button>
                    </>
                  ) : (
                    <span className={cn('rounded-full px-3 py-1 text-[12px] font-medium capitalize', m.status === 'approved' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{m.status}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'revenue' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[['Tracked outbound clicks', events.filter((e) => e.type.includes('click')).length], ['Est. monthly affiliate', formatLkr(485000)], ['Sponsored placements', formatLkr(225000)], ['Seller reports open', reports.length]].map(([l, v]) => (
              <div key={String(l)} className="glass rounded-[24px] p-5">
                <p className="text-[12px] text-fg3">{l}</p>
                <p className="price mt-1 text-[26px]">{v}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass rounded-[32px] p-7">
              <h2 className="h-card mb-4">Live analytics & click log</h2>
              <ul className="max-h-80 space-y-2.5 overflow-y-auto text-[13px]">
                {events.slice(0, 20).map((ev) => (
                  <li key={ev.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3.5 py-2.5">
                    <span><strong className="mr-2 rounded bg-[var(--surface-strong)] px-2 py-0.5 text-[11px] uppercase text-fg2">{ev.type}</strong>{ev.label}</span>
                    <span className="shrink-0 text-[11px] text-fg3">{timeAgo(ev.at)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-[32px] p-7">
              <h2 className="h-card mb-4">Shopper seller reports ({reports.length})</h2>
              {reports.length ? (
                <ul className="space-y-3 text-[14px]">
                  {reports.map((rep) => (
                    <li key={rep.id} className="rounded-2xl bg-surface p-4">
                      <div className="flex justify-between"><strong>{rep.retailerName}</strong><span className="text-[12px] text-warning">{rep.issueType.replace('_', ' ')}</span></div>
                      <p className="mt-1 text-fg2">{rep.details}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[14px] text-fg2">No shopper reports submitted in this session. Submit one from any seller profile to test.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
