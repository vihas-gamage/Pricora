import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { Camera, RotateCw, ShieldCheck, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Product, ProductColorVariant, ProductImageAsset } from '@/types';
import { resolveApprovedGallery, resolveVariantSlots, subscribeImages } from '@/services/imageProvider';
import { useReducedMotion } from '@/hooks/utils';
import { cn } from '@/lib/format';
import { easeApple, springSoft } from '@/lib/motion';
import { LogoMark } from './Logo';

function useImageRevision() {
  const [rev, setRev] = useState(0);
  useEffect(() => subscribeImages(() => setRev((n) => n + 1)), []);
  return rev;
}

/**
 * Branded "Image coming soon" studio card — NEVER a grey box, CSS rectangle,
 * emoji, or wrong-generation photo. Shimmers softly with the variant's colour
 * glow and flags missing licensed media in Admin Console.
 */
function ImageComingSoon({
  brand,
  name,
  model,
  color,
  angleLabel,
  compact = false,
}: {
  brand: string;
  name: string;
  model: string;
  color: ProductColorVariant;
  angleLabel?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none text-center',
        compact ? 'p-2' : 'p-6',
      )}
      role="img"
      aria-label={`${brand} ${name} in ${color.name} — approved press image coming soon`}
    >
      {/* Colour-derived ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${color.glowHex}38 0%, ${color.glowHex}10 42%, transparent 74%)`,
        }}
      />
      {/* Subtle luminous shimmer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_3.6s_infinite] bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
      />
      <div className="relative z-10 flex flex-col items-center">
        {compact ? (
          <>
            <span
              className="grid h-8 w-8 place-items-center rounded-xl border border-line bg-[var(--surface-strong)]"
              style={{ boxShadow: `0 0 24px -4px ${color.glowHex}80` }}
            >
              <LogoMark size={16} />
            </span>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-line bg-[var(--bg)]/70 px-2 py-0.5 text-[9px] font-medium text-fg2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: color.hex }} />
              Soon
            </span>
          </>
        ) : (
          <>
            <div
              className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-[var(--surface-strong)] backdrop-blur-md"
              style={{ boxShadow: `0 12px 36px -8px ${color.glowHex}70` }}
            >
              <LogoMark size={26} />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg3">{brand} · {model}</p>
            <p className="mt-1 max-w-[240px] text-[17px] font-semibold tracking-[-0.02em] leading-tight">{name}</p>
            <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-[var(--bg)]/60 px-3 py-1 text-[12px] text-fg2 backdrop-blur-md">
              <span className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30" style={{ background: color.hex }} />
              {color.name}
              {angleLabel && <span className="text-fg3">· {angleLabel}</span>}
            </span>
            <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-fg3">
              <Camera size={12} strokeWidth={1.5} />
              Image coming soon · Approved press media pending
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * ProductImage: strictly displays ONLY `licenceStatus === 'approved'` images
 * matching the exact `modelKey` and `colourKey`. Otherwise renders the branded
 * "Image coming soon" studio state.
 */
export function ProductImage({
  product,
  colourKey,
  compact = false,
  className,
}: {
  product: Product;
  colourKey?: string;
  compact?: boolean;
  className?: string;
}) {
  useImageRevision();
  const activeColorKey = colourKey ?? product.colourKey;
  const colorObj = product.availableColors.find((c) => c.colourKey === activeColorKey) ?? product.availableColors[0];
  const approved = resolveApprovedGallery(product.modelKey, activeColorKey);
  const primary = approved[0];
  const [errored, setErrored] = useState(false);

  useEffect(() => { setErrored(false); }, [primary?.sourceUrl]);

  if (!primary || primary.licenceStatus !== 'approved' || errored) {
    return (
      <div className={cn('h-full w-full', className)}>
        <ImageComingSoon brand={product.brand} name={product.name} model={product.model} color={colorObj} compact={compact} />
      </div>
    );
  }

  return (
    <div className={cn('relative grid h-full w-full place-items-center overflow-hidden', className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at 50% 50%, ${primary.dominantColor}35 0%, transparent 70%)` }}
      />
      <img
        src={primary.sourceUrl}
        alt={`${product.brand} ${product.name} in ${colorObj.name} (${primary.angleLabel})`}
        width={primary.width}
        height={primary.height}
        loading="lazy"
        onError={() => setErrored(true)}
        className={cn('relative z-10 h-full w-full object-contain transition-opacity duration-500', compact ? 'p-1' : 'p-4')}
      />
    </div>
  );
}

/**
 * Apple-grade ProductGallery:
 * - Soft dominant-colour ambient glow that morphs on colour switch
 * - Idle 4px / 6s float + cursor-driven 3D parallax
 * - 4–6 angle thumbnail rail (desktop) + swipe navigation (mobile)
 * - Wheel / pinch / button zoom with smooth spring momentum
 * - Colour switch cross-fade + subtle spring rotation
 * - Optional 360° spin viewer when licensed `spinFrames` exist
 */
export function ProductGallery({
  product,
  selectedColor,
  onSelectColor,
}: {
  product: Product;
  selectedColor: ProductColorVariant;
  onSelectColor: (c: ProductColorVariant) => void;
}) {
  useImageRevision();
  const reduce = useReducedMotion();
  const slots: ProductImageAsset[] = resolveVariantSlots(product.modelKey, selectedColor.colourKey);
  const approvedCount = slots.filter((s) => s.licenceStatus === 'approved').length;

  const [angleIdx, setAngleIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [erroredIds, setErroredIds] = useState<Record<string, boolean>>({});
  const [spinMode, setSpinMode] = useState(false);
  const [spinIdx, setSpinIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  // Cursor 3D parallax springs
  const px = useSpring(useMotionValue(0), { stiffness: 150, damping: 20 });
  const py = useSpring(useMotionValue(0), { stiffness: 150, damping: 20 });

  useEffect(() => {
    setAngleIdx(0);
    setZoom(1);
    setSpinMode(false);
  }, [selectedColor.colourKey, product.id]);

  const current = slots[angleIdx] ?? slots[0];
  const isApprovedRenderable = current && current.licenceStatus === 'approved' && !erroredIds[current.id];
  const glowColor = current?.dominantColor ?? selectedColor.glowHex;
  const hasSpin = Boolean(current?.spinFrames && current.spinFrames.length >= 6);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    if (spinMode && hasSpin && e.buttons === 1) {
      const frames = current.spinFrames!;
      setSpinIdx(Math.floor(nx * frames.length) % frames.length);
      return;
    }
    if (!reduce && zoom === 1 && e.pointerType === 'mouse') {
      px.set((nx - 0.5) * 14);
      py.set((ny - 0.5) * -14);
    }
    if (zoom > 1) {
      setPan({ x: Math.max(0, Math.min(100, nx * 100)), y: Math.max(0, Math.min(100, ny * 100)) });
    }
  };

  const onPointerLeave = () => { px.set(0); py.set(0); };

  const onWheel = (e: React.WheelEvent) => {
    if (!isApprovedRenderable) return;
    if (e.ctrlKey || zoom > 1) {
      e.preventDefault();
      setZoom((z) => Math.max(1, Math.min(2.6, Number((z - e.deltaY * 0.002).toFixed(2)))));
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !slots.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 48) {
      setAngleIdx((i) => (dx < 0 ? (i + 1) % slots.length : (i - 1 + slots.length) % slots.length));
    }
  };

  return (
    <div>
      <motion.div
        layoutId={`img-${product.id}`}
        transition={springSoft}
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{ perspective: 1100 }}
        className="glass relative aspect-square w-full overflow-hidden rounded-[36px] bg-[var(--bg-elevated)] sm:aspect-[5/4]"
      >
        {/* Bespoke dominant-colour ambient glow that morphs with colour swatch */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -inset-12 blur-[70px]"
          animate={{ background: `radial-gradient(circle at 50% 48%, ${glowColor}45 0%, transparent 66%)` }}
          transition={{ duration: 0.9, ease: easeApple }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedColor.colourKey}-${current?.angle ?? 'hero'}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, rotate: -2.2 }}
            animate={
              reduce
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, rotate: 0 }
            }
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, rotate: 1.8 }}
            transition={{ duration: 0.55, ease: easeApple }}
            style={reduce ? undefined : { rotateY: px, rotateX: py }}
            className="relative z-10 h-full w-full"
          >
            {isApprovedRenderable ? (
              <motion.div
                className="flex h-full w-full items-center justify-center p-8"
                animate={
                  reduce || zoom > 1
                    ? { y: 0, scale: zoom }
                    : { y: [0, -4, 0], scale: 1 }
                }
                transition={
                  zoom > 1
                    ? springSoft
                    : { y: { duration: 6, repeat: Infinity, ease: 'easeInOut' } }
                }
                style={{ transformOrigin: `${pan.x}% ${pan.y}%` }}
              >
                <img
                  src={spinMode && hasSpin ? current.spinFrames![spinIdx] : current.sourceUrl}
                  alt={`${product.brand} ${product.name} — ${selectedColor.name} (${current.angleLabel})`}
                  width={current.width}
                  height={current.height}
                  onError={() => setErroredIds((prev) => ({ ...prev, [current.id]: true }))}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
                  draggable={false}
                />
              </motion.div>
            ) : (
              <motion.div
                className="h-full w-full"
                animate={reduce ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ImageComingSoon
                  brand={product.brand}
                  name={product.name}
                  model={product.model}
                  color={selectedColor}
                  angleLabel={current?.angleLabel}
                />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Top-left licence badge */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2">
          <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] text-fg2">
            <ShieldCheck size={13} strokeWidth={1.5} className={approvedCount > 0 ? 'text-success' : 'text-fg3'} />
            {approvedCount > 0 ? `${current?.sourceType.replace('_', ' ')} · Approved` : 'Awaiting licensed press kit'}
          </span>
        </div>

        {/* Zoom / 360 controls when an approved image is rendered */}
        {isApprovedRenderable && (
          <div className="absolute bottom-4 right-4 z-20 flex gap-2">
            {hasSpin && (
              <button
                type="button"
                onClick={() => setSpinMode((v) => !v)}
                aria-pressed={spinMode}
                className="glass flex h-10 items-center gap-1.5 rounded-full px-3 text-[12px] text-fg2 hover:text-fg"
              >
                <RotateCw size={14} strokeWidth={1.5} /> 360°
              </button>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
              aria-label={zoom > 1 ? 'Reset zoom' : 'Zoom in'}
              className="glass grid h-10 w-10 place-items-center rounded-full text-fg2 hover:text-fg"
            >
              {zoom > 1 ? <ZoomOut size={16} strokeWidth={1.5} /> : <ZoomIn size={16} strokeWidth={1.5} />}
            </button>
          </div>
        )}
      </motion.div>

      {/* Angle rail (4-6 angles) */}
      <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1" role="tablist" aria-label="Product angles">
        {slots.map((slot, i) => {
          const ok = slot.licenceStatus === 'approved' && !erroredIds[slot.id];
          return (
            <button
              key={slot.id}
              role="tab"
              aria-selected={angleIdx === i}
              onClick={() => setAngleIdx(i)}
              className={cn(
                'glass relative flex h-20 w-24 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl px-2 text-center transition-all duration-300',
                angleIdx === i ? 'ring-2 ring-[var(--accent-a)] opacity-100' : 'opacity-65 hover:opacity-100',
              )}
            >
              {ok ? (
                <img src={slot.sourceUrl} alt={slot.angleLabel} className="h-full w-full object-contain p-1.5" />
              ) : (
                <>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: selectedColor.hex }} />
                  <span className="mt-1.5 text-[11px] font-medium leading-tight text-fg2">{slot.angleLabel}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Colour swatches */}
      {product.availableColors.length > 1 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-[13px] text-fg3">Finish:</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour finish">
            {product.availableColors.map((col) => {
              const active = col.colourKey === selectedColor.colourKey;
              return (
                <button
                  key={col.colourKey}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectColor(col)}
                  className={cn(
                    'flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-all duration-300',
                    active ? 'border-[var(--accent-a)] bg-[var(--surface-strong)] text-fg' : 'border-line text-fg2 hover:text-fg',
                  )}
                >
                  <span className="h-4 w-4 rounded-full ring-1 ring-white/25 shadow-inner" style={{ background: col.hex }} />
                  {col.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {current?.attribution && (
        <p className="mt-3 text-[12px] text-fg3">
          Media record: {current.attribution} · Model key <code className="text-fg2">{product.modelKey}</code>
        </p>
      )}
    </div>
  );
}
