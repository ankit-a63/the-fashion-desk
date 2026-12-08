import { api, confirmDelete, esc, renderIcons, toast } from '../core/api.js';
import { exportJewelleryPDF } from '../core/pdf-export.js';
import { svgMarkupToPngDataUrl } from './garment-studio.js';

export const JEWELLERY_CATEGORIES = [
  { id: 'Choker', body: 'Neck', label: 'Choker (Neck)', slots: 13 },
  { id: 'Necklace', body: 'Neck', label: 'Rani Haar / Layered Necklace (Neck)', slots: 15 },
  { id: 'Mangalsutra', body: 'Neck', label: 'Pendant / Mangalsutra (Neck)', slots: 13 },
  { id: 'Jhumka', body: 'Ear', label: 'Jhumka Pair (Ear)', slots: 7 },
  { id: 'Chandbali', body: 'Ear', label: 'Chandbali Pair (Ear)', slots: 9 },
  { id: 'Studs & Drops', body: 'Ear', label: 'Studs & Drops Pair (Ear)', slots: 5 },
  { id: 'Kangan / Bangles', body: 'Hand', label: 'Kangan / Bangles (Hand)', slots: 12 },
  { id: 'Bracelet', body: 'Hand', label: 'Bracelet / Cuff (Hand)', slots: 11 },
  { id: 'Haathphool', body: 'Hand', label: 'Haathphool Harness (Hand)', slots: 9 },
  { id: 'Finger Ring', body: 'Hand', label: 'Finger Ring (Hand)', slots: 7 },
  { id: 'Bajubandh', body: 'Hand', label: 'Bajubandh / Armlet (Arm)', slots: 9 },
  { id: 'Maang Tikka', body: 'Head', label: 'Maang Tikka (Head)', slots: 7 },
  { id: 'Matha Patti', body: 'Head', label: 'Matha Patti (Headband)', slots: 13 },
  { id: 'Hair Jooda Pin', body: 'Head', label: 'Hair Jooda / Bun Pin (Hair)', slots: 7 },
  { id: 'Nath / Nose Ring', body: 'Face', label: 'Nath / Nose Ring (Face)', slots: 7 },
  { id: 'Brooch / Saree Pin', body: 'Garment', label: 'Brooch / Saree Pin', slots: 7 },
  { id: 'Kamarbandh', body: 'Waist', label: 'Kamarbandh (Waist)', slots: 13 },
  { id: 'Payal / Anklet', body: 'Foot', label: 'Payal / Anklet (Foot)', slots: 11 },
];

export const PART_CATALOG = [
  { type: 'pearl', label: 'Moti (Pearl)', defaultColor: '#FAF7F0', desc: 'Lustrous round pearl' },
  { type: 'gem', label: 'Solitaire Gem', defaultColor: '#9E2438', desc: '4-prong faceted gemstone' },
  { type: 'marquise', label: 'Marquise Leaf', defaultColor: '#1E6F4E', desc: 'Elongated leaf-cut stone' },
  { type: 'emerald-cut', label: 'Baguette / Square', defaultColor: '#23468C', desc: 'Step-cut rectangular stone' },
  { type: 'kundan', label: 'Kundan Polki', defaultColor: '#F4ECDA', desc: 'Uncut foil stone in gold collar' },
  { type: 'meenakari', label: 'Meenakari Plaque', defaultColor: '#9E2438', desc: 'Scalloped enamel medallion' },
  { type: 'gold-bead', label: 'Filigree Bead', defaultColor: '#D4AF72', desc: 'Textured antique gold spacer' },
  { type: 'temple-coin', label: 'Temple Coin', defaultColor: '#D4AF72', desc: 'Heritage embossed coin charm' },
  { type: 'chandbali-frame', label: 'Chand Crescent', defaultColor: '#D4AF72', desc: 'Sculpted crescent moon frame' },
  { type: 'jhumka-bell', label: 'Jhumka Dome', defaultColor: '#D4AF72', desc: 'Ribbed hollow bell dome' },
  { type: 'drop', label: 'Teardrop Charm', defaultColor: '#FAF7F0', desc: 'Hanging pear drop' },
  { type: 'ghungroo', label: 'Ghungroo Cluster', defaultColor: '#D4AF72', desc: '3-bell miniature cluster' },
  { type: 'tassel', label: 'Latkan Tassel', defaultColor: '#FAF7F0', desc: 'Multi-pearl hanging tassel' },
  { type: 'black-bead', label: 'Black Onyx Bead', defaultColor: '#1B1A1C', desc: 'Glossy mangalsutra bead' },
];

const METAL_FINISHES = [
  { name: '22K Yellow Gold', hex: '#D4AF72', roughness: 0.2, metalness: 0.9 },
  { name: 'Rose Gold', hex: '#DDA7AC', roughness: 0.22, metalness: 0.88 },
  { name: 'Antique Brass', hex: '#B68F4C', roughness: 0.34, metalness: 0.8 },
  { name: 'Oxidised Silver', hex: '#AEB6C2', roughness: 0.36, metalness: 0.82 },
  { name: 'Platinum / White Gold', hex: '#E8ECF2', roughness: 0.14, metalness: 0.94 },
];

const GEM_PRESETS = [
  { name: 'Pearl Ivory', hex: '#FAF7F0' },
  { name: 'Ruby', hex: '#9E2438' },
  { name: 'Emerald', hex: '#1E6F4E' },
  { name: 'Sapphire', hex: '#23468C' },
  { name: 'Kundan Polki', hex: '#F4ECDA' },
  { name: 'Turquoise', hex: '#2E8C8E' },
  { name: 'Amethyst', hex: '#6E4487' },
  { name: 'Black Onyx', hex: '#1B1A1C' },
];

function getBaseCurvePoints(category, slotCount = 13) {
  const pts = [];
  if (category === 'Choker' || category === 'Necklace' || category === 'Mangalsutra' || category === 'Matha Patti') {
    const yDip = category === 'Choker' ? 0.56 : (category === 'Matha Patti' ? -0.45 : (category === 'Mangalsutra' ? 0.96 : 1.14));
    const yTop = category === 'Matha Patti' ? 0.45 : 0.80;
    const xSpread = category === 'Choker' ? 1.56 : 1.68;
    const zBase = category === 'Matha Patti' ? 0.08 : 0.14;
    const zCurve = category === 'Matha Patti' ? 0.35 : 0.34;
    for (let i = 0; i < slotCount; i++) {
      const t = (i / Math.max(1, slotCount - 1)) * 2 - 1;
      const x = t * xSpread;
      const y = yTop - (1 - t * t) * yDip;
      // Keep the entire necklace arc & hanging drops well in front of the velvet bust surface
      const z = zBase + (1 - t * t) * zCurve;
      pts.push({ x, y, z, rotZ: category === 'Matha Patti' ? t * 0.35 : -t * 0.42 });
    }
    return pts;
  }
  if (category === 'Jhumka' || category === 'Chandbali' || category === 'Studs & Drops') {
    for (let i = 0; i < slotCount; i++) {
      const frac = i / Math.max(1, slotCount - 1);
      pts.push({ x: -0.98, y: 0.98 - frac * 1.82, z: 0.05, rotZ: 0, mirrorX: 0.98 });
    }
    return pts;
  }
  if (category === 'Kangan / Bangles' || category === 'Bracelet' || category === 'Bajubandh') {
    const r = category === 'Bajubandh' ? 1.3 : 1.22;
    for (let i = 0; i < slotCount; i++) {
      const ang = (i / slotCount) * Math.PI * 2;
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r * Math.sin(0.35), z: Math.sin(ang) * r * Math.cos(0.35), rotZ: 0 });
    }
    return pts;
  }
  if (category === 'Haathphool') {
    const preset = [
      { x: -0.92, y: -0.96, z: 0.1 }, { x: -0.46, y: -0.99, z: 0.15 }, { x: 0, y: -1.02, z: 0.18 },
      { x: 0.46, y: -0.99, z: 0.15 }, { x: 0.92, y: -0.96, z: 0.1 },
      { x: 0, y: -0.15, z: 0.25 },
      { x: -0.58, y: 0.86, z: 0.12 }, { x: 0, y: 1.06, z: 0.12 }, { x: 0.58, y: 0.84, z: 0.12 },
    ];
    return preset.slice(0, slotCount);
  }
  if (category === 'Finger Ring') {
    const r = 0.88;
    for (let i = 0; i < slotCount; i++) {
      const ang = Math.PI * 0.5 + ((i - Math.floor(slotCount / 2)) * 0.36);
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, z: 0, rotZ: ang - Math.PI / 2 });
    }
    return pts;
  }
  if (category === 'Maang Tikka' || category === 'Hair Jooda Pin') {
    for (let i = 0; i < slotCount; i++) {
      const frac = i / Math.max(1, slotCount - 1);
      pts.push({ x: 0, y: 1.22 - frac * 2.05, z: frac * 0.15, rotZ: 0 });
    }
    return pts;
  }
  if (category === 'Nath / Nose Ring') {
    const r = 0.92;
    for (let i = 0; i < slotCount; i++) {
      const ang = -Math.PI * 0.22 - (i / Math.max(1, slotCount - 1)) * Math.PI * 0.78;
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, z: 0.05, rotZ: 0 });
    }
    return pts;
  }
  if (category === 'Brooch / Saree Pin') {
    for (let i = 0; i < slotCount; i++) {
      const t = (i / Math.max(1, slotCount - 1)) * 2 - 1;
      pts.push({ x: t * 1.15, y: Math.sin(t * Math.PI) * 0.22, z: 0.1, rotZ: 0 });
    }
    return pts;
  }
  // Kamarbandh / Payal
  for (let i = 0; i < slotCount; i++) {
    const t = (i / Math.max(1, slotCount - 1)) * 2 - 1;
    pts.push({ x: t * 1.55, y: 0.45 - (1 - t * t) * 0.65, z: (1 - Math.abs(t)) * 0.35, rotZ: -t * 0.28 });
  }
  return pts;
}

export function buildDefaultParts(category, metalColor, gemColor, accentColor) {
  if (category === 'Mangalsutra') {
    return [
      { id: 'p1', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p2', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p3', type: 'gold-bead', color: metalColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p4', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p5', type: 'pearl', color: accentColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p6', type: 'meenakari', color: gemColor, scale: 1.2, dropType: 'short-pearl', tilt: 0 },
      { id: 'p7', type: 'pearl', color: accentColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p8', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p9', type: 'gold-bead', color: metalColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p10', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p11', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropType: 'none', tilt: 0 },
    ];
  }
  if (category === 'Jhumka') {
    return [
      { id: 'p1', type: 'kundan', color: gemColor, scale: 1.15, dropType: 'none', tilt: 0 },
      { id: 'p2', type: 'gold-bead', color: metalColor, scale: 0.85, dropType: 'none', tilt: 0 },
      { id: 'p3', type: 'jhumka-bell', color: metalColor, scale: 1.2, dropType: 'none', tilt: 0 },
      { id: 'p4', type: 'tassel', color: accentColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p5', type: 'ghungroo', color: metalColor, scale: 0.95, dropType: 'none', tilt: 0 },
    ];
  }
  if (category === 'Chandbali') {
    return [
      { id: 'p1', type: 'gem', color: gemColor, scale: 1.05, dropType: 'none', tilt: 0 },
      { id: 'p2', type: 'chandbali-frame', color: metalColor, scale: 1.15, dropType: 'short-pearl', tilt: 0 },
      { id: 'p3', type: 'meenakari', color: gemColor, scale: 0.9, dropType: 'long-pearl', tilt: 0 },
      { id: 'p4', type: 'tassel', color: accentColor, scale: 1.0, dropType: 'none', tilt: 0 },
    ];
  }
  if (category === 'Studs & Drops') {
    return [
      { id: 'p1', type: 'gem', color: gemColor, scale: 1.25, dropType: 'none', tilt: 0 },
      { id: 'p2', type: 'marquise', color: gemColor, scale: 1.05, dropType: 'none', tilt: 0 },
      { id: 'p3', type: 'drop', color: accentColor, scale: 1.1, dropType: 'none', tilt: 0 },
    ];
  }
  if (category === 'Kangan / Bangles' || category === 'Bracelet' || category === 'Bajubandh') {
    const arr = [];
    for (let i = 0; i < 10; i++) {
      arr.push({
        id: 'p' + (i + 1),
        type: i % 2 === 0 ? 'kundan' : 'emerald-cut',
        color: i % 2 === 0 ? accentColor : gemColor,
        scale: 1.0,
        dropType: 'none',
        tilt: 0,
      });
    }
    return arr;
  }
  if (category === 'Haathphool') {
    return [
      { id: 'p1', type: 'pearl', color: accentColor, scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p2', type: 'kundan', color: gemColor, scale: 0.95, dropType: 'none', tilt: 0 },
      { id: 'p3', type: 'gold-bead', color: metalColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p4', type: 'kundan', color: gemColor, scale: 0.95, dropType: 'none', tilt: 0 },
      { id: 'p5', type: 'pearl', color: accentColor, scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p6', type: 'meenakari', color: gemColor, scale: 1.25, dropType: 'none', tilt: 0 },
      { id: 'p7', type: 'gem', color: gemColor, scale: 0.9, dropType: 'none', tilt: 0 },
      { id: 'p8', type: 'kundan', color: accentColor, scale: 1.0, dropType: 'none', tilt: 0 },
      { id: 'p9', type: 'gem', color: gemColor, scale: 0.9, dropType: 'none', tilt: 0 },
    ];
  }
  if (category === 'Finger Ring') {
    return [
      { id: 'p1', type: 'marquise', color: accentColor, scale: 0.8, dropType: 'none', tilt: -25 },
      { id: 'p2', type: 'gem', color: gemColor, scale: 1.35, dropType: 'none', tilt: 0 },
      { id: 'p3', type: 'marquise', color: accentColor, scale: 0.8, dropType: 'none', tilt: 25 },
    ];
  }
  if (category === 'Maang Tikka' || category === 'Nath / Nose Ring' || category === 'Hair Jooda Pin') {
    return [
      { id: 'p1', type: 'pearl', color: accentColor, scale: 0.8, dropType: 'none', tilt: 0 },
      { id: 'p2', type: 'gold-bead', color: metalColor, scale: 0.85, dropType: 'none', tilt: 0 },
      { id: 'p3', type: 'pearl', color: accentColor, scale: 0.8, dropType: 'none', tilt: 0 },
      { id: 'p4', type: 'chandbali-frame', color: metalColor, scale: 1.1, dropType: 'short-pearl', tilt: 0 },
      { id: 'p5', type: 'drop', color: accentColor, scale: 1.0, dropType: 'none', tilt: 0 },
    ];
  }
  // Choker / Necklace / Matha Patti / Brooch / Kamarbandh / Payal
  return [
    { id: 'p1', type: 'pearl', color: accentColor, scale: 0.85, dropType: 'none', tilt: 0 },
    { id: 'p2', type: 'kundan', color: gemColor, scale: 0.88, dropType: 'short-pearl', tilt: 0 },
    { id: 'p3', type: 'pearl', color: accentColor, scale: 0.85, dropType: 'none', tilt: 0 },
    { id: 'p4', type: 'emerald-cut', color: gemColor, scale: 0.92, dropType: 'short-pearl', tilt: 0 },
    { id: 'p5', type: 'gold-bead', color: metalColor, scale: 0.9, dropType: 'none', tilt: 0 },
    { id: 'p6', type: 'meenakari', color: gemColor, scale: 1.08, dropType: 'tassel', tilt: 0 },
    { id: 'p7', type: 'gold-bead', color: metalColor, scale: 0.9, dropType: 'none', tilt: 0 },
    { id: 'p8', type: 'emerald-cut', color: gemColor, scale: 0.92, dropType: 'short-pearl', tilt: 0 },
    { id: 'p9', type: 'pearl', color: accentColor, scale: 0.85, dropType: 'none', tilt: 0 },
    { id: 'p10', type: 'kundan', color: gemColor, scale: 0.88, dropType: 'short-pearl', tilt: 0 },
    { id: 'p11', type: 'pearl', color: accentColor, scale: 0.85, dropType: 'none', tilt: 0 },
  ];
}

// 2D SVG Fallback (also used by Portfolio Lookbooks)
export function renderJewellerySVG(item) {
  const cat = item.category || 'Choker';
  const metal = item.metal_color || '#D4AF72';
  const gem = item.gem_color || '#9E2438';
  const accent = item.accent_color || '#FAF7F0';
  const parts = Array.isArray(item.config?.parts) ? item.config.parts : buildDefaultParts(cat, metal, gem, accent);
  const pts = getBaseCurvePoints(cat, Math.max(parts.length, 5));

  let art = '';
  if (cat === 'Kangan / Bangles' || cat === 'Bracelet' || cat === 'Bajubandh') {
    art += `<ellipse cx="180" cy="165" rx="95" ry="42" fill="none" stroke="${esc(metal)}" stroke-width="10"/>`;
  } else if (cat === 'Finger Ring') {
    art += `<circle cx="180" cy="170" r="65" fill="none" stroke="${esc(metal)}" stroke-width="9"/>`;
  } else {
    art += `<path d="M 70 110 Q 180 230 290 110" fill="none" stroke="${esc(metal)}" stroke-width="4"/>`;
  }

  parts.forEach((p, idx) => {
    const slot = pts[idx % pts.length];
    const sx = 180 + slot.x * 75;
    const sy = 165 - slot.y * 75;
    const r = (p.type === 'meenakari' || p.type === 'jhumka-bell' || p.type === 'chandbali-frame' ? 14 : 8) * Number(p.scale || 1);
    art += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(p.color || gem)}" stroke="${esc(metal)}" stroke-width="2"/>`;
    if (p.dropType && p.dropType !== 'none') {
      art += `<line x1="${sx.toFixed(1)}" y1="${(sy + r).toFixed(1)}" x2="${sx.toFixed(1)}" y2="${(sy + r + 14).toFixed(1)}" stroke="${esc(metal)}" stroke-width="1.2"/>`;
      art += `<circle cx="${sx.toFixed(1)}" cy="${(sy + r + 17).toFixed(1)}" r="4" fill="${esc(accent)}" stroke="${esc(metal)}" stroke-width="0.9"/>`;
    }
  });

  return `<svg viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cat)} jewellery illustration">
    <rect x="0" y="0" width="360" height="320" fill="#171411"/>
    <rect x="10" y="10" width="340" height="300" fill="none" stroke="rgba(212,175,114,0.28)" stroke-width="1"/>
    ${art}
    <text x="20" y="30" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#D4AF72">${esc(cat.toUpperCase())} · ${parts.length} ELEMENTS</text>
  </svg>`;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export async function render(container) {
  let items = [];
  let collections = [];
  let profile = {};
  let filterBody = 'All';
  let selectedPartIdx = -1;
  let targetSlotIdx = -1; // Allows clicking any empty ghost slot on 3D frame
  let autoRotate = false; // Manual orbit ONLY by default!
  let showDisplayStand = true;
  let animId = null;
  let renderer = null;

  try {
    const [jRes, cRes, pRes] = await Promise.all([
      api.get('api/jewellery.php'),
      api.get('api/collections.php'),
      api.get('api/profile.php'),
    ]);
    items = jRes.jewellery || [];
    collections = cRes.collections || [];
    profile = pRes.profile || {};
  } catch (err) {
    toast(err.message, 'error');
  }

  const first = items[0];
  const initCat = first?.category || 'Choker';
  const initMetal = first?.metal_color || '#D4AF72';
  const initGem = first?.gem_color || '#9E2438';
  const initAccent = first?.accent_color || '#FAF7F0';

  const active = {
    id: first?.id || null,
    style_code: first?.style_code || 'FV-JW-001',
    title: first?.title || 'Royal Kundan Choker',
    category: initCat,
    body_part: first?.body_part || 'Neck',
    collection_id: first?.collection_id || '',
    status: first?.status || 'Draft',
    metal_finish: first?.metal_finish || '22K Yellow Gold',
    metal_color: initMetal,
    gem_color: initGem,
    accent_color: initAccent,
    config: {
      ...(first?.config || {}),
      parts: Array.isArray(first?.config?.parts) && first.config.parts.length
        ? JSON.parse(JSON.stringify(first.config.parts))
        : buildDefaultParts(initCat, initMetal, initGem, initAccent),
    },
    design_notes: first?.design_notes || '',
    version_number: first?.version_number || 1,
    version_history: first?.version_history || [],
  };

  container.innerHTML = `
    <div class="fv-page-head">
      <div>
        <div class="fv-eyebrow">Professional 3D Kaarigar Workbench — Assemble &amp; Customize Every Element</div>
        <h1 class="fv-page-title">3D Jewellery Design Studio</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-new-btn"><i data-lucide="plus"></i><span>New Empty Frame</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-ver-btn"><i data-lucide="git-branch"></i><span>Save New Version</span></button>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="jw-save-btn"><i data-lucide="save"></i><span>Save Design</span></button>
        <button type="button" class="fv-btn-rose fv-btn-sm" id="jw-pdf-btn"><i data-lucide="file-down"></i><span>Spec Sheet PDF</span></button>
      </div>
    </div>

    <div class="row g-3">
      <!-- Left: 14-Element 3D Tray + Assembled Sequence + Saved Pieces -->
      <div class="col-lg-3 vstack gap-3">
        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase" style="color:var(--fv-gold);">1. 3D Jewellery Elements</strong>
          </div>
          <div class="fv-card-body p-2">
            <div class="row g-1">
              ${PART_CATALOG.map((part) => `
                <div class="col-6">
                  <button type="button" class="fv-btn-secondary fv-btn-sm w-100 justify-content-start text-start py-1 px-2" data-add-part="${part.type}" title="${esc(part.desc)}">
                    <span class="fv-swatch" style="width:10px;height:10px;background:${part.defaultColor};"></span>
                    <span class="text-truncate" style="font-size:0.72rem;">+ ${esc(part.label)}</span>
                  </button>
                </div>
              `).join('')}
            </div>
            <div class="d-flex gap-1 mt-2 pt-2 border-top">
              <button type="button" class="fv-btn-secondary fv-btn-sm flex-grow-1 py-1" id="jw-auto-string" style="font-size:0.72rem;">Auto-String</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-1 text-danger" id="jw-clear-parts" style="font-size:0.72rem;">Clear All</button>
            </div>
          </div>
        </div>

        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase">Assembled (<span id="jw-parts-count">${active.config.parts.length}</span>)</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" id="jw-mirror-btn" title="Mirror left half to right">Mirror L↔R</button>
          </div>
          <div class="list-group list-group-flush" id="jw-parts-list" style="max-height:220px; overflow-y:auto;"></div>
        </div>

        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Saved Pieces (${items.length})</strong></div>
          <div class="p-2 border-bottom d-flex flex-wrap gap-1">
            ${['All', 'Neck', 'Ear', 'Hand', 'Head', 'Face', 'Waist', 'Foot', 'Garment'].map((bp) =>
              `<button type="button" class="fv-btn-sm ${bp === filterBody ? 'fv-btn-primary' : 'fv-btn-secondary'} py-0 px-2" data-jw-filter="${bp}">${bp}</button>`
            ).join('')}
          </div>
          <div class="list-group list-group-flush" id="jw-list" style="max-height:200px; overflow-y:auto;"></div>
        </div>
      </div>

      <!-- Center: Interactive 3D CAD Stage (Manual Drag-to-Orbit Only) -->
      <div class="col-lg-5">
        <div class="fv-card p-3 mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div>
              <span class="fv-badge fv-badge-gold" id="jw-ver-badge">v${active.version_number}</span>
              <span class="fv-badge ms-1" id="jw-code-badge">${esc(active.style_code)}</span>
              <span class="fv-badge fv-badge-rose ms-1" id="jw-body-badge">${esc(active.body_part)}</span>
            </div>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-cam-angle="front">Front</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-cam-angle="threequarter">3/4</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-cam-angle="closeup">Zoom</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" id="jw-stand-toggle">Stand: On</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" id="jw-spin-toggle">Turntable: Off</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" id="jw-export-png"><i data-lucide="download"></i><span>PNG</span></button>
            </div>
          </div>

          <!-- 3D Viewport -->
          <div class="position-relative border rounded-1 overflow-hidden" style="background:radial-gradient(circle at 50% 35%, #2B241D 0%, #110E0C 82%); height:450px;">
            <canvas id="jw-3d-canvas" style="width:100%; height:100%; display:block; cursor:grab;"></canvas>
            <div id="jw-2d-fallback" class="d-none p-3 text-center"></div>
            <div class="position-absolute bottom-0 start-0 end-0 px-3 py-2 d-flex justify-content-between align-items-center" style="background:rgba(15,13,11,0.78); font-size:0.73rem; pointer-events:none;">
              <span style="color:#D4AF72;">Drag anywhere to rotate 360° · Scroll to zoom · Click any moti/slot</span>
              <span class="fv-muted" id="jw-sel-hint">Ready</span>
            </div>
          </div>
        </div>

        <!-- Single-Element Precision Inspector -->
        <div class="fv-card mb-3" id="jw-part-inspector"></div>

        <!-- Version History -->
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Design Version History</strong></div>
          <div class="fv-card-body p-3" id="jw-versions-box"></div>
        </div>
      </div>

      <!-- Right: Base Frame, Metal & Gemstone Settings -->
      <div class="col-lg-4">
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">2. Frame, Metal &amp; Stone Palette</strong></div>
          <div class="fv-card-body p-3 vstack gap-2">
            <div class="row g-2">
              <div class="col-8"><label class="form-label mb-1" for="jw-title">Piece Name</label><input class="form-control form-control-sm" id="jw-title" value="${esc(active.title)}"></div>
              <div class="col-4"><label class="form-label mb-1" for="jw-code">Style Code</label><input class="form-control form-control-sm" id="jw-code" value="${esc(active.style_code)}"></div>
            </div>

            <div class="row g-2">
              <div class="col-7">
                <label class="form-label mb-1" for="jw-cat">Jewellery Base Type</label>
                <select class="form-select form-select-sm" id="jw-cat">
                  ${JEWELLERY_CATEGORIES.map((c) => `<option value="${c.id}" data-body="${c.body}" ${c.id === active.category ? 'selected' : ''}>${c.label}</option>`).join('')}
                </select>
              </div>
              <div class="col-5">
                <label class="form-label mb-1" for="jw-status">Status</label>
                <select class="form-select form-select-sm" id="jw-status">
                  ${['Draft','In Review','Finalized'].map((s) => `<option value="${s}" ${s === active.status ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>

            <div>
              <div class="small fw-semibold mb-1">Base Metal Finish (<span id="jw-metal-name">${esc(active.metal_finish)}</span>)</div>
              <div class="d-flex flex-wrap gap-1 align-items-center">
                ${METAL_FINISHES.map((m) => `<button type="button" class="fv-swatch" data-metal="${esc(m.hex)}" data-mname="${esc(m.name)}" style="background:${m.hex};" title="${esc(m.name)}"></button>`).join('')}
                <input type="color" id="jw-m-col" value="${esc(active.metal_color)}" class="form-control form-control-color ms-1" style="width:36px;height:28px;" aria-label="Custom Metal Colour">
              </div>
            </div>

            <div>
              <div class="small fw-semibold mb-1">Active Gem &amp; Pearl Colours</div>
              <div class="d-flex flex-wrap gap-1 align-items-center">
                ${GEM_PRESETS.map((g) => `<button type="button" class="fv-swatch" data-gem="${esc(g.hex)}" style="background:${g.hex};" title="${esc(g.name)}"></button>`).join('')}
                <input type="color" id="jw-g-col" value="${esc(active.gem_color)}" class="form-control form-control-color ms-1" style="width:36px;height:28px;" aria-label="Primary Gem Colour">
                <input type="color" id="jw-a-col" value="${esc(active.accent_color)}" class="form-control form-control-color" style="width:36px;height:28px;" aria-label="Pearl Accent Colour">
              </div>
            </div>

            <div>
              <label class="form-label mb-1" for="jw-col">Assign to Collection</label>
              <select class="form-select form-select-sm" id="jw-col">
                <option value="">— Unassigned —</option>
                ${collections.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(active.collection_id) ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="form-label mb-1" for="jw-notes">Karigar / Craftsmanship Notes</label>
              <textarea class="form-control form-control-sm" id="jw-notes" rows="4" placeholder="Specify bead sequence, meenakari enameling, clasp type, setting notes...">${esc(active.design_notes)}</textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  renderIcons(container);

  // =========================================================
  // THREE.JS 3D PRO JEWELLERY WORKBENCH
  // =========================================================
  const canvas3d = document.getElementById('jw-3d-canvas');
  const fallback2d = document.getElementById('jw-2d-fallback');
  let scene = null;
  let camera = null;
  let standGroup = null;
  let rootGroup = null;
  let interactiveTargets = [];
  let animatedPopIns = [];
  let raycaster = null;
  let pointerVec = null;

  function init3D() {
    if (!window.THREE || !hasWebGL() || !canvas3d) {
      canvas3d?.classList.add('d-none');
      fallback2d?.classList.remove('d-none');
      return;
    }
    const THREE = window.THREE;
    scene = new THREE.Scene();

    const w = canvas3d.clientWidth || 440;
    const h = canvas3d.clientHeight || 450;
    camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 50);
    camera.position.set(0, 0.3, 5.1);
    camera.lookAt(0, -0.05, 0);

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    // Studio Lighting (Key, Rim, Overhead Specular, Bottom Fill)
    scene.add(new THREE.AmbientLight(0xfff5e4, 0.95));
    const key = new THREE.DirectionalLight(0xffe9c8, 2.5);
    key.position.set(3.5, 5.5, 4.5);
    scene.add(key);
    const rim = new THREE.PointLight(0xdf949d, 1.9, 15);
    rim.position.set(-3.2, 2.2, -2.5);
    scene.add(rim);
    const sparkle = new THREE.PointLight(0xffffff, 1.4, 12);
    sparkle.position.set(-1.5, 3.8, 3.5);
    scene.add(sparkle);
    const fill = new THREE.PointLight(0xd4af72, 1.2, 12);
    fill.position.set(0, -2.6, 3);
    scene.add(fill);

    // Velvet Display Pedestal Group (toggleable)
    standGroup = new THREE.Group();
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.72, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x191613, roughness: 0.65, metalness: 0.15 })
    );
    plinth.position.y = -1.65;
    standGroup.add(plinth);
    const plinthGold = new THREE.Mesh(
      new THREE.TorusGeometry(1.61, 0.016, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0xd4af72, roughness: 0.2, metalness: 0.92 })
    );
    plinthGold.rotation.x = Math.PI / 2;
    plinthGold.position.y = -1.58;
    standGroup.add(plinthGold);
    scene.add(standGroup);

    rootGroup = new THREE.Group();
    scene.add(rootGroup);

    raycaster = new THREE.Raycaster();
    pointerVec = new THREE.Vector2();

    // Rotate ONLY when dragged (or when Turntable toggle is turned ON)
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;

    canvas3d.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas3d.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging || !rootGroup) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      rootGroup.rotation.y += dx * 0.011;
      rootGroup.rotation.x = Math.max(-0.85, Math.min(0.85, rootGroup.rotation.x + dy * 0.009));
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      canvas3d.style.cursor = 'grab';
      if (moved < 6 && e.target === canvas3d) {
        const rect = canvas3d.getBoundingClientRect();
        pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerVec, camera);
        const hits = raycaster.intersectObjects(interactiveTargets, true);
        if (hits.length) {
          let obj = hits[0].object;
          while (obj && obj.userData?.partIdx === undefined && obj.userData?.slotIdx === undefined) obj = obj.parent;
          if (obj?.userData?.partIdx !== undefined) {
            selectedPartIdx = obj.userData.partIdx;
            targetSlotIdx = -1;
            renderPartsList();
            renderInspector();
            rebuild3DJewellery();
          } else if (obj?.userData?.slotIdx !== undefined) {
            targetSlotIdx = obj.userData.slotIdx;
            selectedPartIdx = -1;
            document.getElementById('jw-sel-hint').textContent = `Slot #${targetSlotIdx + 1} targeted — click any element to place!`;
            rebuild3DJewellery();
          }
        }
      }
    });

    canvas3d.addEventListener('wheel', (e) => {
      e.preventDefault();
      camera.position.z = Math.max(2.4, Math.min(7.8, camera.position.z + e.deltaY * 0.003));
    }, { passive: false });

    const tick = () => {
      animId = requestAnimationFrame(tick);
      if (autoRotate && !dragging && rootGroup) {
        rootGroup.rotation.y += 0.0045;
      }
      for (let i = animatedPopIns.length - 1; i >= 0; i--) {
        const p = animatedPopIns[i];
        p.progress = Math.min(1, p.progress + 0.11);
        const s = p.progress < 0.7 ? (p.progress / 0.7) * 1.15 : 1.15 - ((p.progress - 0.7) / 0.3) * 0.15;
        p.group.scale.setScalar(p.baseScale * s);
        if (p.progress >= 1) animatedPopIns.splice(i, 1);
      }
      renderer.render(scene, camera);
    };
    tick();
  }

  function addHangingDrop(parent, dropType, metalMat, accentColor) {
    if (!dropType || dropType === 'none') return;
    const THREE = window.THREE;
    const pearlMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.14, metalness: 0.15 });
    const h = new THREE.Group();
    if (dropType === 'short-pearl' || dropType === 'long-pearl') {
      const len = dropType === 'long-pearl' ? 0.24 : 0.13;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, len, 6), metalMat);
      wire.position.y = -0.11 - len / 2;
      h.add(wire);
      const moti = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), pearlMat);
      moti.position.y = -0.13 - len;
      h.add(moti);
    } else if (dropType === 'ghungroo') {
      [-0.045, 0, 0.045].forEach((ox, idx) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 6), metalMat);
        stem.position.set(ox, -0.16, 0);
        h.add(stem);
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), metalMat);
        bell.position.set(ox, -0.23 - (idx === 1 ? 0.03 : 0), 0);
        h.add(bell);
      });
    } else if (dropType === 'tassel') {
      [-0.06, 0, 0.06].forEach((ox, col) => {
        const count = col === 1 ? 3 : 2;
        for (let r = 0; r < count; r++) {
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), pearlMat);
          p.position.set(ox, -0.18 - r * 0.085, 0);
          h.add(p);
        }
      });
    }
    parent.add(h);
  }

  function create3DPartMesh(part, metalMat, isSelected, popIn = false) {
    const THREE = window.THREE;
    const g = new THREE.Group();
    const sc = Number(part.scale || 1);
    const colHex = part.color || active.gem_color;

    const pearlMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.13, metalness: 0.14 });
    const gemMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.05, metalness: 0.28, flatShading: true });
    const enamelMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.18, metalness: 0.12 });

    if (part.type === 'pearl' || part.type === 'black-bead') {
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 22, 22), part.type === 'black-bead' ? new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.08, metalness: 0.4 }) : pearlMat));
    } else if (part.type === 'gold-bead') {
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 18), metalMat));
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 8, 22), metalMat));
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.014, 8, 22), metalMat);
      r2.rotation.y = Math.PI / 2;
      g.add(r2);
    } else if (part.type === 'gem') {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.055, 8), metalMat);
      bezel.rotation.x = Math.PI / 2;
      g.add(bezel);
      const stone = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), gemMat);
      stone.scale.set(1, 1, 0.65);
      stone.position.z = 0.035;
      g.add(stone);
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
        const prong = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), metalMat);
        prong.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.045);
        g.add(prong);
      }
    } else if (part.type === 'marquise') {
      const frame = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), metalMat);
      frame.scale.set(0.55, 1.25, 0.32);
      g.add(frame);
      const stone = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), gemMat);
      stone.scale.set(0.48, 1.12, 0.45);
      stone.position.z = 0.025;
      g.add(stone);
    } else if (part.type === 'emerald-cut') {
      const collet = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.06), metalMat);
      g.add(collet);
      const stone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.21, 0.07), gemMat);
      stone.position.z = 0.02;
      g.add(stone);
    } else if (part.type === 'kundan') {
      const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.13, 0.055, 6), metalMat);
      frame.rotation.x = Math.PI / 2;
      g.add(frame);
      const polki = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.065, 6), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.1, metalness: 0.35 }));
      polki.rotation.x = Math.PI / 2;
      polki.position.z = 0.022;
      g.add(polki);
    } else if (part.type === 'meenakari') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.045, 24), metalMat);
      disc.rotation.x = Math.PI / 2;
      g.add(disc);
      const enamel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.052, 24), enamelMat);
      enamel.rotation.x = Math.PI / 2;
      g.add(enamel);
      const centre = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), new THREE.MeshStandardMaterial({ color: active.accent_color, roughness: 0.12, metalness: 0.2 }));
      centre.position.z = 0.035;
      g.add(centre);
      for (let h = 0; h < 10; h++) {
        const a = (h / 10) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), metalMat);
        bead.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.02);
        g.add(bead);
      }
    } else if (part.type === 'temple-coin') {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 24), metalMat);
      coin.rotation.x = Math.PI / 2;
      coin.position.y = -0.12;
      g.add(coin);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.014, 8, 24), metalMat);
      rim.position.set(0, -0.12, 0.015);
      g.add(rim);
      const gemCenter = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), gemMat);
      gemCenter.position.set(0, -0.12, 0.02);
      g.add(gemCenter);
    } else if (part.type === 'chandbali-frame') {
      const outer = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 12, 32, Math.PI * 1.45), metalMat);
      outer.rotation.z = Math.PI * 0.78;
      g.add(outer);
      const innerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), gemMat);
      innerGem.position.y = -0.02;
      g.add(innerGem);
    } else if (part.type === 'jhumka-bell') {
      const domePts = [
        new THREE.Vector2(0.02, 0.15),
        new THREE.Vector2(0.13, 0.11),
        new THREE.Vector2(0.25, -0.03),
        new THREE.Vector2(0.29, -0.18),
        new THREE.Vector2(0.25, -0.18),
      ];
      g.add(new THREE.Mesh(new THREE.LatheGeometry(domePts, 26), metalMat));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 10, 28), metalMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.18;
      g.add(rim);
    } else if (part.type === 'drop') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 14), metalMat);
      ring.position.y = -0.04;
      g.add(ring);
      const pear = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.23, 18), pearlMat);
      pear.rotation.z = Math.PI;
      pear.position.y = -0.18;
      g.add(pear);
    } else if (part.type === 'ghungroo') {
      addHangingDrop(g, 'ghungroo', metalMat, active.accent_color);
    } else if (part.type === 'tassel') {
      addHangingDrop(g, 'tassel', metalMat, colHex);
    }

    if (part.dropType && part.dropType !== 'none' && part.type !== 'ghungroo' && part.type !== 'tassel') {
      addHangingDrop(g, part.dropType, metalMat, active.accent_color);
    }

    if (part.tilt) {
      g.rotation.z += (Number(part.tilt) * Math.PI) / 180;
    }

    if (isSelected) {
      const selRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.016, 8, 28), new THREE.MeshBasicMaterial({ color: 0xfbe5a8 }));
      g.add(selRing);
    }

    if (popIn) {
      g.scale.setScalar(0.1);
      animatedPopIns.push({ group: g, baseScale: sc, progress: 0 });
    } else {
      g.scale.setScalar(sc);
    }
    return g;
  }

  function rebuild3DJewellery(popNewestIdx = -1) {
    if (!rootGroup || !window.THREE) {
      if (fallback2d) fallback2d.innerHTML = renderJewellerySVG(active);
      return;
    }
    const THREE = window.THREE;
    if (standGroup) standGroup.visible = showDisplayStand;
    while (rootGroup.children.length) rootGroup.remove(rootGroup.children[0]);
    interactiveTargets = [];

    const finishObj = METAL_FINISHES.find((m) => m.name === active.metal_finish) || METAL_FINISHES[0];
    const metalMat = new THREE.MeshStandardMaterial({
      color: active.metal_color || '#D4AF72',
      roughness: finishObj.roughness,
      metalness: finishObj.metalness,
    });

    const cat = active.category;
    const catMeta = JEWELLERY_CATEGORIES.find((c) => c.id === cat) || JEWELLERY_CATEGORIES[0];
    const parts = active.config.parts || [];
    const totalSlots = Math.max(catMeta.slots, parts.length);
    const pts = getBaseCurvePoints(cat, totalSlots);

    // Optional Velvet Bust for Neck Pieces when Display Stand is On
    // Flattened Z-profile & recessed behind z <= -0.04 so beads and pendants never clip inside the bust
    if (showDisplayStand && (cat === 'Choker' || cat === 'Necklace' || cat === 'Mangalsutra')) {
      const bustPts = [
        new THREE.Vector2(0.0, -1.55),
        new THREE.Vector2(1.42, -1.45),
        new THREE.Vector2(1.24, -0.35),
        new THREE.Vector2(0.64, 0.55),
        new THREE.Vector2(0.50, 1.15),
        new THREE.Vector2(0.0, 1.2),
      ];
      const bust = new THREE.Mesh(
        new THREE.LatheGeometry(bustPts, 36),
        new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.88, metalness: 0.04 })
      );
      bust.scale.set(1.0, 1.0, 0.36);
      bust.position.set(0, 0.06, -0.54);
      rootGroup.add(bust);
    }

    // Base Metallic Frame Wire / Hoop / Hook
    if (cat === 'Kangan / Bangles' || cat === 'Bracelet' || cat === 'Bajubandh') {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(cat === 'Bajubandh' ? 1.3 : 1.22, cat === 'Bracelet' ? 0.048 : 0.075, 16, 64), metalMat);
      hoop.rotation.x = Math.PI / 2 - 0.35;
      rootGroup.add(hoop);
    } else if (cat === 'Finger Ring') {
      rootGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.075, 16, 56), metalMat));
    } else if (cat === 'Jhumka' || cat === 'Chandbali' || cat === 'Studs & Drops') {
      [-0.96, 0.96].forEach((ex) => {
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 10, 24, Math.PI * 1.3), metalMat);
        hook.position.set(ex, 1.08, 0);
        rootGroup.add(hook);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.52, 10), metalMat);
        bar.position.set(ex, 0.18, 0);
        rootGroup.add(bar);
      });
    } else if (cat === 'Maang Tikka' || cat === 'Hair Jooda Pin') {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.15, 10), metalMat);
      chain.position.set(0, 0.22, 0.05);
      rootGroup.add(chain);
    } else if (cat === 'Nath / Nose Ring') {
      rootGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.036, 14, 56), metalMat));
    } else if (cat === 'Haathphool') {
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 12), metalMat);
      wrist.rotation.z = Math.PI / 2;
      wrist.position.set(0, -0.98, 0.12);
      rootGroup.add(wrist);
      [[-0.58, 0.86], [0, 1.06], [0.58, 0.84]].forEach(([fx, fy]) => {
        const dist = Math.hypot(fx, fy + 0.15);
        const link = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, dist, 8), metalMat);
        link.position.set(fx / 2, (fy - 0.15) / 2, 0.18);
        link.rotation.z = -Math.atan2(fx, fy + 0.15);
        rootGroup.add(link);
      });
    } else {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z)));
      rootGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 52, 0.026, 10, false), metalMat));
    }

    // Place Assembled 3D Elements + Empty Clickable Ghost Snap Slots
    for (let idx = 0; idx < totalSlots; idx++) {
      const slot = pts[idx % pts.length];
      const part = parts[idx];

      if (part) {
        const mesh = create3DPartMesh(part, metalMat, idx === selectedPartIdx, idx === popNewestIdx);
        mesh.userData = { partIdx: idx };
        mesh.position.set(slot.x, slot.y, slot.z);
        if (slot.rotZ) mesh.rotation.z += slot.rotZ;
        rootGroup.add(mesh);
        interactiveTargets.push(mesh);

        if (slot.mirrorX !== undefined) {
          const mirrorMesh = create3DPartMesh(part, metalMat, idx === selectedPartIdx, idx === popNewestIdx);
          mirrorMesh.userData = { partIdx: idx };
          mirrorMesh.position.set(slot.mirrorX, slot.y, slot.z);
          rootGroup.add(mirrorMesh);
          interactiveTargets.push(mirrorMesh);
        }
      } else {
        // Subtle Empty Snap Slot Indicator
        const ghost = new THREE.Mesh(
          new THREE.TorusGeometry(0.075, 0.012, 8, 18),
          new THREE.MeshBasicMaterial({ color: idx === targetSlotIdx ? 0xfbe5a8 : 0xd4af72, transparent: true, opacity: idx === targetSlotIdx ? 0.95 : 0.35 })
        );
        ghost.position.set(slot.x, slot.y, slot.z);
        ghost.userData = { slotIdx: idx };
        rootGroup.add(ghost);
        interactiveTargets.push(ghost);
      }
    }

    document.getElementById('jw-parts-count').textContent = String(parts.length);
  }

  function renderPartsList() {
    const list = document.getElementById('jw-parts-list');
    const parts = active.config.parts || [];
    if (!parts.length) {
      list.innerHTML = '<div class="p-3 small fv-muted">Empty frame! Click any 3D element above to attach pieces one by one.</div>';
      return;
    }
    list.innerHTML = parts.map((p, idx) => {
      const meta = PART_CATALOG.find((c) => c.type === p.type);
      const isSel = idx === selectedPartIdx;
      return `
        <div class="list-group-item py-1 px-2 d-flex align-items-center justify-content-between gap-1" style="${isSel ? 'background:rgba(212,175,114,0.18); border-left:2px solid var(--fv-gold);' : ''}">
          <button type="button" class="btn btn-sm p-0 text-start flex-grow-1 d-flex align-items-center gap-2" data-part-sel="${idx}">
            <span class="fv-swatch" style="width:10px;height:10px;background:${esc(p.color)};"></span>
            <span class="small text-truncate">#${idx + 1} ${esc(meta?.label || p.type)}</span>
          </button>
          <div class="d-flex gap-1">
            <button type="button" class="btn btn-sm p-0 px-1" data-part-up="${idx}" title="Move earlier">↑</button>
            <button type="button" class="btn btn-sm p-0 px-1" data-part-dup="${idx}" title="Duplicate">+</button>
            <button type="button" class="btn btn-sm p-0 px-1 text-danger" data-part-del="${idx}" title="Remove">×</button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-part-sel]').forEach((b) => b.addEventListener('click', () => {
      selectedPartIdx = Number(b.dataset.partSel);
      renderPartsList();
      renderInspector();
      rebuild3DJewellery();
    }));
    list.querySelectorAll('[data-part-up]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.partUp);
      if (i <= 0) return;
      [parts[i - 1], parts[i]] = [parts[i], parts[i - 1]];
      selectedPartIdx = i - 1;
      renderPartsList();
      renderInspector();
      rebuild3DJewellery();
    }));
    list.querySelectorAll('[data-part-dup]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.partDup);
      const clone = { ...parts[i], id: 'p' + Date.now() };
      parts.splice(i + 1, 0, clone);
      selectedPartIdx = i + 1;
      renderPartsList();
      renderInspector();
      rebuild3DJewellery(selectedPartIdx);
    }));
    list.querySelectorAll('[data-part-del]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.partDel);
      parts.splice(i, 1);
      if (selectedPartIdx >= parts.length) selectedPartIdx = parts.length - 1;
      renderPartsList();
      renderInspector();
      rebuild3DJewellery();
    }));
  }

  function renderInspector() {
    const box = document.getElementById('jw-part-inspector');
    const hint = document.getElementById('jw-sel-hint');
    const parts = active.config.parts || [];
    const part = parts[selectedPartIdx];
    if (!part) {
      if (hint) hint.textContent = 'Ready · Drag to inspect 360°';
      box.innerHTML = `<div class="fv-card-body p-3 small fv-muted">Click any 3D moti, kundan, or gemstone on the stage (or in Assembled) to customize its type, colour, tilt, size, or hanging drop.</div>`;
      return;
    }
    const meta = PART_CATALOG.find((c) => c.type === part.type);
    if (hint) hint.textContent = `Editing #${selectedPartIdx + 1}: ${meta?.label || part.type}`;
    box.innerHTML = `
      <div class="fv-card-header py-2">
        <strong class="small text-uppercase">Editing Element #${selectedPartIdx + 1} (${esc(meta?.label || part.type)})</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" id="insp-del">Remove</button>
      </div>
      <div class="fv-card-body p-3 vstack gap-2">
        <div class="row g-2 align-items-end">
          <div class="col-5">
            <label class="form-label mb-1" for="insp-type">Element Type</label>
            <select class="form-select form-select-sm" id="insp-type">
              ${PART_CATALOG.map((c) => `<option value="${c.type}" ${c.type === part.type ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
            </select>
          </div>
          <div class="col-3">
            <label class="form-label mb-1" for="insp-col">Colour</label>
            <input type="color" class="form-control form-control-color w-100" id="insp-col" value="${esc(part.color)}">
          </div>
          <div class="col-4">
            <label class="form-label mb-1" for="insp-drop">Hanging Drop</label>
            <select class="form-select form-select-sm" id="insp-drop">
              <option value="none" ${(!part.dropType || part.dropType === 'none') ? 'selected' : ''}>None</option>
              <option value="short-pearl" ${part.dropType === 'short-pearl' ? 'selected' : ''}>Short Pearl</option>
              <option value="long-pearl" ${part.dropType === 'long-pearl' ? 'selected' : ''}>Long Pearl</option>
              <option value="ghungroo" ${part.dropType === 'ghungroo' ? 'selected' : ''}>Ghungroo Cluster</option>
              <option value="tassel" ${part.dropType === 'tassel' ? 'selected' : ''}>Pearl Tassel</option>
            </select>
          </div>
        </div>
        <div class="row g-2">
          <div class="col-6">
            <div class="d-flex justify-content-between small"><label for="insp-scale">Size</label><span>${Number(part.scale || 1).toFixed(2)}×</span></div>
            <input type="range" class="form-range" id="insp-scale" min="0.55" max="1.65" step="0.05" value="${part.scale || 1}">
          </div>
          <div class="col-6">
            <div class="d-flex justify-content-between small"><label for="insp-tilt">Angle / Tilt</label><span>${Number(part.tilt || 0)}°</span></div>
            <input type="range" class="form-range" id="insp-tilt" min="-45" max="45" step="5" value="${part.tilt || 0}">
          </div>
        </div>
      </div>
    `;

    document.getElementById('insp-type')?.addEventListener('change', (e) => { part.type = e.target.value; renderPartsList(); renderInspector(); rebuild3DJewellery(selectedPartIdx); });
    document.getElementById('insp-col')?.addEventListener('input', (e) => { part.color = e.target.value; renderPartsList(); rebuild3DJewellery(); });
    document.getElementById('insp-drop')?.addEventListener('change', (e) => { part.dropType = e.target.value; rebuild3DJewellery(); });
    document.getElementById('insp-scale')?.addEventListener('input', (e) => { part.scale = Number(e.target.value); rebuild3DJewellery(); });
    document.getElementById('insp-tilt')?.addEventListener('input', (e) => { part.tilt = Number(e.target.value); rebuild3DJewellery(); });
    document.getElementById('insp-del')?.addEventListener('click', () => {
      parts.splice(selectedPartIdx, 1);
      selectedPartIdx = Math.min(selectedPartIdx, parts.length - 1);
      renderPartsList();
      renderInspector();
      rebuild3DJewellery();
    });
  }

  function renderSavedList() {
    const listEl = document.getElementById('jw-list');
    const filtered = filterBody === 'All' ? items : items.filter((x) => x.body_part === filterBody);
    listEl.innerHTML = filtered.map((it) => `
      <div class="list-group-item d-flex align-items-center justify-content-between gap-2" style="${Number(it.id) === Number(active.id) ? 'background:rgba(212,175,114,0.16); border-left:2px solid var(--fv-gold);' : ''}">
        <button type="button" class="btn btn-sm p-0 text-start flex-grow-1" data-jw-pick="${it.id}">
          <div class="d-flex align-items-center gap-2">
            <span class="fv-swatch" style="width:11px;height:11px;background:${esc(it.metal_color)};"></span>
            <span class="fv-swatch" style="width:11px;height:11px;background:${esc(it.gem_color)};"></span>
            <span class="small text-truncate">${esc(it.title)}</span>
          </div>
          <div class="fv-muted" style="font-size:0.72rem;">${esc(it.category)} · v${it.version_number}</div>
        </button>
        <button type="button" class="btn btn-sm text-danger p-1" data-jw-del="${it.id}">×</button>
      </div>
    `).join('') || '<div class="p-3 small fv-muted">No pieces in this category.</div>';

    listEl.querySelectorAll('[data-jw-pick]').forEach((b) => b.addEventListener('click', () => {
      const f = items.find((x) => Number(x.id) === Number(b.dataset.jwPick));
      if (!f) return;
      Object.assign(active, {
        id: f.id, style_code: f.style_code, title: f.title, category: f.category,
        body_part: f.body_part, collection_id: f.collection_id || '', status: f.status,
        metal_finish: f.metal_finish, metal_color: f.metal_color, gem_color: f.gem_color,
        accent_color: f.accent_color,
        config: {
          ...(f.config || {}),
          parts: Array.isArray(f.config?.parts) && f.config.parts.length
            ? JSON.parse(JSON.stringify(f.config.parts))
            : buildDefaultParts(f.category, f.metal_color, f.gem_color, f.accent_color),
        },
        design_notes: f.design_notes || '',
        version_number: f.version_number || 1,
        version_history: f.version_history || [],
      });
      selectedPartIdx = -1;
      targetSlotIdx = -1;
      syncInputs();
      renderPartsList();
      renderInspector();
      renderSavedList();
      renderVersions();
      rebuild3DJewellery();
    }));

    listEl.querySelectorAll('[data-jw-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this jewellery design?'))) return;
      await api.del('api/jewellery.php?id=' + b.dataset.jwDel);
      items = items.filter((x) => Number(x.id) !== Number(b.dataset.jwDel));
      if (Number(active.id) === Number(b.dataset.jwDel)) active.id = null;
      renderSavedList();
      toast('Jewellery design deleted.');
    }));
  }

  function renderVersions() {
    const box = document.getElementById('jw-versions-box');
    const hist = Array.isArray(active.version_history) ? active.version_history : [];
    if (!hist.length) {
      box.innerHTML = '<div class="small fv-muted">Save a new version to keep snapshots of your bead &amp; gem assemblies.</div>';
      return;
    }
    box.innerHTML = hist.slice().reverse().map((v, idx) => `
      <div class="d-flex justify-content-between align-items-center py-1 border-bottom small">
        <div><strong>v${v.version}</strong> · ${esc(v.note || 'Snapshot')} <span class="fv-muted ms-1" style="font-size:0.74rem;">${esc(v.date || '')}</span></div>
        ${v.config ? `<button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-jw-restore="${hist.length - 1 - idx}">Restore</button>` : ''}
      </div>
    `).join('');
    box.querySelectorAll('[data-jw-restore]').forEach((b) => b.addEventListener('click', () => {
      const snap = hist[Number(b.dataset.jwRestore)];
      if (!snap) return;
      if (snap.config) active.config = JSON.parse(JSON.stringify(snap.config));
      if (snap.metal_color) active.metal_color = snap.metal_color;
      if (snap.gem_color) active.gem_color = snap.gem_color;
      if (snap.accent_color) active.accent_color = snap.accent_color;
      selectedPartIdx = -1;
      syncInputs();
      renderPartsList();
      renderInspector();
      rebuild3DJewellery();
      toast('Restored v' + snap.version + '.');
    }));
  }

  function syncInputs() {
    document.getElementById('jw-title').value = active.title;
    document.getElementById('jw-code').value = active.style_code;
    document.getElementById('jw-cat').value = active.category;
    document.getElementById('jw-status').value = active.status;
    document.getElementById('jw-m-col').value = active.metal_color;
    document.getElementById('jw-g-col').value = active.gem_color;
    document.getElementById('jw-a-col').value = active.accent_color;
    document.getElementById('jw-metal-name').textContent = active.metal_finish;
    document.getElementById('jw-col').value = active.collection_id || '';
    document.getElementById('jw-notes').value = active.design_notes || '';
    document.getElementById('jw-ver-badge').textContent = 'v' + active.version_number;
    document.getElementById('jw-code-badge').textContent = active.style_code;
    document.getElementById('jw-body-badge').textContent = active.body_part;
  }

  // Piece-by-Piece Addition Actions
  container.querySelectorAll('[data-add-part]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.addPart;
      const catMeta = JEWELLERY_CATEGORIES.find((c) => c.id === active.category);
      const maxSlots = catMeta?.slots || 13;
      if (active.config.parts.length >= maxSlots && targetSlotIdx < 0) {
        return toast(`Frame holds up to ${maxSlots} parts. Remove or click a part to replace it.`, 'error');
      }
      const defColor = type === 'pearl' || type === 'drop' || type === 'tassel'
        ? active.accent_color
        : (['gold-bead', 'ghungroo', 'jhumka-bell', 'temple-coin', 'chandbali-frame'].includes(type)
          ? active.metal_color
          : (type === 'black-bead' ? '#1B1A1C' : active.gem_color));

      const newPart = { id: 'p' + Date.now(), type, color: defColor, scale: 1.0, dropType: 'none', tilt: 0 };
      active.config.parts.push(newPart);
      selectedPartIdx = active.config.parts.length - 1;
      targetSlotIdx = -1;
      renderPartsList();
      renderInspector();
      rebuild3DJewellery(selectedPartIdx);
    });
  });

  document.getElementById('jw-mirror-btn')?.addEventListener('click', () => {
    const half = active.config.parts.slice(0, Math.ceil(active.config.parts.length / 2));
    const rev = [...half].reverse().slice(active.config.parts.length % 2 === 1 ? 1 : 0);
    active.config.parts = [...half, ...rev.map((p, idx) => ({ ...p, id: 'm' + Date.now() + idx }))];
    renderPartsList();
    rebuild3DJewellery();
    toast('Mirrored left-to-right symmetry.');
  });

  document.getElementById('jw-auto-string')?.addEventListener('click', () => {
    active.config.parts = buildDefaultParts(active.category, active.metal_color, active.gem_color, active.accent_color);
    selectedPartIdx = -1;
    renderPartsList();
    renderInspector();
    rebuild3DJewellery();
  });

  document.getElementById('jw-clear-parts')?.addEventListener('click', () => {
    active.config.parts = [];
    selectedPartIdx = -1;
    targetSlotIdx = -1;
    renderPartsList();
    renderInspector();
    rebuild3DJewellery();
  });

  document.getElementById('jw-new-btn')?.addEventListener('click', () => {
    Object.assign(active, {
      id: null,
      style_code: 'FV-JW-' + Math.floor(100 + Math.random() * 900),
      title: 'Custom 3D Jewellery Piece',
      version_number: 1,
      version_history: [],
      design_notes: '',
    });
    active.config.parts = [];
    selectedPartIdx = -1;
    targetSlotIdx = -1;
    syncInputs();
    renderPartsList();
    renderInspector();
    renderSavedList();
    renderVersions();
    rebuild3DJewellery();
    toast('Blank frame ready! Add 3D elements one by one from the tray.');
  });

  // Camera Presets & Toggles
  container.querySelectorAll('[data-cam-angle]').forEach((b) => b.addEventListener('click', () => {
    const mode = b.dataset.camAngle;
    if (!rootGroup || !camera) return;
    if (mode === 'front') { rootGroup.rotation.set(0, 0, 0); camera.position.set(0, 0.3, 5.1); }
    else if (mode === 'threequarter') { rootGroup.rotation.set(0.18, 0.55, 0); camera.position.set(0, 0.4, 4.9); }
    else if (mode === 'closeup') { rootGroup.rotation.set(0.08, 0.12, 0); camera.position.set(0, 0.15, 3.2); }
  }));

  document.getElementById('jw-stand-toggle')?.addEventListener('click', (e) => {
    showDisplayStand = !showDisplayStand;
    e.target.textContent = showDisplayStand ? 'Stand: On' : 'Stand: Off';
    rebuild3DJewellery();
  });

  document.getElementById('jw-spin-toggle')?.addEventListener('click', (e) => {
    autoRotate = !autoRotate;
    e.target.textContent = autoRotate ? 'Turntable: On' : 'Turntable: Off';
  });

  container.querySelectorAll('[data-jw-filter]').forEach((b) => b.addEventListener('click', () => {
    filterBody = b.dataset.jwFilter;
    container.querySelectorAll('[data-jw-filter]').forEach((x) => {
      x.classList.toggle('fv-btn-primary', x.dataset.jwFilter === filterBody);
      x.classList.toggle('fv-btn-secondary', x.dataset.jwFilter !== filterBody);
    });
    renderSavedList();
  }));

  document.getElementById('jw-cat')?.addEventListener('change', (e) => {
    active.category = e.target.value;
    active.body_part = e.target.selectedOptions[0]?.dataset.body || 'Neck';
    document.getElementById('jw-body-badge').textContent = active.body_part;
    rebuild3DJewellery();
  });

  document.getElementById('jw-title')?.addEventListener('input', (e) => { active.title = e.target.value; });
  document.getElementById('jw-code')?.addEventListener('input', (e) => { active.style_code = e.target.value; document.getElementById('jw-code-badge').textContent = active.style_code; });
  document.getElementById('jw-status')?.addEventListener('change', (e) => { active.status = e.target.value; });
  document.getElementById('jw-col')?.addEventListener('change', (e) => { active.collection_id = e.target.value; });
  document.getElementById('jw-notes')?.addEventListener('input', (e) => { active.design_notes = e.target.value; });

  container.querySelectorAll('[data-metal]').forEach((b) => b.addEventListener('click', () => {
    active.metal_color = b.dataset.metal;
    active.metal_finish = b.dataset.mname;
    document.getElementById('jw-m-col').value = active.metal_color;
    document.getElementById('jw-metal-name').textContent = active.metal_finish;
    rebuild3DJewellery();
  }));

  document.getElementById('jw-m-col')?.addEventListener('input', (e) => {
    active.metal_color = e.target.value;
    active.metal_finish = 'Custom Finish';
    document.getElementById('jw-metal-name').textContent = active.metal_finish;
    rebuild3DJewellery();
  });

  container.querySelectorAll('[data-gem]').forEach((b) => b.addEventListener('click', () => {
    active.gem_color = b.dataset.gem;
    document.getElementById('jw-g-col').value = active.gem_color;
  }));
  document.getElementById('jw-g-col')?.addEventListener('input', (e) => { active.gem_color = e.target.value; });
  document.getElementById('jw-a-col')?.addEventListener('input', (e) => { active.accent_color = e.target.value; });

  async function capturePreviewPng() {
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
      return canvas3d.toDataURL('image/png');
    }
    return svgMarkupToPngDataUrl(renderJewellerySVG(active));
  }

  async function saveJewellery(asNewVer = false) {
    const svg = renderJewellerySVG(active);
    const payload = {
      id: active.id,
      style_code: active.style_code,
      title: active.title.trim() || 'Untitled Jewellery Piece',
      category: active.category,
      body_part: active.body_part,
      collection_id: active.collection_id || null,
      status: active.status,
      metal_finish: active.metal_finish,
      metal_color: active.metal_color,
      gem_color: active.gem_color,
      accent_color: active.accent_color,
      weight_grams: 0,
      estimated_cost: 0,
      config: active.config,
      design_notes: active.design_notes,
      thumbnail_svg: svg,
      save_new_version: asNewVer,
      version_note: asNewVer ? (prompt('Version note:', 'Updated 3D jewellery assembly') || 'Revision') : 'Updated',
    };
    try {
      if (active.id) {
        const res = await api.put('api/jewellery.php', payload);
        active.version_number = res.version_number || active.version_number;
        toast(asNewVer ? `Saved as v${active.version_number}.` : '3D Jewellery design saved.');
      } else {
        const res = await api.post('api/jewellery.php', payload);
        active.id = res.id;
        toast('3D Jewellery design saved.');
      }
      const listRes = await api.get('api/jewellery.php');
      items = listRes.jewellery || [];
      const cur = items.find((x) => Number(x.id) === Number(active.id));
      if (cur) active.version_history = cur.version_history || [];
      renderSavedList();
      renderVersions();
      syncInputs();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  document.getElementById('jw-save-btn')?.addEventListener('click', () => saveJewellery(false));
  document.getElementById('jw-ver-btn')?.addEventListener('click', () => saveJewellery(true));

  document.getElementById('jw-export-png')?.addEventListener('click', async () => {
    const png = await capturePreviewPng();
    const a = document.createElement('a');
    a.href = png;
    a.download = `${active.style_code}_3d_jewellery.png`;
    a.click();
  });

  document.getElementById('jw-pdf-btn')?.addEventListener('click', async () => {
    const png = await capturePreviewPng();
    exportJewelleryPDF({ ...active, dataUrl: png }, profile);
  });

  init3D();
  renderPartsList();
  renderInspector();
  renderSavedList();
  renderVersions();
  rebuild3DJewellery();

  return () => {
    if (animId) cancelAnimationFrame(animId);
    if (renderer) renderer.dispose();
  };
}
