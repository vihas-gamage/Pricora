import { AlertTriangle, FileText, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { brandConfig } from '@/config/brand.config';
import { retailersSeed } from '@/config/retailers.seed';
import { getAllImageAssets } from '@/services/imageProvider';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/useApp';
import { cn } from '@/lib/format';

const DOCS = [
  { id: 'terms', label: 'Terms of Service' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'cookies', label: 'Cookie Notice' },
  { id: 'affiliate', label: 'Affiliate Disclosure' },
  { id: 'credits', label: 'Data Sources & Image Credits' },
  { id: 'takedown', label: 'Retailer Takedown' },
] as const;

type DocId = (typeof DOCS)[number]['id'];

export default function Legal() {
  const { doc = 'terms' } = useParams();
  const active: DocId = DOCS.some((d) => d.id === doc) ? (doc as DocId) : 'terms';
  const push = useApp((s) => s.pushToast);

  const [org, setOrg] = useState('');
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('exclude_crawl');
  const [notes, setNotes] = useState('');

  const submitTakedown = (e: React.FormEvent) => {
    e.preventDefault();
    push({
      title: 'Takedown / opt-out logged',
      body: `Acknowledged for ${domain}. In production, ${brandConfig.contact.takedownEmail} honours opt-outs immediately.`,
      tone: 'success',
    });
    setOrg(''); setDomain(''); setEmail(''); setNotes('');
  };

  const approvedImages = getAllImageAssets().filter((a) => a.licenceStatus === 'approved');
  const field = 'h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] outline-none placeholder:text-fg3 focus:border-[var(--accent-a)]';

  return (
    <div className="wrap pb-32 pt-28">
      <p className="eyebrow mb-3">Legal & transparency</p>
      <h1 className="h-section">{DOCS.find((d) => d.id === active)?.label}</h1>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-warning/35 bg-warning/[0.06] p-4 text-[14px] text-fg2">
        <AlertTriangle size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-warning" />
        <span><strong className="text-warning">Legal template notice:</strong> {brandConfig.legal.templateNotice}</span>
      </div>

      <nav aria-label="Legal sections" className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
        {DOCS.map((d) => (
          <Link
            key={d.id}
            to={`/legal/${d.id}`}
            className={cn(
              'min-h-[42px] shrink-0 rounded-full border px-4 py-2 text-[14px] transition-colors',
              active === d.id ? 'border-transparent bg-[var(--text)] text-[var(--bg)] font-medium' : 'border-line text-fg2 hover:text-fg',
            )}
          >
            {d.label}
          </Link>
        ))}
      </nav>

      <div className="glass mt-8 rounded-[32px] p-7 md:p-10">
        {active === 'terms' && (
          <article className="max-w-3xl space-y-5 text-fg2">
            <h2 className="h-card text-fg">1. Service scope</h2>
            <p>{brandConfig.name} ({brandConfig.domain}) is an independent electronics price comparison and shopping intelligence platform for {brandConfig.country}. {brandConfig.name} does not sell products directly; purchases occur on the original retailer’s website or physical store under that seller’s terms.</p>
            <h2 className="h-card text-fg">2. Prices, availability and freshness</h2>
            <p>Every listed price shows its source seller and last-updated timestamp. Listings older than {brandConfig.freshness.staleAfterHours} hours are visually marked stale and excluded from Best Price highlights. Always verify final checkout price, warranty card and TRCSL / official status on the retailer’s site before paying.</p>
            <h2 className="h-card text-fg">3. No implied endorsement</h2>
            <p>{brandConfig.legal.trademarkNotice} Retailers labelled “Listed retailer” are independent businesses and are not affiliated with or endorsed by {brandConfig.name} unless explicitly stated.</p>
            <h2 className="h-card text-fg">4. Acceptable use</h2>
            <p>Automated bulk extraction of {brandConfig.name} datasets, abuse of price alerts, or submission of fraudulent seller reports is prohibited.</p>
          </article>
        )}

        {active === 'privacy' && (
          <article className="max-w-3xl space-y-5 text-fg2">
            <h2 className="h-card text-fg">1. Data we collect</h2>
            <p>When using {brandConfig.name} without signing in, wishlist, compare tray and theme preferences stay locally in your browser storage. When accounts and price-drop alerts are enabled in production, we store only your email/notification channel address and watched product targets.</p>
            <h2 className="h-card text-fg">2. Location data</h2>
            <p>The “Find shops near me” feature requests browser geolocation only when you click “Use location”. Coordinates are computed in-browser to sort branch distances and are not sold to third parties.</p>
            <h2 className="h-card text-fg">3. Contact & deletion</h2>
            <p>Request access or deletion of your account data at any time via <a href={`mailto:${brandConfig.contact.legalEmail}`} className="text-fg underline">{brandConfig.contact.legalEmail}</a>.</p>
          </article>
        )}

        {active === 'cookies' && (
          <article className="max-w-3xl space-y-5 text-fg2">
            <h2 className="h-card text-fg">Cookies & local storage</h2>
            <p>{brandConfig.name} uses essential browser storage (`pricora-theme`, `pricora-state-v2`, `pricora-intro-seen`) to remember your theme, wishlist, price alerts and compare tray. No third-party ad-tracking pixels are loaded in this build.</p>
            <p>When affiliate programmes are active, clicking an outbound retailer link may set a retailer-side referral cookie governed by that store’s cookie policy.</p>
          </article>
        )}

        {active === 'affiliate' && (
          <article className="max-w-3xl space-y-5 text-fg2">
            <h2 className="h-card text-fg">How {brandConfig.name} makes money</h2>
            <p>Some outbound “Visit store” links are tracked affiliate links. If you purchase an item after clicking through, {brandConfig.name} may earn a referral commission at no extra cost to you.</p>
            <h2 className="h-card text-fg">Strict editorial & ranking independence</h2>
            <p>Organic price rankings, Deal Verdicts and Pricora Trust Scores are strictly calculated from price, delivery, warranty and reliability data. Paid placements are always separated into a labelled “Sponsored” slot and never alter organic rank.</p>
          </article>
        )}

        {active === 'credits' && (
          <div className="space-y-8">
            <div>
              <h2 className="h-card mb-2 flex items-center gap-2"><ShieldCheck size={20} strokeWidth={1.5} className="text-success" /> Image licensing policy</h2>
              <p className="max-w-3xl text-fg2">
                {brandConfig.name} displays product photography only when a verified licence record with <code className="text-fg">licenceStatus = approved</code> exists (from official manufacturer press kits, written retailer permissions, licensed product-data APIs or owner-held uploads). Variants awaiting licensed press imagery show a branded “Image coming soon” card.
              </p>
              <p className="mt-2 text-[14px] text-fg3">Currently approved images in registry: <strong className="text-fg">{approvedImages.length}</strong></p>
              {approvedImages.length > 0 && (
                <ul className="mt-4 space-y-2 text-[13px]">
                  {approvedImages.map((img) => (
                    <li key={img.id} className="rounded-xl bg-surface px-4 py-2.5 text-fg2">
                      <strong className="text-fg">{img.modelKey} ({img.colourKey})</strong> — {img.attribution} · Source: {img.sourceType}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="h-card mb-3 flex items-center gap-2"><FileText size={20} strokeWidth={1.5} /> Listed retailer data sources</h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-[14px]">
                  <thead className="text-[12px] text-fg3"><tr><th className="pb-3 font-medium">Retailer</th><th className="pb-3 font-medium">Domain</th><th className="pb-3 font-medium">Integration adapter</th><th className="pb-3 font-medium">Image permission</th><th className="pb-3 font-medium">Status</th></tr></thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {retailersSeed.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 font-medium">{r.name}</td>
                        <td className="text-fg2">{r.website.replace(/^https?:\/\//, '')}</td>
                        <td className="capitalize text-fg2">{r.integrationType.replace('_', ' ')}</td>
                        <td className="capitalize text-fg3">{r.imagePermission}</td>
                        <td className="text-fg2">{r.hasSignedAgreement ? 'Official partner' : 'Listed retailer'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {active === 'takedown' && (
          <form onSubmit={submitTakedown} className="max-w-2xl space-y-4">
            <h2 className="h-card">Retailer takedown, correction or opt-out</h2>
            <p className="text-[15px] text-fg2">
              {brandConfig.name} honours <code className="text-fg">robots.txt</code>, terms of service and opt-out requests immediately. Our crawler identifies itself as <code className="text-fg">{brandConfig.contact.crawlerUserAgent}</code>.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Organisation / retailer name</span><input value={org} onChange={(e) => setOrg(e.target.value)} required className={field} placeholder="Retailer Ltd" /></label>
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Domain affected</span><input value={domain} onChange={(e) => setDomain(e.target.value)} required className={field} placeholder="example.lk" /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Official contact email</span><input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" className={field} placeholder="legal@example.lk" /></label>
              <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Request type</span>
                <select value={scope} onChange={(e) => setScope(e.target.value)} className={field}>
                  <option value="exclude_crawl">Opt out of public price checks</option>
                  <option value="remove_image">Remove image / trademark concern</option>
                  <option value="correct_info">Correct store profile / warranty terms</option>
                  <option value="switch_feed">Switch to official partner feed</option>
                </select>
              </label>
            </div>
            <label className="block"><span className="mb-1.5 block text-[13px] text-fg2">Details / URLs</span><textarea value={notes} onChange={(e) => setNotes(e.target.value)} required rows={4} className="w-full rounded-2xl border border-line bg-surface p-4 text-[15px] outline-none placeholder:text-fg3 focus:border-[var(--accent-a)]" placeholder="Specify URLs or instructions…" /></label>
            <Button type="submit" size="lg">Submit takedown request</Button>
          </form>
        )}
      </div>
    </div>
  );
}
