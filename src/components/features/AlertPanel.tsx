import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Mail, MessageCircle, Send, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RangeSlider } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/useApp';
import { formatLkr, cn } from '@/lib/format';
import type { NotificationChannel } from '@/types';
import { easeOutExpo } from '@/lib/motion';

export const channelMeta: { id: NotificationChannel; label: string; icon: typeof Mail; note?: string }[] = [
  { id: 'email', label: 'Email', icon: Mail }, { id: 'push', label: 'Browser push', icon: Smartphone },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, note: 'Where supported' }, { id: 'telegram', label: 'Telegram', icon: Send },
];

export function ChannelToggles() {
  const channels = useApp((s) => s.channels);
  const toggle = useApp((s) => s.toggleChannel);
  return (
    <ul className="space-y-1">
      {channelMeta.map(({ id, label, icon: Icon, note }) => (
        <li key={id}>
          <button role="switch" aria-checked={channels[id]} onClick={() => toggle(id)} className="flex min-h-[52px] w-full items-center justify-between gap-4 rounded-2xl px-3 text-left hover:bg-surface">
            <span className="flex items-center gap-3"><Icon size={19} strokeWidth={1.5} className="text-fg2" /><span><span className="block text-[15px]">{label}</span>{note && <span className="block text-[12px] text-fg3">{note}</span>}</span></span>
            <span className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300', channels[id] ? 'bg-accent-grad' : 'bg-[var(--surface-strong)]')}>
              <motion.span layout transition={{ type: 'spring', stiffness: 400, damping: 30 }} className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow" style={{ left: channels[id] ? 22 : 2 }} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Price alert: tactile slider, bell micro-animation, ripple and a sample drop notification. */
export function AlertPanel({ productId, name, current }: { productId: string; name: string; current: number }) {
  const existing = useApp((s) => s.alerts.find((a) => a.productId === productId));
  const channels = useApp((s) => s.channels);
  const setAlert = useApp((s) => s.setAlert);
  const removeAlert = useApp((s) => s.removeAlert);
  const push = useApp((s) => s.pushToast);
  const min = Math.round((current * 0.7) / 1000) * 1000;
  const max = Math.round(current / 1000) * 1000;
  const [target, setTarget] = useState(existing?.targetPriceLkr ?? Math.round((current * 0.93) / 1000) * 1000);
  const [rip, setRip] = useState(0);
  const last = useRef(target);
  useEffect(() => { if (Math.abs(target - last.current) >= 1000) { last.current = target; try { navigator.vibrate?.(6); } catch { /* noop */ } } }, [target]);

  const save = () => {
    const active = (Object.keys(channels) as NotificationChannel[]).filter((c) => channels[c]);
    setAlert(productId, target, active.length ? active : ['email']);
    setRip((n) => n + 1);
    push({ title: 'Alert saved', body: `We will tell you when ${name} reaches ${formatLkr(target)}.`, tone: 'success' });
    setTimeout(() => push({ title: 'Price drop detected', body: `Sample notification: ${name} reached ${formatLkr(target)}. Your target price has been reached.`, tone: 'deal' }), 2600);
  };

  return (
    <div className="glass relative overflow-hidden rounded-[28px] p-6">
      <div className="mb-1 flex items-center gap-3">
        <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-surface ring-1 ring-[var(--border)]">
          <AnimatePresence>{rip > 0 && <motion.span key={rip} className="absolute inset-0 rounded-2xl border border-[var(--accent-b)]" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 2.6, opacity: 0 }} transition={{ duration: 1.1, ease: easeOutExpo }} />}</AnimatePresence>
          <motion.span key={rip} animate={rip ? { rotate: [0, -18, 16, -10, 6, 0] } : undefined} transition={{ duration: 0.8 }} style={{ originY: '0%' }}><Bell size={20} strokeWidth={1.5} /></motion.span>
        </span>
        <div><h3 className="text-[18px] font-semibold tracking-[-0.02em]">Price alert</h3><p className="text-[13px] text-fg3">Current lowest {formatLkr(current)}</p></div>
      </div>
      <p className="mt-5 text-[13px] text-fg2">Notify me at or below</p>
      <p className="price text-[30px]">{formatLkr(target)}</p>
      <RangeSlider label="Target price" min={min} max={max} step={1000} value={Math.min(Math.max(target, min), max)} onChange={setTarget} format={formatLkr} />
      <div className="mt-1 flex justify-between text-[12px] text-fg3 tnum"><span>{formatLkr(min)}</span><span>{formatLkr(max)}</span></div>
      <div className="mt-5 flex gap-2">
        <Button className="flex-1" onClick={save}>{existing ? 'Update alert' : 'Set alert'}</Button>
        {existing && <Button variant="ghost" onClick={() => removeAlert(productId)}>Remove</Button>}
      </div>
      {existing && <p className="mt-3 text-[13px] text-success">Active at {formatLkr(existing.targetPriceLkr)} via {existing.channels.join(', ')}.</p>}
    </div>
  );
}
