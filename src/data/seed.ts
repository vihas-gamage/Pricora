import { retailersSeed } from '@/config/retailers.seed';
import { DEMO_NOW_MS } from '@/lib/format';
import type { Category, Offer, PricePoint, Product, ProductColorVariant, Retailer } from '@/types';

/* Deterministic PRNG so demo data is stable between reloads. */
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const retailers: Retailer[] = retailersSeed;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const COLOR_SWATCHES: Record<string, { hex: string; glowHex: string }> = {
  'desert-titanium': { hex: '#C7A98B', glowHex: '#C7A98B' },
  'natural-titanium': { hex: '#B9B4AC', glowHex: '#9FA4B2' },
  'black-titanium': { hex: '#232428', glowHex: '#7C5CFF' },
  'white-titanium': { hex: '#ECECE8', glowHex: '#2DD4FF' },
  black: { hex: '#1C1D22', glowHex: '#7C5CFF' },
  midnight: { hex: '#1B2434', glowHex: '#4DA3FF' },
  starlight: { hex: '#E4DFD3', glowHex: '#D8C7A8' },
  silver: { hex: '#C9CDD4', glowHex: '#94A3B8' },
  blue: { hex: '#4B7BF5', glowHex: '#4B7BF5' },
  ultramarine: { hex: '#5D6DF6', glowHex: '#5D6DF6' },
  teal: { hex: '#2B9C9C', glowHex: '#2DD4FF' },
  pink: { hex: '#E88EB3', glowHex: '#FF5C93' },
  onyx: { hex: '#24252A', glowHex: '#7C5CFF' },
  titanium: { hex: '#9D9992', glowHex: '#A7B1C2' },
  'titanium-violet': { hex: '#6F6396', glowHex: '#7C5CFF' },
  'titanium-blue': { hex: '#5B7C99', glowHex: '#2DD4FF' },
  graphite: { hex: '#4B4E56', glowHex: '#7C5CFF' },
  obsidian: { hex: '#222327', glowHex: '#5B8CFF' },
  porcelain: { hex: '#EAE6DF', glowHex: '#A8B5C8' },
  grey: { hex: '#636770', glowHex: '#7C5CFF' },
  white: { hex: '#F1F2F6', glowHex: '#2DD4FF' },
  'eclipse-grey': { hex: '#2B2D38', glowHex: '#7C5CFF' },
  'ponder-blue': { hex: '#263859', glowHex: '#2DD4FF' },
  'space-black': { hex: '#1D1E22', glowHex: '#7C5CFF' },
  'storm-grey': { hex: '#464C59', glowHex: '#4DA3FF' },
  platinum: { hex: '#C4C8D0', glowHex: '#2DD4FF' },
};

function makeColors(names: string[]): ProductColorVariant[] {
  return names.map((name) => {
    const key = slug(name);
    const sw = COLOR_SWATCHES[key] ?? { hex: '#7C5CFF', glowHex: '#7C5CFF' };
    return { colourKey: key, name, hex: sw.hex, glowHex: sw.glowHex };
  });
}

type Row = [
  brand: string,
  name: string,
  model: string,
  cat: Category,
  storage: string | undefined,
  colors: string[],
  base: number,
  specs: Record<string, string>,
];

const rows: Row[] = [
  // Phones (including iPhone 18 Pro Max in all 4 colours)
  ['Apple', 'iPhone 18 Pro Max', 'A3409', 'phones', '256GB', ['Desert Titanium', 'Natural Titanium', 'Black Titanium', 'White Titanium'], 548000, { Display: '6.9" Super Retina XDR OLED 120Hz', Chip: 'Apple A20 Pro', Camera: '48MP Fusion + 48MP Ultra Wide + 48MP 5x Telephoto', Battery: '4,850 mAh', Weight: '225 g', Connectivity: '5G, Wi-Fi 7, USB-C' }],
  ['Apple', 'iPhone 18 Pro Max', 'A3409', 'phones', '512GB', ['Desert Titanium', 'Natural Titanium', 'Black Titanium', 'White Titanium'], 628000, { Display: '6.9" Super Retina XDR OLED 120Hz', Chip: 'Apple A20 Pro', Camera: '48MP Fusion + 48MP Ultra Wide + 48MP 5x Telephoto', Battery: '4,850 mAh', Weight: '225 g', Connectivity: '5G, Wi-Fi 7, USB-C' }],
  ['Apple', 'iPhone 18 Pro', 'A3405', 'phones', '256GB', ['Natural Titanium', 'Desert Titanium', 'Black Titanium', 'White Titanium'], 495000, { Display: '6.3" LTPO OLED 120Hz', Chip: 'Apple A20 Pro', Camera: '48MP triple', Battery: '3,900 mAh', Weight: '199 g' }],
  ['Apple', 'iPhone 18', 'A3401', 'phones', '256GB', ['Black', 'Ultramarine', 'Teal', 'Pink'], 395000, { Display: '6.3" OLED 120Hz', Chip: 'Apple A20', Camera: '48MP + 12MP', Battery: '3,600 mAh', Weight: '172 g' }],
  ['Apple', 'iPhone 18', 'A3401', 'phones', '512GB', ['Black', 'Ultramarine', 'Teal'], 455000, { Display: '6.3" OLED 120Hz', Chip: 'Apple A20', Camera: '48MP + 12MP', Battery: '3,600 mAh', Weight: '172 g' }],
  ['Apple', 'iPhone 17', 'A3101', 'phones', '256GB', ['Blue', 'Black', 'White'], 325000, { Display: '6.3" OLED 120Hz', Chip: 'Apple A19', Camera: '48MP + 12MP', Battery: '3,500 mAh', Weight: '177 g' }],
  ['Samsung', 'Galaxy S26 Ultra', 'SM-S948B', 'phones', '512GB', ['Titanium', 'Titanium Blue', 'Titanium Violet', 'Black'], 485000, { Display: '6.9" Dynamic AMOLED 2X 120Hz', Chip: 'Snapdragon 8 Elite 2', Camera: '200MP quad', Battery: '5,000 mAh', Weight: '218 g' }],
  ['Samsung', 'Galaxy S26', 'SM-S941B', 'phones', '256GB', ['Onyx', 'Silver', 'Blue'], 335000, { Display: '6.2" AMOLED 120Hz', Chip: 'Exynos 2600', Camera: '50MP + 12MP + 10MP', Battery: '4,000 mAh', Weight: '167 g' }],
  ['Samsung', 'Galaxy A56', 'SM-A566B', 'phones', '128GB', ['Graphite', 'Silver', 'Blue'], 112000, { Display: '6.7" AMOLED 120Hz', Chip: 'Exynos 1580', Camera: '50MP + 12MP + 5MP', Battery: '5,000 mAh', Weight: '198 g' }],
  ['Google', 'Pixel 10', 'GA0710', 'phones', '256GB', ['Obsidian', 'Porcelain', 'Blue'], 285000, { Display: '6.3" OLED 120Hz', Chip: 'Tensor G5', Camera: '50MP + 48MP + 11MP', Battery: '4,700 mAh', Weight: '204 g' }],
  ['Xiaomi', 'Xiaomi 15T', '2507FPN8', 'phones', '256GB', ['Grey', 'Black', 'Silver'], 168000, { Display: '6.7" AMOLED 144Hz', Chip: 'Dimensity 9400+', Camera: '50MP Leica triple', Battery: '5,500 mAh', Weight: '195 g' }],
  ['OnePlus', 'OnePlus 14', 'CPH2701', 'phones', '256GB', ['Black', 'Silver'], 245000, { Display: '6.8" AMOLED 120Hz', Chip: 'Snapdragon 8 Elite', Camera: '50MP triple', Battery: '6,000 mAh', Weight: '213 g' }],
  // Laptops
  ['ASUS', 'ROG Strix G16', 'G614JV', 'laptops', '1TB', ['Eclipse Grey'], 485000, { Display: '16" QHD 240Hz', CPU: 'Core i9-14900HX', GPU: 'RTX 4060 8GB', RAM: '16GB DDR5', Weight: '2.5 kg' }],
  ['ASUS', 'Zenbook 14 OLED', 'UX3405', 'laptops', '1TB', ['Ponder Blue', 'Silver'], 365000, { Display: '14" 3K OLED 120Hz', CPU: 'Core Ultra 7 155H', GPU: 'Intel Arc', RAM: '32GB LPDDR5X', Weight: '1.2 kg' }],
  ['Apple', 'MacBook Air 13', 'MC6T4', 'laptops', '512GB', ['Midnight', 'Starlight', 'Silver'], 395000, { Display: '13.6" Liquid Retina', CPU: 'Apple M4', GPU: '10-core', RAM: '16GB', Weight: '1.24 kg' }],
  ['Apple', 'MacBook Pro 14', 'MCX04', 'laptops', '1TB', ['Space Black', 'Silver'], 745000, { Display: '14.2" XDR 120Hz', CPU: 'Apple M4 Pro', GPU: '20-core', RAM: '24GB', Weight: '1.6 kg' }],
  ['Lenovo', 'Legion 5i', '83DG', 'laptops', '1TB', ['Storm Grey'], 425000, { Display: '16" WQXGA 165Hz', CPU: 'Core i7-14650HX', GPU: 'RTX 4060 8GB', RAM: '16GB DDR5', Weight: '2.4 kg' }],
  ['Dell', 'XPS 13', '9350', 'laptops', '512GB', ['Platinum', 'Graphite'], 445000, { Display: '13.4" OLED 120Hz', CPU: 'Core Ultra 7 258V', GPU: 'Intel Arc 140V', RAM: '16GB LPDDR5X', Weight: '1.2 kg' }],
  ['HP', 'Pavilion 15', '15-eg3', 'laptops', '512GB', ['Silver', 'Blue'], 195000, { Display: '15.6" FHD IPS', CPU: 'Core i5-1335U', GPU: 'Intel Iris Xe', RAM: '16GB DDR4', Weight: '1.74 kg' }],
  // Components
  ['Samsung', '990 PRO NVMe SSD', 'MZ-V9P1T0', 'components', '1TB', ['Black'], 42000, { Interface: 'PCIe 4.0 x4', 'Read speed': '7,450 MB/s', 'Write speed': '6,900 MB/s', Endurance: '600 TBW', Form: 'M.2 2280' }],
  ['WD', 'Black SN850X', 'WDS100T2X0E', 'components', '1TB', ['Black'], 39500, { Interface: 'PCIe 4.0 x4', 'Read speed': '7,300 MB/s', 'Write speed': '6,300 MB/s', Endurance: '600 TBW', Form: 'M.2 2280' }],
  ['Crucial', 'T705 NVMe SSD', 'CT2000T705', 'components', '2TB', ['Black'], 98000, { Interface: 'PCIe 5.0 x4', 'Read speed': '14,500 MB/s', 'Write speed': '12,700 MB/s', Endurance: '1200 TBW', Form: 'M.2 2280' }],
  ['NVIDIA', 'GeForce RTX 5070', 'RTX5070-FE', 'components', '12GB', ['Black'], 315000, { Memory: '12GB GDDR7', Cores: '6,144 CUDA', 'Boost clock': '2.51 GHz', Power: '250 W', Ports: '3x DP, 1x HDMI' }],
  ['AMD', 'Ryzen 7 9800X3D', '100-100001084WOF', 'components', undefined, ['Silver'], 168000, { Cores: '8 / 16 threads', 'Boost clock': '5.2 GHz', Cache: '104MB', TDP: '120 W', Socket: 'AM5' }],
  ['Corsair', 'Vengeance DDR5 32GB', 'CMK32GX5M2B6000', 'components', '32GB', ['Black', 'Grey'], 36500, { Type: 'DDR5-6000', Latency: 'CL30', Kit: '2 x 16GB', Voltage: '1.35 V', Profile: 'EXPO / XMP' }],
  // Gaming
  ['Sony', 'PlayStation 5 Pro', 'CFI-7021', 'gaming', '2TB', ['White'], 275000, { Storage: '2TB SSD', Output: '8K / 4K 120Hz', Disc: 'Optional Ultra HD Blu-ray', Controller: 'DualSense', Weight: '3.1 kg' }],
  ['Microsoft', 'Xbox Series X', 'RRT-00010', 'gaming', '1TB', ['Black'], 205000, { Storage: '1TB SSD', Output: '4K 120Hz', Disc: 'Ultra HD Blu-ray', Controller: 'Xbox Wireless', Weight: '4.4 kg' }],
  ['Nintendo', 'Switch 2', 'HEG-001', 'gaming', '256GB', ['Grey', 'Black'], 185000, { Display: '7.9" LCD 120Hz', Storage: '256GB', Output: '4K docked', Battery: '5,220 mAh', Weight: '401 g' }],
  ['Logitech', 'G Pro X Superlight 2', '910-006630', 'gaming', undefined, ['White', 'Black', 'Pink'], 48500, { Sensor: 'HERO 2 32K', Weight: '60 g', Battery: '95 hours', Polling: '2,000 Hz', Connection: 'LIGHTSPEED' }],
  ['Razer', 'BlackWidow V4 Pro', 'RZ03-0468', 'gaming', undefined, ['Black'], 62000, { Switches: 'Razer Green', Layout: 'Full-size', Lighting: 'Chroma RGB', Connection: 'Wired', Extras: 'Command dial' }],
  // Headphones
  ['Sony', 'WH-1000XM6', 'WH1000XM6', 'headphones', undefined, ['Silver', 'Black', 'Midnight'], 112000, { Type: 'Over-ear ANC', Battery: '30 hours', Driver: '30 mm', Codec: 'LDAC, AAC', Weight: '254 g' }],
  ['Apple', 'AirPods Pro 3', 'MXP63', 'headphones', undefined, ['White'], 72000, { Type: 'In-ear ANC', Battery: '6 hours (30 with case)', Chip: 'H3', Codec: 'AAC', Weight: '5.3 g' }],
  ['Bose', 'QuietComfort Ultra', 'QCUH', 'headphones', undefined, ['Black', 'White'], 118000, { Type: 'Over-ear ANC', Battery: '24 hours', Driver: '35 mm', Codec: 'aptX Adaptive', Weight: '250 g' }],
  ['Samsung', 'Galaxy Buds4 Pro', 'SM-R630', 'headphones', undefined, ['Silver', 'White', 'Black'], 54000, { Type: 'In-ear ANC', Battery: '6 hours (26 with case)', Chip: 'Exynos', Codec: 'SSC UHQ', Weight: '5.4 g' }],
  // Cameras
  ['Sony', 'Alpha a7 IV', 'ILCE-7M4', 'cameras', undefined, ['Black'], 785000, { Sensor: '33MP full-frame', Video: '4K 60p', Stabilisation: '5-axis IBIS', Autofocus: 'Real-time tracking', Weight: '658 g' }],
  ['Canon', 'EOS R8', 'EOSR8', 'cameras', undefined, ['Black'], 565000, { Sensor: '24.2MP full-frame', Video: '4K 60p', Stabilisation: 'Lens IS', Autofocus: 'Dual Pixel II', Weight: '461 g' }],
  ['DJI', 'Osmo Pocket 4', 'OP4', 'cameras', undefined, ['Black'], 132000, { Sensor: '1-inch', Video: '4K 120p', Stabilisation: '3-axis gimbal', Display: '2" rotating', Weight: '179 g' }],
  ['GoPro', 'HERO13 Black', 'CHDHX-131', 'cameras', undefined, ['Black'], 118000, { Sensor: '27MP', Video: '5.3K 60p', Stabilisation: 'HyperSmooth 6.0', Waterproof: '10 m', Weight: '159 g' }],
  // Smartwatches
  ['Apple', 'Watch Series 11', 'MWWE3', 'watches', '64GB', ['Midnight', 'Silver', 'Starlight'], 148000, { Display: '46mm LTPO OLED', Chip: 'S11', Battery: '24 hours', Sensors: 'ECG, SpO2, temperature', Water: '50 m' }],
  ['Samsung', 'Galaxy Watch 8', 'SM-L330', 'watches', '32GB', ['Graphite', 'Silver'], 96000, { Display: '44mm AMOLED', Chip: 'Exynos W1000', Battery: '40 hours', Sensors: 'BioActive, ECG', Water: '50 m' }],
  ['Garmin', 'Forerunner 965', '010-02809', 'watches', '32GB', ['Black', 'White'], 142000, { Display: '1.4" AMOLED', Battery: '23 days', GPS: 'Multi-band', Sensors: 'ECG, SpO2', Water: '50 m' }],
  // Accessories
  ['Anker', '737 Power Bank 24K', 'A1257', 'accessories', undefined, ['Black'], 31500, { Capacity: '24,000 mAh', Output: '140 W', Ports: '2x USB-C, 1x USB-A', Display: 'Smart colour', Weight: '630 g' }],
  ['Apple', 'MagSafe Charger 25W', 'MA2K4', 'accessories', undefined, ['White'], 16500, { Output: '25 W', Cable: '1 m USB-C', Compatibility: 'iPhone 12 and later', Standard: 'Qi2.2', Weight: '40 g' }],
  ['Belkin', 'BoostCharge Pro 3-in-1', 'WIZ017', 'accessories', undefined, ['Black', 'White'], 58000, { Output: '15 W', Devices: 'Phone, Watch, Earbuds', Standard: 'Qi2', Stand: 'Foldable', Weight: '490 g' }],
];

export const products: Product[] = rows.map(([brand, name, model, category, storage, colors, , specs]) => {
  const availableColors = makeColors(colors);
  const first = availableColors[0];
  const id = slug(`${brand}-${name}-${storage ?? ''}`);
  const modelKey = slug(`${brand}-${name}-${model}`);
  const seoSlug = slug(`${name}${storage ? `-${storage}` : ''}-price-in-sri-lanka`);
  return {
    id,
    brand,
    name,
    model,
    modelKey,
    category,
    storage,
    color: first.name,
    colourKey: first.colourKey,
    availableColors,
    specs,
    images: [`${modelKey}-${first.colourKey}`],
    canonicalKey: [brand, name, model, storage ?? 'na'].join('|').toLowerCase(),
    seoSlug,
  };
});

const baseById = new Map(rows.map((r, i) => [products[i].id, r[6]]));

/* ---------------- Offers across real Sri Lankan retailers ---------------- */
const now = DEMO_NOW_MS;
const brandsOfficial = new Set(['Apple', 'Samsung', 'Sony', 'ASUS', 'Lenovo', 'Dell', 'HP', 'Google']);
const thirdPartyDarazSellers = ['Pettah Mobile Express', 'Colombo Gadget Direct', 'Island Tech Traders', 'Kandy Digital Deals'];

export const offers: Offer[] = products.flatMap((p) => {
  const r = rng(`offers-v2-${p.id}`);
  const base = baseById.get(p.id)!;

  // Match realistic retailers by category / brand
  const eligible = retailers.filter((ret) => ret.categories.includes(p.category) && !ret.isMarketplace);
  const picks = [...eligible].sort(() => r() - 0.5).slice(0, Math.min(eligible.length, 4 + Math.floor(r() * 3)));

  // Ensure LuxuryX, Abans, Future World, ONEi appear on flagship Apple phones
  if (p.brand === 'Apple' && p.category === 'phones') {
    for (const mustId of ['luxuryx', 'onei', 'abans', 'future-world', 'genxt', 'dialog']) {
      const found = retailers.find((x) => x.id === mustId);
      if (found && !picks.some((x) => x.id === mustId)) picks.push(found);
    }
  }

  const out: Offer[] = picks.map((ret, i) => {
    const refurb = (p.category === 'phones' || p.category === 'laptops') && !['abans', 'future-world', 'genxt', 'dialog', 'mobitel'].includes(ret.id) && r() < 0.14;
    const factor = 0.96 + r() * 0.12;
    const price = Math.round((base * factor * (refurb ? 0.82 : 1)) / 500) * 500;
    const official = !refurb && (['abans', 'future-world', 'genxt', 'singer', 'softlogic', 'dialog', 'mobitel'].includes(ret.id) || (brandsOfficial.has(p.brand) && r() < 0.6));
    // Occasionally seed a stale (>48h) listing so the stale-listing safeguard is visible
    const stale = i === picks.length - 1 && r() < 0.28;
    const hoursOld = stale ? 54 + Math.floor(r() * 36) : 1 + Math.floor(r() * 16);
    const colourPick = p.availableColors[i % p.availableColors.length]?.colourKey;
    return {
      id: `${p.id}-${ret.id}-${i}`,
      productId: p.id,
      retailerId: ret.id,
      colourKey: colourPick,
      priceLkr: price,
      inStock: r() > 0.14,
      condition: refurb ? 'refurbished' : 'new',
      warranty: refurb
        ? { type: 'seller', months: 6 }
        : official
          ? { type: 'official', months: 12 }
          : { type: 'seller', months: [6, 12][Math.floor(r() * 2)] },
      deliveryFeeLkr: r() < 0.35 ? 0 : [350, 450, 600, 850][Math.floor(r() * 4)],
      lastUpdated: new Date(now - hoursOld * 3_600_000).toISOString(),
      sourceType: ret.integrationType,
      sourceRecordId: `SRC-${ret.id.toUpperCase()}-${String(1000 + Math.floor(r() * 8999))}`,
      url: `${ret.website}/?s=${encodeURIComponent(`${p.brand} ${p.name}`)}`,
      sponsored: i === 2 && (p.id === 'apple-iphone-18-pro-max-256gb' || p.id === 'samsung-galaxy-s26-ultra-512gb'),
    };
  });

  // Add a Daraz marketplace listing (often an unverified third-party seller) to demonstrate the unknown seller safeguard
  if (r() < 0.85 || p.id.includes('iphone-18-pro-max')) {
    const verifiedMall = r() < 0.25 && !p.id.includes('iphone-18-pro-max');
    const sellerName = verifiedMall ? `${p.brand} Flagship (DarazMall)` : thirdPartyDarazSellers[Math.floor(r() * thirdPartyDarazSellers.length)];
    const darazPrice = Math.round((base * (verifiedMall ? 1.01 : 0.93)) / 500) * 500;
    out.push({
      id: `${p.id}-daraz-mp`,
      productId: p.id,
      retailerId: 'daraz',
      colourKey: p.colourKey,
      priceLkr: darazPrice,
      inStock: true,
      condition: 'new',
      warranty: verifiedMall ? { type: 'official', months: 12 } : { type: 'seller', months: 3 },
      deliveryFeeLkr: 450,
      lastUpdated: new Date(now - (2 + Math.floor(r() * 8)) * 3_600_000).toISOString(),
      sourceType: 'affiliate_feed',
      sourceRecordId: `SRC-DARAZ-${String(1000 + Math.floor(r() * 8999))}`,
      url: `https://www.daraz.lk/catalog/?q=${encodeURIComponent(`${p.brand} ${p.name}`)}`,
      marketplaceSeller: {
        name: sellerName,
        verified: verifiedMall,
        rating: verifiedMall ? 4.8 : Number((3.7 + r() * 0.7).toFixed(1)),
      },
    });
  }

  // Guarantee at least one fresh, new, in-stock non-marketplace offer
  if (!out.some((o) => o.inStock && o.condition === 'new' && o.retailerId !== 'daraz')) {
    out[0].inStock = true;
    out[0].condition = 'new';
    out[0].lastUpdated = new Date(now - 2 * 3_600_000).toISOString();
  }
  return out;
});

/* ---------------- Price history: 12 months, daily ---------------- */
function lowestNewEligible(productId: string) {
  const list = offers.filter((o) => o.productId === productId && o.inStock && o.condition === 'new' && (!o.marketplaceSeller || o.marketplaceSeller.verified));
  return Math.min(...(list.length ? list : offers.filter((o) => o.productId === productId)).map((o) => o.priceLkr));
}

export const history: Record<string, PricePoint[]> = Object.fromEntries(
  products.map((p) => {
    const r = rng(`hist-${p.id}`);
    const days = 365;
    const current = lowestNewEligible(p.id);
    const drift = 0.04 + r() * 0.12;
    const dip = r() < 0.55 ? 0.04 + r() * 0.05 : 0;
    const raw: number[] = [];
    let walk = 0;
    for (let i = 0; i < days; i++) {
      walk += (r() - 0.5) * 0.012;
      walk *= 0.985;
      const t = 1 - i / (days - 1);
      const season = Math.sin(i / 38) * 0.012;
      const promo = i % 90 > 82 ? -0.03 : 0;
      const recent = i > days - 12 ? -dip : 0;
      raw.push(1 + drift * t + walk + season + promo + recent);
    }
    const scale = current / raw[days - 1];
    const pts: PricePoint[] = raw.map((v, i) => ({
      productId: p.id,
      date: new Date(now - (days - 1 - i) * 86400000).toISOString().slice(0, 10),
      lowestPriceLkr: Math.round((v * scale) / 100) * 100,
    }));
    pts[days - 1].lowestPriceLkr = current;
    return [p.id, pts];
  }),
);

export const categoryMeta: { id: Category; label: string }[] = [
  { id: 'phones', label: 'Phones' }, { id: 'laptops', label: 'Laptops' }, { id: 'components', label: 'Components' },
  { id: 'gaming', label: 'Gaming' }, { id: 'headphones', label: 'Headphones' }, { id: 'cameras', label: 'Cameras' },
  { id: 'watches', label: 'Smartwatches' }, { id: 'accessories', label: 'Accessories' },
];
