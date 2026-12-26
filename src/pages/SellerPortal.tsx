import { BarChart3, Building2, Check, FileSpreadsheet, Link2, Megaphone, ShieldCheck, Upload } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Tabs } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/useApp';
import { products, retailers } from '@/data/seed';
import { formatLkr } from '@/lib/format';
import { brandConfig } from '@/config/brand.config';

const analyticsSeries = [
  { day: 'Mon', views: 1240, clicks: 192 },
  { day: 'Tue', views: 1410, clicks: 224 },
  { day: 'Wed', views: 1680, clicks: 268 },
  { day: 'Thu', views: 1530, clicks: 245 },
  { day: 'Fri', views: 2040, clicks: 342 },
  { day: 'Sat', views: 2490, clicks: 418 },
  { day: 'Sun', views: 2210, clicks: 366 },
];

const SAMPLE_CSV = `productId,priceLkr,inStock,deliveryFeeLkr
apple-iphone-18-pro-max-256gb,536000,true,0
apple-iphone-18-pro-max-512gb,614000,true,0
samsung-galaxy-s26-ultra-512gb,472000,true,450`;

export default function SellerPortal() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'claim' | 'feed' | 'analytics' | 'plans'>('claim');
  const [storeName, setStoreName] = useState(params.get('claim') ?? '');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [brNumber, setBrNumber] = useState('');
  const [docName, setDocName] = useState('');
  const [feedUrl, setFeedUrl] = useState('');
  const [feedFormat, setFeedFormat] = useState<'csv' | 'json' | 'xml' | 'gmc'>('csv');
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [selectedRetailerId, setSelectedRetailerId] = useState(retailers[0].id);

  const addClaim = useApp((s) => s.addStoreClaim);
  const claims = useApp((s) => s.storeClaims);
  const upsertOffer = useApp((s) => s.upsertPortalOffer);
  const portalOffers = useApp((s) => s.sellerPortalOffers);
  const push = useApp((s) => s.pushToast);

  const field = 'h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] outline-none placeholder:text-fg3 focus:border-[var(--accent-a)]';

  const submitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    addClaim({ retailerName: storeName, website, contactEmail: email, brNumber, feedUrl: feedUrl || undefined });
    push({ title: 'Store claim submitted', body: `${storeName} queued for business verification review.`, tone: 'success' });
    setStoreName(''); setWebsite(''); setEmail(''); setBrNumber(''); setDocName('');
  };

  const applyCsv = () => {
    const lines = csvText.trim().split(/\r?\n/).slice(1);
    const ret = retailers.find((r) => r.id === selectedRetailerId) ?? retailers[0];
    let count = 0;
    for (const line of lines) {
      const [productId, priceStr, stockStr, delivStr] = line.split(',').map((s) => s.trim());
      if (!products.some((p) => p.id === productId)) continue;
      const priceLkr = Number(priceStr);
      if (!Number.isFinite(priceLkr) || priceLkr <= 0) continue;
      upsertOffer({
        id: `portal-${ret.id}-${productId}`,
        productId,
        retailerId: ret.id,
        priceLkr,
        inStock: stockStr !== 'false',
        condition: 'new',
        warranty: { type: 'official', months: 12 },
        deliveryFeeLkr: Number(delivStr) || 0,
        lastUpdated: new Date().toISOString(),
        sourceType: 'seller_portal',
        sourceRecordId: `PORTAL-${Date.now().toString().slice(-5)}`,
        url: ret.website,
      });
      count += 1;
    }
    push({
      title: count ? `Updated ${count} listings` : 'No matching product IDs found',
      body: count ? `Live on ${ret.name} product comparison rows immediately.` : 'Check productId column values.',
      tone: count ? 'success' : 'default',
    });
  };

  const onCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result ?? ''));
    reader.readAsText(file);
  };

  return (
    <div className="wrap pb-32 pt-28">
      <p className="eyebrow mb-3">Seller Portal · For {brandConfig.country} retailers</p>
      <h1 className="h-section">Claim your store. Control your feed.</h1>
      <p className="mt-3 max-w-2xl text-fg2">
        Become a verified seller on {brandConfig.name}, connect an official CSV/JSON/Google Merchant feed, update stock in bulk, and track shopper clicks. Organic price ranking is always independent of paid placement.
      </p>

      <div className="mt-8">
        <Tabs
          layoutId="portal-tabs"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'claim', label: 'Claim & verify' },
            { id: 'feed', label: 'Feed & CSV upload' },
            { id: 'analytics', label: 'Seller analytics' },
            { id: 'plans', label: 'Sponsored & plans' },
          ]}
        />
      </div>

      {tab === 'claim' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <form onSubmit={submitClaim} className="glass space-y-4 rounded-[32px] p-7 md:p-9">
            <h2 className="h-card flex items-center gap-2"><Building2 size={20} strokeWidth={1.5} /> Claim or register your store</h2>
            <p className="text-[14px] text-fg2">Submit your business registration to move from “Listed retailer” to “Verified business” or “Authorised reseller”.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Retailer name</span><input value={storeName} onChange={(e) => setStoreName(e.target.value)} required placeholder="e.g. LuxuryX or ONEi" className={field} /></label>
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Official website</span><input value={website} onChange={(e) => setWebsite(e.target.value)} required type="url" placeholder="https://yourstore.lk" className={field} /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Business email (domain-matched)</span><input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" placeholder="listings@yourstore.lk" className={field} /></label>
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Business Registration (BR) number</span><input value={brNumber} onChange={(e) => setBrNumber(e.target.value)} required placeholder="PV 00123456" className={field} /></label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[13px] text-fg2">Verification document (BR certificate or brand authorisation letter)</span>
              <span className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-2xl border border-dashed border-line bg-surface px-4 text-[14px] text-fg2 hover:border-[var(--accent-b)]">
                <span className="flex items-center gap-2"><Upload size={16} strokeWidth={1.5} /> {docName || 'Choose PDF, PNG or JPG (stored locally in demo)'}</span>
                <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => setDocName(e.target.files?.[0]?.name ?? '')} />
              </span>
            </label>
            <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Optional product feed URL</span><input value={feedUrl} onChange={(e) => setFeedUrl(e.target.value)} type="url" placeholder="https://yourstore.lk/feeds/google-merchant.xml" className={field} /></label>
            <Button type="submit" size="lg">Submit verification request</Button>
          </form>

          <div className="space-y-6">
            <div className="glass rounded-[32px] p-7">
              <h3 className="h-card flex items-center gap-2"><ShieldCheck size={20} strokeWidth={1.5} className="text-success" /> Verification tiers</h3>
              <ul className="mt-4 space-y-3 text-[14px] text-fg2">
                <li className="rounded-2xl bg-surface p-4"><strong className="text-fg">Listed retailer</strong> — Public electronics seller with transparent pricing & direct store link.</li>
                <li className="rounded-2xl bg-surface p-4"><strong className="text-success">Verified business</strong> — BR certificate, domain email and physical branch verified.</li>
                <li className="rounded-2xl bg-surface p-4"><strong className="text-info">Authorised reseller</strong> — Brand authorisation confirmed for specific manufacturers.</li>
              </ul>
            </div>

            {claims.length > 0 && (
              <div className="glass rounded-[32px] p-7">
                <h3 className="h-card mb-3">Recent claim submissions</h3>
                <ul className="space-y-2.5 text-[14px]">
                  {claims.map((c) => (
                    <li key={c.id} className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
                      <span><strong className="block">{c.retailerName}</strong><span className="text-[12px] text-fg3">{c.website} · BR {c.brNumber}</span></span>
                      <span className="rounded-full bg-info/15 px-2.5 py-1 text-[12px] font-medium text-info capitalize">{c.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'feed' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="glass space-y-5 rounded-[32px] p-7">
            <h2 className="h-card flex items-center gap-2"><Link2 size={20} strokeWidth={1.5} /> Connect automated feed</h2>
            <p className="text-[14px] text-fg2">Recommended integration: automated CSV, XML, JSON or Google Merchant-style feed fetched on your chosen schedule.</p>
            <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Retailer account</span>
              <select value={selectedRetailerId} onChange={(e) => setSelectedRetailerId(e.target.value)} className={field}>
                {retailers.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Feed format</span>
              <select value={feedFormat} onChange={(e) => setFeedFormat(e.target.value as typeof feedFormat)} className={field}>
                <option value="gmc">Google Merchant XML</option>
                <option value="csv">CSV price & stock list</option>
                <option value="json">JSON REST API</option>
                <option value="xml">Custom XML feed</option>
              </select>
            </label>
            <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Feed endpoint URL</span>
              <input value={feedUrl} onChange={(e) => setFeedUrl(e.target.value)} placeholder="https://store.lk/pricora-feed.csv" className={field} />
            </label>
            <Button onClick={() => push({ title: 'Feed endpoint validated', body: `Scheduled ${feedFormat.toUpperCase()} sync every 2 hours (demo preview).`, tone: 'success' })}>
              Save feed schedule
            </Button>
          </div>

          <div className="glass space-y-4 rounded-[32px] p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="h-card flex items-center gap-2"><FileSpreadsheet size={20} strokeWidth={1.5} /> Bulk CSV price & stock update</h2>
              <label className="glass inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] text-fg2 hover:text-fg">
                <Upload size={14} strokeWidth={1.5} /> Load .csv
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={onCsvFile} />
              </label>
            </div>
            <p className="text-[13px] text-fg3">Edit prices below and apply to update comparison offers live in this browser session.</p>
            <textarea value={csvText} onChange={(e) => setCsvText(e.target.value)} rows={6} className="w-full rounded-2xl border border-line bg-[var(--bg-elevated)] p-4 font-mono text-[13px] outline-none focus:border-[var(--accent-a)]" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-fg3">{portalOffers.length} portal-updated listings active</span>
              <Button onClick={applyCsv}>Apply bulk update</Button>
            </div>
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[['Product views (7d)', '12,600'], ['Store click-outs', '2,055'], ['Avg price rank', '#1.8'], ['Click-through rate', '16.3%']].map(([k, v]) => (
              <div key={k} className="glass rounded-[24px] p-5">
                <p className="text-[13px] text-fg3">{k}</p>
                <p className="price mt-1 text-[28px]">{v}</p>
              </div>
            ))}
          </div>
          <div className="glass rounded-[32px] p-7">
            <h2 className="h-card mb-5 flex items-center gap-2"><BarChart3 size={20} strokeWidth={1.5} /> Views vs outbound store clicks (demo)</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsSeries}>
                  <defs>
                    <linearGradient id="spV" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7C5CFF" stopOpacity=".35" /><stop offset="1" stopColor="#7C5CFF" stopOpacity="0" /></linearGradient>
                    <linearGradient id="spC" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2DD4FF" stopOpacity=".4" /><stop offset="1" stopColor="#2DD4FF" stopOpacity="0" /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="2 6" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 16 }} />
                  <Area type="monotone" dataKey="views" stroke="#7C5CFF" strokeWidth={2.5} fill="url(#spV)" />
                  <Area type="monotone" dataKey="clicks" stroke="#2DD4FF" strokeWidth={2.5} fill="url(#spC)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="mt-8 space-y-6">
          <div className="glass rounded-[28px] p-6">
            <p className="flex items-center gap-2 text-[15px] font-semibold"><Megaphone size={18} strokeWidth={1.5} className="text-[var(--accent-b)]" /> Transparency rule on Sponsored Placements</p>
            <p className="mt-1 text-[14px] text-fg2">
              Featured placements always carry a visible “Sponsored” badge and appear in a separate slot above organic offers. Paying for placement never boosts a seller’s organic price rank or Pricora Trust Score.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { name: 'Verified Listing', price: 0, period: 'Free forever', features: ['Claimed seller profile', 'Manual CSV stock updates', 'Basic monthly click summary', 'Direct store checkout links'] },
              { name: 'Growth Feed', price: 25000, period: '/ month', highlight: true, features: ['Automated CSV / XML / API sync', 'Real-time price rank alerts', 'Competitor gap analytics', '2 clearly labelled Sponsored slots'] },
              { name: 'Enterprise Retail', price: 75000, period: '/ month', features: ['Multi-branch showroom mapping', 'Licensed image feed hosting', 'Category demand intelligence export', 'Dedicated onboarding & SLA'] },
            ].map((plan) => (
              <div key={plan.name} className={`glass flex flex-col justify-between rounded-[32px] p-7 ${plan.highlight ? 'ring-1 ring-[var(--accent-a)]' : ''}`}>
                <div>
                  <p className="eyebrow">{plan.name}</p>
                  <p className="price mt-3 text-[34px] leading-none">{plan.price === 0 ? 'Free' : formatLkr(plan.price)}<span className="text-[14px] font-normal text-fg3"> {plan.price > 0 ? plan.period : ''}</span></p>
                  <ul className="mt-6 space-y-2.5 text-[14px] text-fg2">
                    {plan.features.map((f) => <li key={f} className="flex items-start gap-2"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-success" />{f}</li>)}
                  </ul>
                </div>
                <Button className="mt-8 w-full" variant={plan.highlight ? 'primary' : 'secondary'} onClick={() => push({ title: `${plan.name} requested`, body: `Our partnerships desk (${brandConfig.contact.partnerEmail}) will follow up.`, tone: 'success' })}>
                  Request {plan.name}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
