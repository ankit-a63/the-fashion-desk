import { api, confirmDelete, esc, formatCurrency, renderIcons, toast } from '../core/api.js';
import { exportJewelleryPDF } from '../core/pdf-export.js';
import { svgMarkupToPngDataUrl } from './garment-studio.js';

export const JEWELLERY_CATEGORIES = [
  { id: 'Choker', body: 'Neck', label: 'Choker (Neck)', slots: 13 },
  { id: 'Necklace', body: 'Neck', label: 'Rani Haar / Necklace (Neck)', slots: 15 },
  { id: 'Mangalsutra', body: 'Neck', label: 'Pendant / Mangalsutra (Neck)', slots: 13 },
  { id: 'Jhumka', body: 'Ear', label: 'Jhumka Pair (Ear)', slots: 7 },
  { id: 'Chandbali', body: 'Ear', label: 'Chandbali Pair (Ear)', slots: 9 },
  { id: 'Studs & Drops', body: 'Ear', label: 'Studs & Drops Pair (Ear)', slots: 5 },
  { id: 'Kangan / Bangles', body: 'Hand', label: 'Kangan / Bangles (Hand)', slots: 12 },
  { id: 'Bracelet', body: 'Hand', label: 'Bracelet / Cuff (Hand)', slots: 11 },
  { id: 'Haathphool', body: 'Hand', label: 'Haathphool (Hand)', slots: 9 },
  { id: 'Finger Ring', body: 'Hand', label: 'Finger Ring (Hand)', slots: 7 },
  { id: 'Maang Tikka', body: 'Head', label: 'Maang Tikka (Head)', slots: 7 },
  { id: 'Nath / Nose Ring', body: 'Face', label: 'Nath / Nose Ring (Face)', slots: 7 },
  { id: 'Kamarbandh', body: 'Waist', label: 'Kamarbandh (Waist)', slots: 13 },
  { id: 'Payal / Anklet', body: 'Foot', label: 'Payal / Anklet (Foot)', slots: 11 },
];

export const PART_CATALOG = [
  { type: 'pearl', label: 'Moti (Pearl)', weight: 0.8, cost: 120, defaultColor: '#FAF7F0', desc: 'Lustrous round pearl bead' },
  { type: 'gem', label: 'Faceted Gem', weight: 1.2, cost: 450, defaultColor: '#9E2438', desc: 'Cut gemstone with gold prongs' },
  { type: 'kundan', label: 'Kundan Polki', weight: 1.8, cost: 680, defaultColor: '#F4ECDA', desc: 'Uncut foil stone in gold bezel' },
  { type: 'gold-bead', label: 'Gold Spacer Bead', weight: 1.4, cost: 520, defaultColor: '#D4AF72', desc: 'Textured metallic gold bead' },
  { type: 'drop', label: 'Teardrop Charm', weight: 1.1, cost: 340, defaultColor: '#FAF7F0', desc: 'Hanging pear drop with jump ring' },
  { type: 'ghungroo', label: 'Ghungroo Bell', weight: 0.9, cost: 180, defaultColor: '#D4AF72', desc: 'Miniature swaying metallic bell' },
  { type: 'jhumka-bell', label: 'Jhumka Dome', weight: 4.5, cost: 1450, defaultColor: '#D4AF72', desc: 'Sculpted hollow bell dome' },
  { type: 'medallion', label: 'Centre Medallion', weight: 5.2, cost: 1850, defaultColor: '#9E2438', desc: 'Statement pendant with halo' },
  { type: 'black-bead', label: 'Black Onyx Bead', weight: 0.5, cost: 60, defaultColor: '#1B1A1C', desc: 'Glossy black mangalsutra bead' },
];

const METAL_FINISHES = [
  { name: '22K Yellow Gold', hex: '#D4AF72', roughness: 0.22, metalness: 0.88 },
  { name: 'Rose Gold', hex: '#DDA7AC', roughness: 0.24, metalness: 0.86 },
  { name: 'Antique Brass', hex: '#B68F4C', roughness: 0.34, metalness: 0.78 },
  { name: 'Oxidised Silver', hex: '#AEB6C2', roughness: 0.36, metalness: 0.82 },
  { name: 'Platinum / White Gold', hex: '#E8ECF2', roughness: 0.16, metalness: 0.92 },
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
  if (category === 'Choker' || category === 'Necklace' || category === 'Mangalsutra') {
    const yDip = category === 'Choker' ? 0.52 : (category === 'Mangalsutra' ? 0.95 : 1.15);
    const xSpread = category === 'Choker' ? 1.32 : 1.48;
    for (let i = 0; i < slotCount; i++) {
      const t = (i / Math.max(1, slotCount - 1)) * 2 - 1; // -1 to 1
      const x = t * xSpread;
      const y = 0.78 - (1 - t * t) * yDip;
      const z = (1 - Math.abs(t)) * 0.42;
      pts.push({ x, y, z, rotZ: -t * 0.45, isCenter: i === Math.floor(slotCount / 2) });
    }
    return pts;
  }
  if (category === 'Jhumka' || category === 'Chandbali' || category === 'Studs & Drops') {
    // Left earring chain of slots (mirrored automatically for Right!)
    for (let i = 0; i < slotCount; i++) {
      const frac = i / Math.max(1, slotCount - 1);
      pts.push({ x: -0.95, y: 0.88 - frac * 1.65, z: 0, rotZ: 0, isCenter: i === 2, mirrorX: 0.95 });
    }
    return pts;
  }
  if (category === 'Kangan / Bangles' || category === 'Bracelet') {
    const r = 1.22;
    for (let i = 0; i < slotCount; i++) {
      const ang = (i / slotCount) * Math.PI * 2;
      pts.push({ x: Math.cos(ang) * r, y: 0.05 + Math.sin(ang) * 0.34, z: Math.sin(ang) * r, rotZ: 0, isCenter: i === 0 });
    }
    return pts;
  }
  if (category === 'Haathphool') {
    // Wrist row (0..4), palm center (5), finger tips (6..8)
    const preset = [
      { x: -0.9, y: -0.95, z: 0.1 }, { x: -0.45, y: -0.98, z: 0.15 }, { x: 0, y: -1.0, z: 0.18 },
      { x: 0.45, y: -0.98, z: 0.15 }, { x: 0.9, y: -0.95, z: 0.1 },
      { x: 0, y: -0.15, z: 0.25, isCenter: true },
      { x: -0.58, y: 0.85, z: 0.12 }, { x: 0, y: 1.05, z: 0.12 }, { x: 0.58, y: 0.82, z: 0.12 },
    ];
    return preset.slice(0, slotCount);
  }
  if (category === 'Finger Ring') {
    const r = 0.88;
    for (let i = 0; i < slotCount; i++) {
      const ang = Math.PI * 0.5 + ((i - Math.floor(slotCount / 2)) * 0.38);
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, z: 0, rotZ: ang - Math.PI / 2, isCenter: i === Math.floor(slotCount / 2) });
    }
    return pts;
  }
  if (category === 'Maang Tikka') {
    for (let i = 0; i < slotCount; i++) {
      const frac = i / Math.max(1, slotCount - 1);
      pts.push({ x: 0, y: 1.25 - frac * 2.1, z: frac * 0.15, rotZ: 0, isCenter: i >= slotCount - 2 });
    }
    return pts;
  }
  if (category === 'Nath / Nose Ring') {
    const r = 0.92;
    for (let i = 0; i < slotCount; i++) {
      const ang = -Math.PI * 0.25 - (i / Math.max(1, slotCount - 1)) * Math.PI * 0.75;
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, z: 0.05, rotZ: 0, isCenter: i === Math.floor(slotCount / 2) });
    }
    return pts;
  }
  // Kamarbandh / Payal
  for (let i = 0; i < slotCount; i++) {
    const t = (i / Math.max(1, slotCount - 1)) * 2 - 1;
    pts.push({ x: t * 1.55, y: 0.45 - (1 - t * t) * 0.65, z: (1 - Math.abs(t)) * 0.35, rotZ: -t * 0.3, isCenter: i === Math.floor(slotCount / 2) });
  }
  return pts;
}

export function buildDefaultParts(category, metalColor, gemColor, accentColor) {
  if (category === 'Mangalsutra') {
    return [
      { id: 'p1', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropLen: 0 },
      { id: 'p2', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropLen: 0 },
      { id: 'p3', type: 'gold-bead', color: metalColor, scale: 1.0, dropLen: 0 },
      { id: 'p4', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropLen: 0 },
      { id: 'p5', type: 'pearl', color: accentColor, scale: 1.0, dropLen: 0 },
      { id: 'p6', type: 'medallion', color: gemColor, scale: 1.15, dropLen: 0.18 },
      { id: 'p7', type: 'pearl', color: accentColor, scale: 1.0, dropLen: 0 },
      { id: 'p8', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropLen: 0 },
      { id: 'p9', type: 'gold-bead', color: metalColor, scale: 1.0, dropLen: 0 },
      { id: 'p10', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropLen: 0 },
      { id: 'p11', type: 'black-bead', color: '#1B1A1C', scale: 0.9, dropLen: 0 },
    ];
  }
  if (category === 'Jhumka') {
    return [
      { id: 'p1', type: 'kundan', color: gemColor, scale: 1.1, dropLen: 0 },
      { id: 'p2', type: 'gold-bead', color: metalColor, scale: 0.85, dropLen: 0 },
      { id: 'p3', type: 'jhumka-bell', color: metalColor, scale: 1.15, dropLen: 0 },
      { id: 'p4', type: 'pearl', color: accentColor, scale: 0.9, dropLen: 0.15 },
      { id: 'p5', type: 'ghungroo', color: metalColor, scale: 0.95, dropLen: 0.18 },
    ];
  }
  if (category === 'Chandbali' || category === 'Studs & Drops') {
    return [
      { id: 'p1', type: 'gem', color: gemColor, scale: 1.05, dropLen: 0 },
      { id: 'p2', type: 'medallion', color: gemColor, scale: 1.1, dropLen: 0 },
      { id: 'p3', type: 'pearl', color: accentColor, scale: 0.85, dropLen: 0.15 },
      { id: 'p4', type: 'drop', color: accentColor, scale: 1.0, dropLen: 0.22 },
    ];
  }
  if (category === 'Kangan / Bangles' || category === 'Bracelet') {
    const arr = [];
    for (let i = 0; i < 10; i++) {
      arr.push({
        id: 'p' + (i + 1),
        type: i % 2 === 0 ? 'kundan' : 'gem',
        color: i % 2 === 0 ? accentColor : gemColor,
        scale: 1.0,
        dropLen: 0,
      });
    }
    return arr;
  }
  if (category === 'Haathphool') {
    return [
      { id: 'p1', type: 'pearl', color: accentColor, scale: 0.9, dropLen: 0 },
      { id: 'p2', type: 'kundan', color: gemColor, scale: 0.95, dropLen: 0 },
      { id: 'p3', type: 'gold-bead', color: metalColor, scale: 1.0, dropLen: 0 },
      { id: 'p4', type: 'kundan', color: gemColor, scale: 0.95, dropLen: 0 },
      { id: 'p5', type: 'pearl', color: accentColor, scale: 0.9, dropLen: 0 },
      { id: 'p6', type: 'medallion', color: gemColor, scale: 1.25, dropLen: 0 },
      { id: 'p7', type: 'gem', color: gemColor, scale: 0.9, dropLen: 0 },
      { id: 'p8', type: 'kundan', color: accentColor, scale: 1.0, dropLen: 0 },
      { id: 'p9', type: 'gem', color: gemColor, scale: 0.9, dropLen: 0 },
    ];
  }
  if (category === 'Finger Ring') {
    return [
      { id: 'p1', type: 'pearl', color: accentColor, scale: 0.75, dropLen: 0 },
      { id: 'p2', type: 'gem', color: gemColor, scale: 1.35, dropLen: 0 },
      { id: 'p3', type: 'pearl', color: accentColor, scale: 0.75, dropLen: 0 },
    ];
  }
  if (category === 'Maang Tikka' || category === 'Nath / Nose Ring') {
    return [
      { id: 'p1', type: 'pearl', color: accentColor, scale: 0.8, dropLen: 0 },
      { id: 'p2', type: 'gold-bead', color: metalColor, scale: 0.85, dropLen: 0 },
      { id: 'p3', type: 'pearl', color: accentColor, scale: 0.8, dropLen: 0 },
      { id: 'p4', type: 'medallion', color: gemColor, scale: 1.15, dropLen: 0.14 },
      { id: 'p5', type: 'drop', color: accentColor, scale: 1.0, dropLen: 0.18 },
    ];
  }
  // Choker / Necklace / Kamarbandh / Payal
  return [
    { id: 'p1', type: 'pearl', color: accentColor, scale: 0.95, dropLen: 0 },
    { id: 'p2', type: 'kundan', color: gemColor, scale: 1.0, dropLen: 0.1 },
    { id: 'p3', type: 'pearl', color: accentColor, scale: 0.95, dropLen: 0 },
    { id: 'p4', type: 'gem', color: gemColor, scale: 1.05, dropLen: 0.12 },
    { id: 'p5', type: 'gold-bead', color: metalColor, scale: 1.0, dropLen: 0 },
    { id: 'p6', type: 'medallion', color: gemColor, scale: 1.25, dropLen: 0.18 },
    { id: 'p7', type: 'gold-bead', color: metalColor, scale: 1.0, dropLen: 0 },
    { id: 'p8', type: 'gem', color: gemColor, scale: 1.05, dropLen: 0.12 },
    { id: 'p9', type: 'pearl', color: accentColor, scale: 0.95, dropLen: 0 },
    { id: 'p10', type: 'kundan', color: gemColor, scale: 1.0, dropLen: 0.1 },
    { id: 'p11', type: 'pearl', color: accentColor, scale: 0.95, dropLen: 0 },
  ];
}

// 2D SVG Fallback (for WebGL-disabled environments & Lookbook SVG compatibility)
export function renderJewellerySVG(item) {
  const cat = item.category || 'Choker';
  const metal = item.metal_color || '#D4AF72';
  const gem = item.gem_color || '#9E2438';
  const accent = item.accent_color || '#FAF7F0';
  const parts = Array.isArray(item.config?.parts) ? item.config.parts : buildDefaultParts(cat, metal, gem, accent);
  const pts = getBaseCurvePoints(cat, Math.max(parts.length, 5));

  let art = '';
  if (cat === 'Kangan / Bangles' || cat === 'Bracelet') {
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
    const r = (p.type === 'medallion' || p.type === 'jhumka-bell' ? 14 : 8) * Number(p.scale || 1);
    art += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(p.color || gem)}" stroke="${esc(metal)}" stroke-width="2"/>`;
    if (p.dropLen > 0) {
      art += `<line x1="${sx.toFixed(1)}" y1="${(sy + r).toFixed(1)}" x2="${sx.toFixed(1)}" y2="${(sy + r + 14).toFixed(1)}" stroke="${esc(metal)}" stroke-width="1.2"/>`;
      art += `<circle cx="${sx.toFixed(1)}" cy="${(sy + r + 17).toFixed(1)}" r="4" fill="${esc(accent)}" stroke="${esc(metal)}" stroke-width="0.9"/>`;
    }
  });

  return `<svg viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cat)} jewellery illustration">
    <rect x="0" y="0" width="360" height="320" fill="#171411"/>
    <rect x="10" y="10" width="340" height="300" fill="none" stroke="rgba(212,175,114,0.28)" stroke-width="1"/>
    ${art}
    <text x="20" y="30" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#D4AF72">${esc(cat.toUpperCase())} · ${parts.length} PARTS</text>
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
  let autoRotate = true;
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
    weight_grams: first?.weight_grams ?? 42,
    estimated_cost: first?.estimated_cost ?? 11200,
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
        <div class="fv-eyebrow">Interactive 3D Kaarigar Workbench — Assemble Every Moti, Gem &amp; Bell</div>
        <h1 class="fv-page-title">3D Jewellery Design Studio</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-new-btn"><i data-lucide="plus"></i><span>New Empty Piece</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-ver-btn"><i data-lucide="git-branch"></i><span>Save New Version</span></button>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="jw-save-btn"><i data-lucide="save"></i><span>Save Design</span></button>
        <button type="button" class="fv-btn-rose fv-btn-sm" id="jw-pdf-btn"><i data-lucide="file-down"></i><span>Spec Sheet PDF</span></button>
      </div>
    </div>

    <div class="row g-3">
      <!-- Left: Saved Pieces + 3D Component Tray -->
      <div class="col-lg-3 vstack gap-3">
        <!-- 3D Component Tray ("Ek-Ek Samaan Jodein") -->
        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase" style="color:var(--fv-gold);">1. Add 3D Parts (One by One)</strong>
          </div>
          <div class="fv-card-body p-2">
            <div class="row g-1">
              ${PART_CATALOG.map((part) => `
                <div class="col-6">
                  <button type="button" class="fv-btn-secondary fv-btn-sm w-100 justify-content-start text-start py-1 px-2" data-add-part="${part.type}" title="${esc(part.desc)}">
                    <span class="fv-swatch" style="width:11px;height:11px;background:${part.defaultColor};"></span>
                    <span class="text-truncate" style="font-size:0.74rem;">+ ${esc(part.label)}</span>
                  </button>
                </div>
              `).join('')}
            </div>
            <div class="d-flex gap-1 mt-2 pt-2 border-top">
              <button type="button" class="fv-btn-secondary fv-btn-sm flex-grow-1 py-1" id="jw-auto-string" style="font-size:0.74rem;">Auto-String Preset</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-1 text-danger" id="jw-clear-parts" style="font-size:0.74rem;">Clear All</button>
            </div>
          </div>
        </div>

        <!-- Assembled Parts Sequence -->
        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase">Assembled Parts (<span id="jw-parts-count">${active.config.parts.length}</span>)</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" id="jw-mirror-btn" title="Mirror left side symmetrically to right">Mirror L↔R</button>
          </div>
          <div class="list-group list-group-flush" id="jw-parts-list" style="max-height:240px; overflow-y:auto;"></div>
        </div>

        <!-- Saved Designs List -->
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Saved Studio Pieces (${items.length})</strong></div>
          <div class="p-2 border-bottom d-flex flex-wrap gap-1">
            ${['All', 'Neck', 'Ear', 'Hand', 'Head', 'Face', 'Waist', 'Foot'].map((bp) =>
              `<button type="button" class="fv-btn-sm ${bp === filterBody ? 'fv-btn-primary' : 'fv-btn-secondary'} py-0 px-2" data-jw-filter="${bp}">${bp}</button>`
            ).join('')}
          </div>
          <div class="list-group list-group-flush" id="jw-list" style="max-height:220px; overflow-y:auto;"></div>
        </div>
      </div>

      <!-- Center: Live Interactive 3D Workbench Stage -->
      <div class="col-lg-5">
        <div class="fv-card p-3 mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div>
              <span class="fv-badge fv-badge-gold" id="jw-ver-badge">v${active.version_number}</span>
              <span class="fv-badge ms-1" id="jw-code-badge">${esc(active.style_code)}</span>
              <span class="fv-badge fv-badge-rose ms-1" id="jw-body-badge">${esc(active.body_part)}</span>
            </div>
            <div class="d-flex gap-1">
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0" id="jw-spin-toggle">Pause Spin</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0" id="jw-reset-cam">Reset View</button>
              <button type="button" class="fv-btn-secondary fv-btn-sm py-0" id="jw-export-png"><i data-lucide="download"></i><span>PNG</span></button>
            </div>
          </div>

          <!-- 3D Viewport -->
          <div class="position-relative border rounded-1 overflow-hidden" style="background:radial-gradient(circle at 50% 35%, #27211A 0%, #120F0D 80%); height:440px;">
            <canvas id="jw-3d-canvas" style="width:100%; height:100%; display:block; cursor:grab;"></canvas>
            <div id="jw-2d-fallback" class="d-none p-3 text-center"></div>
            <div class="position-absolute bottom-0 start-0 end-0 px-3 py-2 d-flex justify-content-between align-items-center" style="background:rgba(15,13,11,0.72); font-size:0.74rem; pointer-events:none;">
              <span style="color:#D4AF72;">Click any 3D moti/stone to edit · Drag to rotate 360°</span>
              <span class="fv-muted" id="jw-sel-hint">No part selected</span>
            </div>
          </div>

          <div class="d-flex justify-content-between small fv-muted mt-2 px-1">
            <span>Calc. Weight: <strong class="text-light" id="jw-wt-lbl">${active.weight_grams} g</strong></span>
            <span>Est. Cost: <strong class="text-light" id="jw-cost-lbl">${formatCurrency(active.estimated_cost)}</strong></span>
          </div>
        </div>

        <!-- Selected Single-Part Inspector (Shows when a moti/stone is clicked) -->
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
          <div class="fv-card-header py-2"><strong class="small text-uppercase">2. Base Frame &amp; Craft Settings</strong></div>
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

            <!-- Metal Finishes -->
            <div>
              <div class="small fw-semibold mb-1">Base Metal Finish (<span id="jw-metal-name">${esc(active.metal_finish)}</span>)</div>
              <div class="d-flex flex-wrap gap-1 align-items-center">
                ${METAL_FINISHES.map((m) => `<button type="button" class="fv-swatch" data-metal="${esc(m.hex)}" data-mname="${esc(m.name)}" style="background:${m.hex};" title="${esc(m.name)}"></button>`).join('')}
                <input type="color" id="jw-m-col" value="${esc(active.metal_color)}" class="form-control form-control-color ms-1" style="width:36px;height:28px;" aria-label="Custom Metal Colour">
              </div>
            </div>

            <!-- Default New Part Gemstone / Pearl Colours -->
            <div>
              <div class="small fw-semibold mb-1">Default Gem &amp; Pearl Colours</div>
              <div class="d-flex flex-wrap gap-1 align-items-center">
                ${GEM_PRESETS.map((g) => `<button type="button" class="fv-swatch" data-gem="${esc(g.hex)}" style="background:${g.hex};" title="${esc(g.name)}"></button>`).join('')}
                <input type="color" id="jw-g-col" value="${esc(active.gem_color)}" class="form-control form-control-color ms-1" style="width:36px;height:28px;" aria-label="Primary Gem Colour">
                <input type="color" id="jw-a-col" value="${esc(active.accent_color)}" class="form-control form-control-color" style="width:36px;height:28px;" aria-label="Pearl Accent Colour">
              </div>
            </div>

            <div class="row g-2">
              <div class="col-4"><label class="form-label mb-1" for="jw-wt">Weight (g)</label><input type="number" step="0.5" min="0" class="form-control form-control-sm" id="jw-wt" value="${esc(active.weight_grams)}"></div>
              <div class="col-4"><label class="form-label mb-1" for="jw-cost">Est. Cost (₹)</label><input type="number" step="50" min="0" class="form-control form-control-sm" id="jw-cost" value="${esc(active.estimated_cost)}"></div>
              <div class="col-4">
                <label class="form-label mb-1" for="jw-col">Collection</label>
                <select class="form-select form-select-sm" id="jw-col">
                  <option value="">— None —</option>
                  ${collections.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(active.collection_id) ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div>
              <label class="form-label mb-1" for="jw-notes">Karigar / Assembly Notes</label>
              <textarea class="form-control form-control-sm" id="jw-notes" rows="3" placeholder="Specify bead sequence, wire gauge, clasp type, meenakari colours...">${esc(active.design_notes)}</textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  renderIcons(container);

  // =========================================================
  // THREE.JS 3D PIECE-BY-PIECE JEWELLERY ENGINE
  // =========================================================
  const canvas3d = document.getElementById('jw-3d-canvas');
  const fallback2d = document.getElementById('jw-2d-fallback');
  let scene = null;
  let camera = null;
  let rootGroup = null;
  let partMeshes = [];
  let animatedDrops = [];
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
    const h = canvas3d.clientHeight || 440;
    camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
    camera.position.set(0, 0.45, 5.2);
    camera.lookAt(0, -0.05, 0);

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    scene.add(new THREE.AmbientLight(0xfff4e2, 0.95));
    const key = new THREE.DirectionalLight(0xffe7c4, 2.2);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0xd9929a, 1.8, 14);
    rim.position.set(-3, 2, -2);
    scene.add(rim);
    const fill = new THREE.PointLight(0xd4af72, 1.4, 12);
    fill.position.set(0, -2.5, 3);
    scene.add(fill);

    // Velvet Display Pedestal
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.7, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x1a1714, roughness: 0.55, metalness: 0.2 })
    );
    stand.position.y = -1.65;
    scene.add(stand);

    const standGold = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.018, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0xd4af72, roughness: 0.22, metalness: 0.9 })
    );
    standGold.rotation.x = Math.PI / 2;
    standGold.position.y = -1.58;
    scene.add(standGold);

    rootGroup = new THREE.Group();
    scene.add(rootGroup);

    raycaster = new THREE.Raycaster();
    pointerVec = new THREE.Vector2();

    // Drag-to-orbit & Click-to-select-part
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
      rootGroup.rotation.y += dx * 0.01;
      rootGroup.rotation.x = Math.max(-0.55, Math.min(0.65, rootGroup.rotation.x + dy * 0.008));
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
        const hits = raycaster.intersectObjects(partMeshes, true);
        if (hits.length) {
          let obj = hits[0].object;
          while (obj && obj.userData?.partIdx === undefined) obj = obj.parent;
          if (obj && obj.userData?.partIdx !== undefined) {
            selectedPartIdx = obj.userData.partIdx;
            renderPartsList();
            renderInspector();
            rebuild3DJewellery();
          }
        }
      }
    });

    canvas3d.addEventListener('wheel', (e) => {
      e.preventDefault();
      camera.position.z = Math.max(2.6, Math.min(7.8, camera.position.z + e.deltaY * 0.003));
    }, { passive: false });

    const clock = new THREE.Clock();
    const tick = () => {
      animId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      if (autoRotate && !dragging && rootGroup) {
        rootGroup.rotation.y += 0.0045;
      }
      animatedDrops.forEach((d, idx) => {
        d.rotation.z = Math.sin(t * 2.1 + idx * 0.7) * 0.07;
      });
      for (let i = animatedPopIns.length - 1; i >= 0; i--) {
        const p = animatedPopIns[i];
        p.progress = Math.min(1, p.progress + 0.09);
        const s = p.progress < 0.7 ? (p.progress / 0.7) * 1.15 : 1.15 - ((p.progress - 0.7) / 0.3) * 0.15;
        p.group.scale.setScalar(p.baseScale * s);
        if (p.progress >= 1) animatedPopIns.splice(i, 1);
      }
      renderer.render(scene, camera);
    };
    tick();
  }

  function create3DPartMesh(part, metalMat, isSelected, popIn = false) {
    const THREE = window.THREE;
    const g = new THREE.Group();
    const sc = Number(part.scale || 1);
    const colHex = part.color || active.gem_color;

    const pearlMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.14, metalness: 0.12 });
    const gemMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.08, metalness: 0.25, flatShading: true });

    if (part.type === 'pearl' || part.type === 'black-bead') {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 20, 20),
        part.type === 'black-bead' ? new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.1, metalness: 0.35 }) : pearlMat
      );
      g.add(m);
    } else if (part.type === 'gold-bead') {
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), metalMat));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), metalMat);
      g.add(ring);
    } else if (part.type === 'gem') {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 8), metalMat);
      bezel.rotation.x = Math.PI / 2;
      g.add(bezel);
      const stone = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), gemMat);
      stone.scale.set(1, 1, 0.65);
      stone.position.z = 0.03;
      g.add(stone);
    } else if (part.type === 'kundan') {
      const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.05, 6), metalMat);
      frame.rotation.x = Math.PI / 2;
      g.add(frame);
      const polki = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.06, 6), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.12, metalness: 0.3 }));
      polki.rotation.x = Math.PI / 2;
      polki.position.z = 0.02;
      g.add(polki);
    } else if (part.type === 'drop') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 14), metalMat);
      ring.position.y = -0.05;
      g.add(ring);
      const pear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 16), pearlMat);
      pear.rotation.z = Math.PI;
      pear.position.y = -0.18;
      g.add(pear);
    } else if (part.type === 'ghungroo') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), metalMat);
      stem.position.y = -0.05;
      g.add(stem);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), metalMat);
      bell.position.y = -0.15;
      g.add(bell);
    } else if (part.type === 'jhumka-bell') {
      const domePts = [
        new THREE.Vector2(0.02, 0.14),
        new THREE.Vector2(0.12, 0.1),
        new THREE.Vector2(0.24, -0.04),
        new THREE.Vector2(0.28, -0.18),
        new THREE.Vector2(0.24, -0.18),
      ];
      const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 24), metalMat);
      g.add(dome);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.02, 10, 28), metalMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.18;
      g.add(rim);
    } else if (part.type === 'medallion') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24), metalMat);
      disc.rotation.x = Math.PI / 2;
      g.add(disc);
      const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), gemMat);
      centerGem.scale.set(1, 1, 0.6);
      centerGem.position.z = 0.04;
      g.add(centerGem);
      for (let h = 0; h < 8; h++) {
        const a = (h / 8) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshStandardMaterial({ color: active.accent_color, roughness: 0.15 }));
        bead.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.03);
        g.add(bead);
      }
    }

    // Optional Hanging Drop under any part
    if (Number(part.dropLen || 0) > 0) {
      const len = Number(part.dropLen);
      const dropHolder = new THREE.Group();
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, len, 6), metalMat);
      wire.position.y = -0.1 - len / 2;
      dropHolder.add(wire);
      const moti = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 14, 14),
        new THREE.MeshStandardMaterial({ color: active.accent_color, roughness: 0.14, metalness: 0.15 })
      );
      moti.position.y = -0.12 - len;
      dropHolder.add(moti);
      g.add(dropHolder);
      animatedDrops.push(dropHolder);
    }

    if (isSelected) {
      const selRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.015, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xfbe5a8 })
      );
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
    while (rootGroup.children.length) rootGroup.remove(rootGroup.children[0]);
    partMeshes = [];
    animatedDrops = [];

    const finishObj = METAL_FINISHES.find((m) => m.name === active.metal_finish) || METAL_FINISHES[0];
    const metalMat = new THREE.MeshStandardMaterial({
      color: active.metal_color || '#D4AF72',
      roughness: finishObj.roughness,
      metalness: finishObj.metalness,
    });

    const cat = active.category;
    const parts = active.config.parts || [];
    const pts = getBaseCurvePoints(cat, Math.max(parts.length, 5));

    // Base Frame Wire / Hoop / Hook
    if (cat === 'Kangan / Bangles' || cat === 'Bracelet') {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.22, cat === 'Bracelet' ? 0.05 : 0.08, 16, 64), metalMat);
      hoop.rotation.x = Math.PI / 2 - 0.35;
      rootGroup.add(hoop);
    } else if (cat === 'Finger Ring') {
      const shank = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.075, 16, 56), metalMat);
      rootGroup.add(shank);
    } else if (cat === 'Jhumka' || cat === 'Chandbali' || cat === 'Studs & Drops') {
      [-0.95, 0.95].forEach((ex) => {
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 10, 24, Math.PI * 1.3), metalMat);
        hook.position.set(ex, 1.05, 0);
        rootGroup.add(hook);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 10), metalMat);
        bar.position.set(ex, 0.15, 0);
        rootGroup.add(bar);
      });
    } else if (cat === 'Maang Tikka') {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 10), metalMat);
      chain.position.set(0, 0.25, 0.05);
      rootGroup.add(chain);
    } else if (cat === 'Nath / Nose Ring') {
      const nath = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.036, 14, 56), metalMat);
      rootGroup.add(nath);
    } else if (cat === 'Haathphool') {
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 12), metalMat);
      wrist.rotation.z = Math.PI / 2;
      wrist.position.set(0, -0.97, 0.12);
      rootGroup.add(wrist);
      [[-0.58, 0.85], [0, 1.05], [0.58, 0.82]].forEach(([fx, fy]) => {
        const dist = Math.hypot(fx, fy + 0.15);
        const link = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, dist, 8), metalMat);
        link.position.set(fx / 2, (fy - 0.15) / 2, 0.18);
        link.rotation.z = -Math.atan2(fx, fy + 0.15);
        rootGroup.add(link);
      });
    } else {
      // Necklace / Choker / Mangalsutra / Kamarbandh / Payal curved wire
      const curvePts = pts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
      const curve = new THREE.CatmullRomCurve3(curvePts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.028, 10, false), metalMat);
      rootGroup.add(tube);
    }

    // Place each individual 3D Moti / Gem / Component onto its slot
    parts.forEach((part, idx) => {
      const slot = pts[idx % pts.length];
      const mesh = create3DPartMesh(part, metalMat, idx === selectedPartIdx, idx === popNewestIdx);
      mesh.userData = { partIdx: idx };
      if (cat === 'Kangan / Bangles' || cat === 'Bracelet') {
        const ang = (idx / Math.max(1, parts.length)) * Math.PI * 2;
        const r = 1.24;
        const yTilt = Math.sin(ang) * r;
        mesh.position.set(Math.cos(ang) * r, yTilt * Math.sin(0.35), yTilt * Math.cos(0.35));
      } else {
        mesh.position.set(slot.x, slot.y, slot.z);
        if (slot.rotZ) mesh.rotation.z = slot.rotZ;
      }
      rootGroup.add(mesh);
      partMeshes.push(mesh);

      // Mirror Right Earring automatically for Ear category
      if (slot.mirrorX !== undefined) {
        const mirrorMesh = create3DPartMesh(part, metalMat, idx === selectedPartIdx, idx === popNewestIdx);
        mirrorMesh.userData = { partIdx: idx };
        mirrorMesh.position.set(slot.mirrorX, slot.y, slot.z);
        rootGroup.add(mirrorMesh);
        partMeshes.push(mirrorMesh);
      }
    });

    recalcTotals();
  }

  function recalcTotals() {
    const parts = active.config.parts || [];
    let wt = 6.0; // Base frame metal
    let cost = 1200; // Base karigar & wire
    parts.forEach((p) => {
      const catItem = PART_CATALOG.find((c) => c.type === p.type) || PART_CATALOG[0];
      const sc = Number(p.scale || 1);
      wt += catItem.weight * sc;
      cost += catItem.cost * sc + (Number(p.dropLen || 0) > 0 ? 110 : 0);
    });
    active.weight_grams = +wt.toFixed(1);
    active.estimated_cost = Math.round(cost / 10) * 10;
    document.getElementById('jw-wt').value = active.weight_grams;
    document.getElementById('jw-cost').value = active.estimated_cost;
    document.getElementById('jw-wt-lbl').textContent = active.weight_grams + ' g';
    document.getElementById('jw-cost-lbl').textContent = formatCurrency(active.estimated_cost);
    document.getElementById('jw-parts-count').textContent = String(parts.length);
  }

  function renderPartsList() {
    const list = document.getElementById('jw-parts-list');
    const parts = active.config.parts || [];
    if (!parts.length) {
      list.innerHTML = '<div class="p-3 small fv-muted">Empty frame! Click parts above (+ Moti, + Gem, + Kundan...) to build your design piece by piece.</div>';
      return;
    }
    list.innerHTML = parts.map((p, idx) => {
      const meta = PART_CATALOG.find((c) => c.type === p.type);
      const isSel = idx === selectedPartIdx;
      return `
        <div class="list-group-item py-1 px-2 d-flex align-items-center justify-content-between gap-1" style="${isSel ? 'background:rgba(212,175,114,0.18); border-left:2px solid var(--fv-gold);' : ''}">
          <button type="button" class="btn btn-sm p-0 text-start flex-grow-1 d-flex align-items-center gap-2" data-part-sel="${idx}">
            <span class="fv-swatch" style="width:11px;height:11px;background:${esc(p.color)};"></span>
            <span class="small text-truncate">#${idx + 1} ${esc(meta?.label || p.type)}</span>
          </button>
          <div class="d-flex gap-1">
            <button type="button" class="btn btn-sm p-0 px-1" data-part-up="${idx}" title="Move earlier">↑</button>
            <button type="button" class="btn btn-sm p-0 px-1 text-danger" data-part-del="${idx}" title="Remove part">×</button>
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
      if (hint) hint.textContent = 'Click a moti/stone to customize';
      box.innerHTML = `<div class="fv-card-body p-3 small fv-muted">Click any 3D moti, kundan, or gemstone on the canvas (or in Assembled Parts) to edit its individual colour, size, type, or hanging drop.</div>`;
      return;
    }
    const meta = PART_CATALOG.find((c) => c.type === part.type);
    if (hint) hint.textContent = `Editing #${selectedPartIdx + 1}: ${meta?.label || part.type}`;
    box.innerHTML = `
      <div class="fv-card-header py-2">
        <strong class="small text-uppercase">Editing Part #${selectedPartIdx + 1} (${esc(meta?.label || part.type)})</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" id="insp-del">Remove</button>
      </div>
      <div class="fv-card-body p-3 vstack gap-2">
        <div class="row g-2 align-items-end">
          <div class="col-5">
            <label class="form-label mb-1" for="insp-type">Swap Part Type</label>
            <select class="form-select form-select-sm" id="insp-type">
              ${PART_CATALOG.map((c) => `<option value="${c.type}" ${c.type === part.type ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
            </select>
          </div>
          <div class="col-3">
            <label class="form-label mb-1" for="insp-col">Colour</label>
            <input type="color" class="form-control form-control-color w-100" id="insp-col" value="${esc(part.color)}">
          </div>
          <div class="col-4">
            <label class="form-label mb-1" for="insp-drop">Hanging Moti Drop</label>
            <select class="form-select form-select-sm" id="insp-drop">
              <option value="0" ${Number(part.dropLen || 0) === 0 ? 'selected' : ''}>None</option>
              <option value="0.12" ${Number(part.dropLen) === 0.12 ? 'selected' : ''}>Short Drop</option>
              <option value="0.22" ${Number(part.dropLen) === 0.22 ? 'selected' : ''}>Long Drop</option>
            </select>
          </div>
        </div>
        <div>
          <div class="d-flex justify-content-between small"><label for="insp-scale">Part Size</label><span>${Number(part.scale || 1).toFixed(2)}×</span></div>
          <input type="range" class="form-range" id="insp-scale" min="0.55" max="1.6" step="0.05" value="${part.scale || 1}">
        </div>
      </div>
    `;

    document.getElementById('insp-type')?.addEventListener('change', (e) => {
      part.type = e.target.value;
      renderPartsList();
      renderInspector();
      rebuild3DJewellery(selectedPartIdx);
    });
    document.getElementById('insp-col')?.addEventListener('input', (e) => {
      part.color = e.target.value;
      renderPartsList();
      rebuild3DJewellery();
    });
    document.getElementById('insp-drop')?.addEventListener('change', (e) => {
      part.dropLen = Number(e.target.value);
      rebuild3DJewellery();
    });
    document.getElementById('insp-scale')?.addEventListener('input', (e) => {
      part.scale = Number(e.target.value);
      rebuild3DJewellery();
    });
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
        accent_color: f.accent_color, weight_grams: f.weight_grams, estimated_cost: f.estimated_cost,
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
      if (active.config.parts.length >= maxSlots) {
        return toast(`Frame holds up to ${maxSlots} parts. Remove a part or swap an existing one.`, 'error');
      }
      const defColor = type === 'pearl' || type === 'drop'
        ? active.accent_color
        : (type === 'gold-bead' || type === 'ghungroo' || type === 'jhumka-bell'
          ? active.metal_color
          : (type === 'black-bead' ? '#1B1A1C' : active.gem_color));

      active.config.parts.push({
        id: 'p' + Date.now(),
        type,
        color: defColor,
        scale: 1.0,
        dropLen: 0,
      });
      selectedPartIdx = active.config.parts.length - 1;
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
    renderPartsList();
    renderInspector();
    rebuild3DJewellery();
  });

  document.getElementById('jw-new-btn')?.addEventListener('click', () => {
    Object.assign(active, {
      id: null,
      style_code: 'FV-JW-' + Math.floor(100 + Math.random() * 900),
      title: 'Custom Assembled Piece',
      version_number: 1,
      version_history: [],
      design_notes: '',
    });
    active.config.parts = [];
    selectedPartIdx = -1;
    syncInputs();
    renderPartsList();
    renderInspector();
    renderSavedList();
    renderVersions();
    rebuild3DJewellery();
    toast('Started a blank frame. Click parts in the tray to assemble one by one!');
  });

  document.getElementById('jw-spin-toggle')?.addEventListener('click', (e) => {
    autoRotate = !autoRotate;
    e.target.textContent = autoRotate ? 'Pause Spin' : 'Auto Spin';
  });

  document.getElementById('jw-reset-cam')?.addEventListener('click', () => {
    if (rootGroup) rootGroup.rotation.set(0, 0, 0);
    if (camera) camera.position.set(0, 0.45, 5.2);
  });

  // Base Settings Bindings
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
      weight_grams: Number(document.getElementById('jw-wt').value || active.weight_grams),
      estimated_cost: Number(document.getElementById('jw-cost').value || active.estimated_cost),
      config: active.config,
      design_notes: active.design_notes,
      thumbnail_svg: svg,
      save_new_version: asNewVer,
      version_note: asNewVer ? (prompt('Version note:', 'Updated 3D bead & gem assembly') || 'Revision') : 'Updated',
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
