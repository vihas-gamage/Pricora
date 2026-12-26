import { motion } from 'framer-motion';
import { ArrowRight, Building2, HelpCircle, MapPin, Navigation } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRetailers } from '@/hooks/queries';
import { RevealItem } from '@/components/ui/Reveal';
import { Button } from '@/components/ui/Button';
import { IllustrativeLabel } from '@/components/ui/Pills';
import { Skeleton } from '@/components/ui/Glass';
import { SellerTierBadge, TrustFormulaDrawer, TrustRing } from '@/components/ui/TrustRing';
import { useApp } from '@/store/useApp';
import { springSnappy } from '@/lib/motion';
import { cn } from '@/lib/format';
import type { Retailer } from '@/types';

const outline = [[79.85, 9.8], [80.3, 9.75], [80.75, 9.4], [81.2, 8.6], [81.6, 7.9], [81.85, 7.2], [81.7, 6.5], [81.3, 6.1], [80.7, 5.95], [80.1, 6.0], [79.85, 6.7], [79.8, 7.5], [79.85, 8.2], [80.05, 8.8], [79.7, 9.2]];
const W = 300, H = 500;
const px = (lng: number) => ((lng - 79.5) / 2.5) * W;
const py = (lat: number) => ((10 - lat) / 4.2) * H;
const km = (a: [number, number], b: [number, number]) => { const R = 6371, d = Math.PI / 180; const x = (b[1] - a[1]) * d * Math.cos(((a[0] + b[0]) / 2) * d); const y = (b[0] - a[0]) * d; return Math.hypot(x, y) * R; };

export default function Retailers() {
  const { data } = useRetailers();
  const push = useApp((s) => s.pushToast);
  const [here, setHere] = useState<[number, number] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [formulaTarget, setFormulaTarget] = useState<Retailer | undefined>(undefined);
  const [formulaOpen, setFormulaOpen] = useState(false);

  const shops = useMemo(() => (data ?? []).flatMap((r) => r.physicalShops.map((s) => ({ ...s, retailer: r.name, rid: r.id, slug: r.slug, color: r.accentColor }))), [data]);
  const sorted = useMemo(() => (here ? [...shops].sort((a, b) => km(here, [a.lat, a.lng]) - km(here, [b.lat, b.lng])) : shops), [shops, here]);
  const locate = () => {
    if (!navigator.geolocation) { push({ title: 'Location unavailable', body: 'Your browser does not support location.' }); return; }
    navigator.geolocation.getCurrentPosition((p) => setHere([p.coords.latitude, p.coords.longitude]), () => push({ title: 'Location not shared', body: 'Allow location access to sort shops by distance.' }));
  };
  const d = outline.map(([lng, lat], i) => `${i ? 'L' : 'M'}${px(lng).toFixed(1)} ${py(lat).toFixed(1)}`).join(' ') + 'Z';

  return (
    <div className="wrap pb-32 pt-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-3">Sri Lankan seller directory</p>
          <h1 className="h-section">Know who you are buying from.</h1>
          <p className="mt-3 max-w-2xl text-fg2">
            Real Sri Lankan electronics sellers, scored transparently from 7 accuracy and warranty signals. Sellers are labelled “Listed retailer” unless an official written partnership exists.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => { setFormulaTarget(undefined); setFormulaOpen(true); }} icon={<HelpCircle size={17} strokeWidth={1.5} />}>How we score</Button>
          <Button to="/seller-portal" icon={<Building2 size={17} strokeWidth={1.5} />}>Claim your store</Button>
        </div>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          {data ? data.map((r) => (
            <RevealItem key={r.id}>
              <article
                className={cn('glass flex h-full flex-col justify-between rounded-[28px] p-6 transition-all duration-300 hover:-translate-y-1', active === r.id && 'ring-1 ring-[var(--accent-b)]')}
                onMouseEnter={() => setActive(r.id)}
                onMouseLeave={() => setActive(null)}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--bg-elevated)] text-[16px] font-semibold ring-1 ring-[var(--border)]" style={{ color: r.accentColor }}>
                      {r.logo}
                    </span>
                    <button type="button" onClick={() => { setFormulaTarget(r); setFormulaOpen(true); }} aria-label={`Inspect ${r.name} trust score`}>
                      <TrustRing score={r.reliabilityScore} size={46} stroke={3.5} />
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link to={`/retailers/${r.slug}`} className="text-[20px] font-semibold tracking-[-0.02em] hover:underline">{r.name}</Link>
                  </div>
                  <div className="mt-2">
                    <SellerTierBadge tier={r.verificationTier} hasSignedAgreement={r.hasSignedAgreement} isMarketplace={r.isMarketplace} />
                  </div>
                  <p className="mt-3 text-[13px] font-medium text-fg">{r.focus}</p>
                  <p className="mt-1.5 text-[13px] text-fg2">{r.notes}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {r.categories.slice(0, 4).map((c) => (
                      <span key={c} className="rounded-full border border-line px-2.5 py-0.5 text-[11px] capitalize text-fg3">{c}</span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[13px]">
                  <span className="flex items-center gap-1.5 text-fg3">
                    <MapPin size={14} strokeWidth={1.5} />
                    {r.isMarketplace ? 'Online marketplace' : `${r.physicalShops.length} ${r.physicalShops.length === 1 ? 'branch' : 'branches'}`}
                  </span>
                  <Link to={`/retailers/${r.slug}`} className="inline-flex items-center gap-1 font-medium text-fg hover:underline">
                    Profile <ArrowRight size={14} strokeWidth={1.5} />
                  </Link>
                </div>
              </article>
            </RevealItem>
          )) : [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72 rounded-[28px]" />)}
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="glass overflow-hidden rounded-[32px] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="h-card">Find shops near me</h2>
              <Button size="sm" variant="secondary" onClick={locate} icon={<Navigation size={16} strokeWidth={1.5} />}>Use location</Button>
            </div>
            <div className="relative rounded-[24px] bg-[var(--bg-elevated)] p-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-[380px] w-full" role="img" aria-label="Stylised map of Sri Lanka with retail branch locations">
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--border)" strokeWidth=".6" /></pattern>
                  <linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--surface-strong)" /><stop offset="1" stopColor="var(--surface)" /></linearGradient>
                </defs>
                <rect width={W} height={H} fill="url(#grid)" />
                <motion.path d={d} fill="url(#land)" stroke="var(--text-tertiary)" strokeWidth="1.2" strokeLinejoin="round" initial={{ pathLength: 0 } as never} whileInView={{ pathLength: 1 } as never} viewport={{ once: true }} transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }} />
                {shops.map((s, i) => (
                  <g key={s.name} transform={`translate(${px(s.lng)} ${py(s.lat)})`} onMouseEnter={() => setActive(s.rid)} onMouseLeave={() => setActive(null)}>
                    <motion.circle r={active === s.rid ? 14 : 9} fill={s.color} opacity=".28" animate={{ r: [9, 16, 9] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.15 }} />
                    <motion.circle r={active === s.rid ? 6 : 4.5} fill={active === s.rid ? 'var(--accent-b)' : s.color} stroke="#fff" strokeWidth="1.5" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ ...springSnappy, delay: 0.6 + i * 0.04 }} />
                  </g>
                ))}
                {here && <circle cx={px(here[1])} cy={py(here[0])} r="6" fill="var(--success)" stroke="#fff" strokeWidth="2" />}
              </svg>
            </div>
            <ul className="mt-4 max-h-60 space-y-1 overflow-y-auto">
              {sorted.map((s) => (
                <li key={s.name}>
                  <Link to={`/retailers/${s.slug}`} onMouseEnter={() => setActive(s.rid)} onMouseLeave={() => setActive(null)} className="flex min-h-[48px] w-full items-center justify-between rounded-2xl px-3 text-left hover:bg-surface">
                    <span><span className="block text-[15px] font-medium">{s.name}</span><span className="text-[13px] text-fg3">{s.retailer} · {s.city}</span></span>
                    {here && <span className="text-[13px] text-fg2 tnum">{km(here, [s.lat, s.lng]).toFixed(1)} km</span>}
                  </Link>
                </li>
              ))}
            </ul>
            <IllustrativeLabel className="mt-3 block" />
          </div>
        </div>
      </div>

      <TrustFormulaDrawer open={formulaOpen} onClose={() => setFormulaOpen(false)} retailer={formulaTarget} />
    </div>
  );
}
