import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PricePoint } from '@/types';
import { formatDate, formatLkr } from '@/lib/format';

interface TipProps { active?: boolean; payload?: { payload: PricePoint }[] }
function Tip({ active, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="glass rounded-2xl px-4 py-3 text-sm shadow-lg" style={{ background: 'var(--bg-elevated)' }}>
      <div className="text-fg3 text-[12px]">{formatDate(p.date)}</div>
      <div className="price text-[17px]">{formatLkr(p.lowestPriceLkr)}</div>
    </div>
  );
}

/** PriceChart: heavily customised Recharts area. Draws itself when scrolled into view and morphs between ranges. */
export default function PriceChart({ data, height = 360 }: { data: PricePoint[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const prices = data.map((d) => d.lowestPriceLkr);
  const min = Math.min(...prices), max = Math.max(...prices);
  const pad = (max - min) * 0.2 || max * 0.05;
  return (
    <div ref={ref} style={{ height }} className="w-full" role="img" aria-label={`Price history chart, ${data.length} days, from ${formatLkr(min)} to ${formatLkr(max)}`}>
      {inView && (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="pcStroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7C5CFF" /><stop offset="1" stopColor="#2DD4FF" /></linearGradient>
              <linearGradient id="pcFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7C5CFF" stopOpacity={0.35} /><stop offset="1" stopColor="#2DD4FF" stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="2 6" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={56} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} tickFormatter={(d: string) => new Date(d).toLocaleDateString('en-GB', { month: 'short', day: data.length < 100 ? 'numeric' : undefined })} />
            <YAxis domain={[Math.floor(min - pad), Math.ceil(max + pad)]} hide />
            <Tooltip content={<Tip />} cursor={{ stroke: 'var(--text-tertiary)', strokeWidth: 1, strokeDasharray: '3 4' }} isAnimationActive animationDuration={160} animationEasing="ease-out" />
            <Area type="monotone" dataKey="lowestPriceLkr" stroke="url(#pcStroke)" strokeWidth={2.5} fill="url(#pcFill)" isAnimationActive animationDuration={1400} animationEasing="ease-out" dot={false} activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2, fill: '#7C5CFF' }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
