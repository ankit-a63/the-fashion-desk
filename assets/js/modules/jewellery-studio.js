import { api, confirmDelete, esc, formatCurrency, renderIcons, toast } from '../core/api.js';
import { exportJewelleryPDF } from '../core/pdf-export.js';
import { svgMarkupToPngDataUrl } from './garment-studio.js';

export const JEWELLERY_CATEGORIES = [
  { id: 'Choker', body: 'Neck', label: 'Choker (Neck)' },
  { id: 'Necklace', body: 'Neck', label: 'Rani Haar / Necklace (Neck)' },
  { id: 'Mangalsutra', body: 'Neck', label: 'Pendant / Mangalsutra (Neck)' },
  { id: 'Jhumka', body: 'Ear', label: 'Jhumka (Ear)' },
  { id: 'Chandbali', body: 'Ear', label: 'Chandbali (Ear)' },
  { id: 'Studs & Drops', body: 'Ear', label: 'Studs & Drops (Ear)' },
  { id: 'Kangan / Bangles', body: 'Hand', label: 'Kangan / Bangles (Hand)' },
  { id: 'Bracelet', body: 'Hand', label: 'Bracelet / Cuff (Hand)' },
  { id: 'Haathphool', body: 'Hand', label: 'Haathphool (Hand)' },
  { id: 'Finger Ring', body: 'Hand', label: 'Finger Ring (Hand)' },
  { id: 'Maang Tikka', body: 'Head', label: 'Maang Tikka (Head)' },
  { id: 'Nath / Nose Ring', body: 'Face', label: 'Nath / Nose Ring (Face)' },
  { id: 'Kamarbandh', body: 'Waist', label: 'Kamarbandh (Waist)' },
  { id: 'Payal / Anklet', body: 'Foot', label: 'Payal / Anklet (Foot)' },
];

const METAL_FINISHES = [
  { name: '22K Yellow Gold', hex: '#D4AF72' },
  { name: 'Rose Gold', hex: '#DDA7AC' },
  { name: 'Antique Brass', hex: '#B68F4C' },
  { name: 'Oxidised Silver', hex: '#B9C0C8' },
  { name: 'Platinum / White Gold', hex: '#E6E9EE' },
];

const GEM_PRESETS = [
  { name: 'Ruby', hex: '#9E2438' },
  { name: 'Emerald', hex: '#1E6F4E' },
  { name: 'Sapphire', hex: '#23468C' },
  { name: 'Kundan Polki', hex: '#F4ECDA' },
  { name: 'Pearl', hex: '#FAF7F0' },
  { name: 'Turquoise', hex: '#2E8C8E' },
  { name: 'Amethyst', hex: '#6E4487' },
  { name: 'Onyx', hex: '#222024' },
];

function drawStone(cx, cy, r, shape, gemColor, metalColor, strokeWidth = 1.6) {
  if (shape === 'teardrop') {
    return `<path d="M ${cx} ${cy - r * 1.25} Q ${cx + r * 1.05} ${cy + r * 0.2} ${cx} ${cy + r * 1.15} Q ${cx - r * 1.05} ${cy + r * 0.2} ${cx} ${cy - r * 1.25} Z" fill="${esc(gemColor)}" stroke="${esc(metalColor)}" stroke-width="${strokeWidth}"/>`;
  }
  if (shape === 'marquise') {
    return `<path d="M ${cx} ${cy - r * 1.3} Q ${cx + r * 0.85} ${cy} ${cx} ${cy + r * 1.3} Q ${cx - r * 0.85} ${cy} ${cx} ${cy - r * 1.3} Z" fill="${esc(gemColor)}" stroke="${esc(metalColor)}" stroke-width="${strokeWidth}"/>`;
  }
  if (shape === 'square') {
    return `<rect x="${cx - r * 0.85}" y="${cy - r * 0.85}" width="${r * 1.7}" height="${r * 1.7}" rx="2" fill="${esc(gemColor)}" stroke="${esc(metalColor)}" stroke-width="${strokeWidth}"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${esc(gemColor)}" stroke="${esc(metalColor)}" stroke-width="${strokeWidth}"/>`;
}

function drawPearlDrops(points, accentColor, metalColor, enabled) {
  if (!enabled) return '';
  return points.map(([x, y, len = 12]) => `
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + len}" stroke="${esc(metalColor)}" stroke-width="1.1"/>
    <circle cx="${x}" cy="${y + len + 3.5}" r="3.8" fill="${esc(accentColor)}" stroke="${esc(metalColor)}" stroke-width="0.9"/>
  `).join('');
}

export function renderJewellerySVG(item) {
  const cat = item.category || 'Choker';
  const metal = item.metal_color || '#D4AF72';
  const gem = item.gem_color || '#9E2438';
  const accent = item.accent_color || '#FAF7F0';
  const cfg = item.config || {};
  const shape = cfg.stoneShape || 'round';
  const craft = cfg.craft || 'kundan';
  const tiers = Math.max(1, Math.min(3, Number(cfg.tiers || 2)));
  const drops = cfg.pearlDrops !== false;
  const scale = Number(cfg.stoneScale || 1.0);
  const rBase = 7 * scale;

  let art = '';

  if (cat === 'Choker' || cat === 'Necklace' || cat === 'Mangalsutra') {
    const isChoker = cat === 'Choker';
    const isMangal = cat === 'Mangalsutra';
    const baseY = isChoker ? 165 : 195;
    // Neck silhouette guide
    art += `<path d="M120 40 Q140 85 112 125 Q80 155 55 180 M240 40 Q220 85 248 125 Q280 155 305 180" fill="none" stroke="rgba(212,175,114,0.22)" stroke-width="1.2" stroke-dasharray="4 4"/>`;

    for (let t = 0; t < tiers; t++) {
      const yDrop = baseY + t * (isChoker ? 26 : 38);
      const xSpan = isChoker ? 85 : 95 + t * 14;
      const chainD = `M ${180 - xSpan} 118 Q 180 ${yDrop} ${180 + xSpan} 118`;
      art += `<path d="${chainD}" fill="none" stroke="${esc(metal)}" stroke-width="${isMangal ? 2.2 : 4.2}"/>`;
      if (isMangal && t === 0) {
        for (let k = -4; k <= 4; k++) {
          if (k === 0) continue;
          const bx = 180 + k * 16;
          const by = 118 + (1 - (k * k) / 25) * (yDrop - 150);
          art += `<circle cx="${bx}" cy="${by}" r="3.2" fill="#181614" stroke="${esc(metal)}" stroke-width="0.9"/>`;
        }
      } else {
        const count = isChoker ? 7 : 9;
        for (let i = 0; i < count; i++) {
          const frac = (i / (count - 1)) * 2 - 1; // -1 to 1
          const px = 180 + frac * (xSpan * 0.72);
          const py = 118 + (1 - frac * frac) * ((yDrop - 118) * 0.56);
          art += `<circle cx="${px}" cy="${py}" r="${rBase * 1.15}" fill="${esc(metal)}" fill-opacity="0.25" stroke="${esc(metal)}" stroke-width="1.4"/>`;
          art += drawStone(px, py, rBase * 0.72, shape, i % 2 === 0 ? gem : accent, metal, 1.2);
        }
      }
    }

    // Central Statement Pendant
    const py = baseY + (tiers - 1) * (isChoker ? 20 : 28) - 18;
    art += `<circle cx="180" cy="${py}" r="${18 * scale}" fill="${esc(craft === 'meenakari' ? accent : metal)}" fill-opacity="0.22" stroke="${esc(metal)}" stroke-width="2.2"/>`;
    art += drawStone(180, py, 10 * scale, shape, gem, metal, 1.8);
    if (drops) {
      const dropPts = [[164, py + 12, 12], [180, py + 16, 17], [196, py + 12, 12]];
      if (isChoker) {
        for (let dx = -60; dx <= 60; dx += 20) dropPts.push([180 + dx, baseY - 22, 10]);
      }
      art += drawPearlDrops(dropPts, accent, metal, true);
    }
  } else if (cat === 'Jhumka' || cat === 'Chandbali' || cat === 'Studs & Drops') {
    const drawPair = (cx) => {
      let p = '';
      // Ear Stud Top
      p += `<circle cx="${cx}" cy="95" r="${14 * scale}" fill="${esc(metal)}" fill-opacity="0.25" stroke="${esc(metal)}" stroke-width="2"/>`;
      p += drawStone(cx, 95, 8 * scale, shape, gem, metal, 1.4);

      if (cat === 'Jhumka') {
        p += `<path d="M ${cx - 32} 175 Q ${cx} 118 ${cx + 32} 175 Z" fill="${esc(metal)}" fill-opacity="0.22" stroke="${esc(metal)}" stroke-width="2.2"/>`;
        p += `<line x1="${cx - 24}" y1="158" x2="${cx + 24}" y2="158" stroke="${esc(metal)}" stroke-width="1.6"/>`;
        p += drawStone(cx - 14, 166, 4.2 * scale, 'round', gem, metal, 1);
        p += drawStone(cx, 166, 4.5 * scale, 'round', accent, metal, 1);
        p += drawStone(cx + 14, 166, 4.2 * scale, 'round', gem, metal, 1);
        if (tiers >= 2) p += drawStone(cx, 144, 5 * scale, shape, gem, metal, 1.2);
        p += drawPearlDrops([[cx - 28, 175, 14], [cx - 14, 175, 18], [cx, 175, 22], [cx + 14, 175, 18], [cx + 28, 175, 14]], accent, metal, drops);
      } else if (cat === 'Chandbali') {
        p += `<path d="M ${cx - 34} 135 A 36 36 0 1 0 ${cx + 34} 135 A 26 26 0 1 1 ${cx - 34} 135 Z" fill="${esc(metal)}" fill-opacity="0.3" stroke="${esc(metal)}" stroke-width="2.2"/>`;
        p += drawStone(cx, 145, 9 * scale, shape, gem, metal, 1.5);
        p += drawStone(cx - 22, 168, 4.5 * scale, 'round', accent, metal, 1);
        p += drawStone(cx + 22, 168, 4.5 * scale, 'round', accent, metal, 1);
        p += drawPearlDrops([[cx - 24, 188, 14], [cx, 194, 20], [cx + 24, 188, 14]], accent, metal, drops);
      } else {
        if (tiers >= 2) {
          p += `<line x1="${cx}" y1="110" x2="${cx}" y2="128" stroke="${esc(metal)}" stroke-width="2"/>`;
          p += drawStone(cx, 148, 14 * scale, shape, gem, metal, 2);
        }
        if (tiers >= 3) {
          p += `<line x1="${cx}" y1="164" x2="${cx}" y2="180" stroke="${esc(metal)}" stroke-width="1.6"/>`;
          p += drawStone(cx, 194, 9 * scale, 'teardrop', accent, metal, 1.4);
        }
        p += drawPearlDrops([[cx, tiers >= 3 ? 204 : 164, 14]], accent, metal, drops);
      }
      return p;
    };
    art += drawPair(112) + drawPair(248);
  } else if (cat === 'Kangan / Bangles' || cat === 'Bracelet') {
    const count = cat === 'Kangan / Bangles' ? tiers : 1;
    for (let b = 0; b < count; b++) {
      const yOff = 135 + b * 44;
      art += `<ellipse cx="180" cy="${yOff}" rx="96" ry="34" fill="none" stroke="${esc(metal)}" stroke-width="${cat === 'Bracelet' ? 8 : 11}"/>`;
      art += `<ellipse cx="180" cy="${yOff}" rx="96" ry="34" fill="none" stroke="${esc(accent)}" stroke-width="1.2" stroke-dasharray="3 5"/>`;
      for (let i = -3; i <= 3; i++) {
        const bx = 180 + i * 24;
        const by = yOff + Math.sqrt(Math.max(0, 1 - Math.pow((bx - 180) / 96, 2))) * 34;
        art += drawStone(bx, by, 5.2 * scale, shape, i % 2 === 0 ? gem : accent, metal, 1.2);
      }
    }
    if (cat === 'Bracelet' && drops) {
      art += drawPearlDrops([[140, 172, 12], [180, 174, 15], [220, 172, 12]], accent, metal, true);
    }
  } else if (cat === 'Haathphool') {
    // Hand silhouette guide + Wrist Band + Palm Lotus + Finger Ring Chains
    art += `<path d="M125 270 L130 190 L118 115 M152 180 L152 80 M180 175 L182 65 M208 182 L212 85 M235 270 L228 195 L252 135" fill="none" stroke="rgba(212,175,114,0.22)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    // Wrist band
    art += `<rect x="120" y="255" width="120" height="16" rx="6" fill="${esc(metal)}" fill-opacity="0.3" stroke="${esc(metal)}" stroke-width="2"/>`;
    // Central Palm Medallion
    art += `<line x1="180" y1="255" x2="180" y2="210" stroke="${esc(metal)}" stroke-width="2"/>`;
    art += `<circle cx="180" cy="195" r="${20 * scale}" fill="${esc(metal)}" fill-opacity="0.25" stroke="${esc(metal)}" stroke-width="2"/>`;
    art += drawStone(180, 195, 10 * scale, shape, gem, metal, 1.5);
    // Finger Chains & Rings
    const fingers = tiers === 1 ? [[180, 115]] : (tiers === 2 ? [[152, 120], [208, 122]] : [[152, 120], [180, 110], [208, 122]]);
    fingers.forEach(([fx, fy]) => {
      art += `<line x1="180" y1="176" x2="${fx}" y2="${fy}" stroke="${esc(metal)}" stroke-width="1.6" stroke-dasharray="3 2"/>`;
      art += `<ellipse cx="${fx}" cy="${fy}" rx="12" ry="7" fill="none" stroke="${esc(metal)}" stroke-width="2"/>`;
      art += drawStone(fx, fy - 4, 5 * scale, shape, gem, metal, 1.1);
    });
    if (drops) art += drawPearlDrops([[145, 271, 10], [180, 271, 12], [215, 271, 10]], accent, metal, true);
  } else if (cat === 'Finger Ring') {
    art += `<ellipse cx="180" cy="195" rx="68" ry="68" fill="none" stroke="${esc(metal)}" stroke-width="10"/>`;
    art += `<ellipse cx="180" cy="195" rx="68" ry="68" fill="none" stroke="${esc(accent)}" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    art += `<circle cx="180" cy="118" r="${24 * scale}" fill="${esc(metal)}" fill-opacity="0.28" stroke="${esc(metal)}" stroke-width="2.2"/>`;
    art += drawStone(180, 118, 14 * scale, shape, gem, metal, 1.8);
    if (tiers >= 2) {
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        art += `<circle cx="${180 + Math.cos(ang) * 20 * scale}" cy="${118 + Math.sin(ang) * 20 * scale}" r="3.4" fill="${esc(accent)}" stroke="${esc(metal)}" stroke-width="0.8"/>`;
      }
    }
  } else if (cat === 'Maang Tikka') {
    art += `<line x1="180" y1="55" x2="180" y2="155" stroke="${esc(metal)}" stroke-width="2.6" stroke-dasharray="4 3"/>`;
    if (tiers >= 2) {
      art += `<path d="M 85 120 Q 135 165 180 155 Q 225 165 275 120" fill="none" stroke="${esc(metal)}" stroke-width="2"/>`;
    }
    art += `<circle cx="180" cy="188" r="${26 * scale}" fill="${esc(metal)}" fill-opacity="0.24" stroke="${esc(metal)}" stroke-width="2.2"/>`;
    art += drawStone(180, 188, 13 * scale, shape, gem, metal, 1.6);
    art += drawPearlDrops([[160, 210, 12], [180, 215, 16], [200, 210, 12]], accent, metal, drops);
  } else if (cat === 'Nath / Nose Ring') {
    art += `<circle cx="155" cy="180" r="64" fill="none" stroke="${esc(metal)}" stroke-width="4.5"/>`;
    art += `<path d="M 205 140 Q 250 110 295 145" fill="none" stroke="${esc(metal)}" stroke-width="1.8" stroke-dasharray="3 3"/>`;
    art += drawStone(155, 244, 9 * scale, shape, gem, metal, 1.6);
    art += drawStone(136, 238, 6 * scale, 'round', accent, metal, 1.1);
    art += drawStone(174, 238, 6 * scale, 'round', accent, metal, 1.1);
    art += drawPearlDrops([[155, 253, 14]], accent, metal, drops);
  } else if (cat === 'Kamarbandh') {
    art += `<path d="M 48 135 Q 180 185 312 135" fill="none" stroke="${esc(metal)}" stroke-width="8"/>`;
    for (let i = -4; i <= 4; i++) {
      const kx = 180 + i * 28;
      const ky = 135 + (1 - (i * i) / 20) * 28;
      art += drawStone(kx, ky, (i === 0 ? 11 : 6.5) * scale, shape, i % 2 === 0 ? gem : accent, metal, 1.3);
    }
    if (tiers >= 2) {
      art += `<path d="M 75 150 Q 180 230 285 150" fill="none" stroke="${esc(metal)}" stroke-width="2.4" stroke-dasharray="4 3"/>`;
    }
    art += drawPearlDrops([[120, 168, 16], [150, 178, 20], [180, 184, 24], [210, 178, 20], [240, 168, 16]], accent, metal, drops);
  } else {
    // Payal / Anklet pair
    [135, 210].forEach((ay) => {
      art += `<path d="M 64 ${ay} Q 180 ${ay + 42} 296 ${ay}" fill="none" stroke="${esc(metal)}" stroke-width="5"/>`;
      for (let x = 84; x <= 276; x += 32) {
        const frac = (x - 180) / 116;
        const y = ay + (1 - frac * frac) * 22;
        art += drawStone(x, y, 5 * scale, shape, x === 180 ? gem : accent, metal, 1.1);
        if (drops) art += `<circle cx="${x}" cy="${y + 12}" r="3.4" fill="${esc(metal)}" stroke="${esc(accent)}" stroke-width="0.8"/>`;
      }
    });
  }

  return `<svg viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cat)} jewellery illustration">
    <rect x="0" y="0" width="360" height="320" fill="#171411"/>
    <rect x="10" y="10" width="340" height="300" fill="none" stroke="rgba(212,175,114,0.28)" stroke-width="1"/>
    ${art}
    <text x="20" y="30" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#D4AF72">${esc(cat.toUpperCase())} · ${esc((item.body_part || '').toUpperCase())}</text>
  </svg>`;
}

export async function render(container) {
  let items = [];
  let collections = [];
  let profile = {};
  let filterBody = 'All';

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

  const active = {
    id: items[0]?.id || null,
    style_code: items[0]?.style_code || 'FV-JW-001',
    title: items[0]?.title || 'New Bridal Jewellery Piece',
    category: items[0]?.category || 'Choker',
    body_part: items[0]?.body_part || 'Neck',
    collection_id: items[0]?.collection_id || '',
    status: items[0]?.status || 'Draft',
    metal_finish: items[0]?.metal_finish || '22K Yellow Gold',
    metal_color: items[0]?.metal_color || '#D4AF72',
    gem_color: items[0]?.gem_color || '#9E2438',
    accent_color: items[0]?.accent_color || '#FAF7F0',
    weight_grams: items[0]?.weight_grams ?? 45,
    estimated_cost: items[0]?.estimated_cost ?? 12500,
    config: items[0]?.config || { craft: 'kundan', stoneShape: 'teardrop', tiers: 2, pearlDrops: true, stoneScale: 1.0 },
    design_notes: items[0]?.design_notes || '',
    version_number: items[0]?.version_number || 1,
    version_history: items[0]?.version_history || [],
  };

  container.innerHTML = `
    <div class="fv-page-head">
      <div>
        <div class="fv-eyebrow">Neck, Ear, Hand, Head, Waist &amp; Foot Jewellery Atelier</div>
        <h1 class="fv-page-title">Jewellery Design Studio</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-new-btn"><i data-lucide="plus"></i><span>New Piece</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-ver-btn"><i data-lucide="git-branch"></i><span>Save New Version</span></button>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="jw-save-btn"><i data-lucide="save"></i><span>Save Design</span></button>
        <button type="button" class="fv-btn-rose fv-btn-sm" id="jw-pdf-btn"><i data-lucide="file-down"></i><span>Spec Sheet PDF</span></button>
      </div>
    </div>

    <div class="row g-3">
      <!-- Left: Saved Pieces & Body Filter -->
      <div class="col-lg-3">
        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase">Saved Pieces (${items.length})</strong>
          </div>
          <div class="p-2 border-bottom d-flex flex-wrap gap-1" id="jw-body-filters">
            ${['All', 'Neck', 'Ear', 'Hand', 'Head', 'Face', 'Waist', 'Foot'].map((bp) =>
              `<button type="button" class="fv-btn-sm ${bp === filterBody ? 'fv-btn-primary' : 'fv-btn-secondary'} py-0 px-2" data-jw-filter="${bp}">${bp}</button>`
            ).join('')}
          </div>
          <div class="list-group list-group-flush" id="jw-list" style="max-height:600px; overflow-y:auto;"></div>
        </div>
      </div>

      <!-- Center: Live Jewellery Canvas + Version History -->
      <div class="col-lg-5">
        <div class="fv-card p-3 mb-3">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
              <span class="fv-badge fv-badge-gold" id="jw-ver-badge">v${active.version_number}</span>
              <span class="fv-badge ms-1" id="jw-code-badge">${esc(active.style_code)}</span>
              <span class="fv-badge fv-badge-rose ms-1" id="jw-body-badge">${esc(active.body_part)}</span>
            </div>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="jw-export-png"><i data-lucide="download"></i><span>Export PNG</span></button>
          </div>
          <div class="border rounded-1 p-2 text-center" style="background:#14120F;" id="jw-stage"></div>
          <div class="d-flex justify-content-between small fv-muted mt-2 px-1">
            <span>Est. Weight: <strong class="text-light" id="jw-wt-lbl">${active.weight_grams} g</strong></span>
            <span>Est. Material Cost: <strong class="text-light" id="jw-cost-lbl">${formatCurrency(active.estimated_cost)}</strong></span>
          </div>
        </div>

        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Design Version History</strong></div>
          <div class="fv-card-body p-3" id="jw-versions-box"></div>
        </div>
      </div>

      <!-- Right: Craft & Material Controls -->
      <div class="col-lg-4">
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Jewellery Craft Controls</strong></div>
          <div class="fv-card-body p-3 vstack gap-2">
            <div class="row g-2">
              <div class="col-8"><label class="form-label mb-1" for="jw-title">Piece Name</label><input class="form-control form-control-sm" id="jw-title" value="${esc(active.title)}"></div>
              <div class="col-4"><label class="form-label mb-1" for="jw-code">Style Code</label><input class="form-control form-control-sm" id="jw-code" value="${esc(active.style_code)}"></div>
            </div>

            <div class="row g-2">
              <div class="col-7">
                <label class="form-label mb-1" for="jw-cat">Jewellery Type (All Body Parts)</label>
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

            <div class="row g-2">
              <div class="col-6">
                <label class="form-label mb-1" for="jw-craft">Craftsmanship</label>
                <select class="form-select form-select-sm" id="jw-craft">
                  <option value="kundan" ${active.config.craft === 'kundan' ? 'selected' : ''}>Kundan &amp; Polki</option>
                  <option value="meenakari" ${active.config.craft === 'meenakari' ? 'selected' : ''}>Meenakari Enamel</option>
                  <option value="filigree" ${active.config.craft === 'filigree' ? 'selected' : ''}>Filigree Jali</option>
                  <option value="solitaire" ${active.config.craft === 'solitaire' ? 'selected' : ''}>Modern Solitaire</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label mb-1" for="jw-shape">Stone Cut / Shape</label>
                <select class="form-select form-select-sm" id="jw-shape">
                  <option value="round" ${active.config.stoneShape === 'round' ? 'selected' : ''}>Round Brilliant</option>
                  <option value="teardrop" ${active.config.stoneShape === 'teardrop' ? 'selected' : ''}>Teardrop / Pear</option>
                  <option value="marquise" ${active.config.stoneShape === 'marquise' ? 'selected' : ''}>Marquise</option>
                  <option value="square" ${active.config.stoneShape === 'square' ? 'selected' : ''}>Square / Emerald</option>
                </select>
              </div>
            </div>

            <div class="row g-2 align-items-center">
              <div class="col-6">
                <label class="form-label mb-1" for="jw-tiers">Strands / Tiers / Bangles</label>
                <select class="form-select form-select-sm" id="jw-tiers">
                  <option value="1" ${Number(active.config.tiers) === 1 ? 'selected' : ''}>1 Tier / Single</option>
                  <option value="2" ${Number(active.config.tiers) === 2 ? 'selected' : ''}>2 Tiers / Layered</option>
                  <option value="3" ${Number(active.config.tiers) === 3 ? 'selected' : ''}>3 Tiers / Bridal Set</option>
                </select>
              </div>
              <div class="col-6 pt-3">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" id="jw-drops" ${active.config.pearlDrops !== false ? 'checked' : ''}>
                  <label class="form-check-label small" for="jw-drops">Pearl / Ghungroo Drops</label>
                </div>
              </div>
            </div>

            <div>
              <div class="d-flex justify-content-between small"><label for="jw-scale">Stone Size Scale</label><span id="jw-scale-val">${Number(active.config.stoneScale || 1).toFixed(1)}×</span></div>
              <input type="range" class="form-range" id="jw-scale" min="0.7" max="1.4" step="0.1" value="${active.config.stoneScale || 1}">
            </div>

            <!-- Metal Presets -->
            <div>
              <div class="small fw-semibold mb-1">Metal Finish (<span id="jw-metal-name">${esc(active.metal_finish)}</span>)</div>
              <div class="d-flex flex-wrap gap-1 align-items-center">
                ${METAL_FINISHES.map((m) => `<button type="button" class="fv-swatch" data-metal="${esc(m.hex)}" data-mname="${esc(m.name)}" style="background:${m.hex};" title="${esc(m.name)}"></button>`).join('')}
                <input type="color" id="jw-m-col" value="${esc(active.metal_color)}" class="form-control form-control-color ms-1" style="width:36px;height:28px;" aria-label="Custom Metal Colour">
              </div>
            </div>

            <!-- Gemstone Presets -->
            <div>
              <div class="small fw-semibold mb-1">Primary Gemstone &amp; Pearl Accent</div>
              <div class="d-flex flex-wrap gap-1 align-items-center">
                ${GEM_PRESETS.map((g) => `<button type="button" class="fv-swatch" data-gem="${esc(g.hex)}" style="background:${g.hex};" title="${esc(g.name)}"></button>`).join('')}
                <input type="color" id="jw-g-col" value="${esc(active.gem_color)}" class="form-control form-control-color ms-1" style="width:36px;height:28px;" aria-label="Custom Gem Colour">
                <input type="color" id="jw-a-col" value="${esc(active.accent_color)}" class="form-control form-control-color" style="width:36px;height:28px;" aria-label="Pearl / Enamel Accent">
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
              <label class="form-label mb-1" for="jw-notes">Karigar / Crafting Notes</label>
              <textarea class="form-control form-control-sm" id="jw-notes" rows="2">${esc(active.design_notes)}</textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  renderIcons(container);

  function syncInputs() {
    document.getElementById('jw-title').value = active.title;
    document.getElementById('jw-code').value = active.style_code;
    document.getElementById('jw-cat').value = active.category;
    document.getElementById('jw-status').value = active.status;
    document.getElementById('jw-craft').value = active.config.craft || 'kundan';
    document.getElementById('jw-shape').value = active.config.stoneShape || 'round';
    document.getElementById('jw-tiers').value = String(active.config.tiers || 2);
    document.getElementById('jw-drops').checked = active.config.pearlDrops !== false;
    document.getElementById('jw-scale').value = active.config.stoneScale || 1.0;
    document.getElementById('jw-scale-val').textContent = Number(active.config.stoneScale || 1).toFixed(1) + '×';
    document.getElementById('jw-m-col').value = active.metal_color;
    document.getElementById('jw-g-col').value = active.gem_color;
    document.getElementById('jw-a-col').value = active.accent_color;
    document.getElementById('jw-metal-name').textContent = active.metal_finish;
    document.getElementById('jw-wt').value = active.weight_grams;
    document.getElementById('jw-cost').value = active.estimated_cost;
    document.getElementById('jw-col').value = active.collection_id || '';
    document.getElementById('jw-notes').value = active.design_notes || '';
  }

  function refreshStage() {
    document.getElementById('jw-stage').innerHTML = renderJewellerySVG(active);
    document.getElementById('jw-ver-badge').textContent = 'v' + active.version_number;
    document.getElementById('jw-code-badge').textContent = active.style_code;
    document.getElementById('jw-body-badge').textContent = active.body_part;
    document.getElementById('jw-wt-lbl').textContent = active.weight_grams + ' g';
    document.getElementById('jw-cost-lbl').textContent = formatCurrency(active.estimated_cost);
  }

  function renderList() {
    const listEl = document.getElementById('jw-list');
    const filtered = filterBody === 'All' ? items : items.filter((x) => x.body_part === filterBody);
    if (!filtered.length) {
      listEl.innerHTML = '<div class="p-3 small fv-muted">No pieces in this category yet.</div>';
      return;
    }
    listEl.innerHTML = filtered.map((it) => `
      <div class="list-group-item d-flex align-items-center justify-content-between gap-2" style="${Number(it.id) === Number(active.id) ? 'background:rgba(212,175,114,0.16); border-left:2px solid var(--fv-gold);' : ''}">
        <button type="button" class="btn btn-sm p-0 text-start flex-grow-1" data-jw-pick="${it.id}">
          <div class="d-flex align-items-center gap-2">
            <span class="fv-swatch" style="width:12px;height:12px;background:${esc(it.metal_color)};"></span>
            <span class="fv-swatch" style="width:12px;height:12px;background:${esc(it.gem_color)};"></span>
            <span class="small text-truncate">${esc(it.title)}</span>
          </div>
          <div class="fv-muted" style="font-size:0.72rem;">${esc(it.category)} (${esc(it.body_part)}) · v${it.version_number}</div>
        </button>
        <button type="button" class="btn btn-sm text-danger p-1" data-jw-del="${it.id}">×</button>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-jw-pick]').forEach((b) => b.addEventListener('click', () => {
      const f = items.find((x) => Number(x.id) === Number(b.dataset.jwPick));
      if (!f) return;
      Object.assign(active, {
        id: f.id, style_code: f.style_code, title: f.title, category: f.category,
        body_part: f.body_part, collection_id: f.collection_id || '', status: f.status,
        metal_finish: f.metal_finish, metal_color: f.metal_color, gem_color: f.gem_color,
        accent_color: f.accent_color, weight_grams: f.weight_grams, estimated_cost: f.estimated_cost,
        config: { ...(f.config || {}) }, design_notes: f.design_notes || '',
        version_number: f.version_number || 1, version_history: f.version_history || [],
      });
      syncInputs();
      refreshStage();
      renderList();
      renderVersions();
    }));

    listEl.querySelectorAll('[data-jw-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this jewellery design?'))) return;
      await api.del('api/jewellery.php?id=' + b.dataset.jwDel);
      items = items.filter((x) => Number(x.id) !== Number(b.dataset.jwDel));
      if (Number(active.id) === Number(b.dataset.jwDel)) active.id = null;
      renderList();
      toast('Jewellery design deleted.');
    }));
  }

  function renderVersions() {
    const box = document.getElementById('jw-versions-box');
    const hist = Array.isArray(active.version_history) ? active.version_history : [];
    if (!hist.length) {
      box.innerHTML = '<div class="small fv-muted">Save a new version to track metal &amp; gemstone variations.</div>';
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
      if (snap.config) active.config = { ...snap.config };
      if (snap.metal_color) active.metal_color = snap.metal_color;
      if (snap.gem_color) active.gem_color = snap.gem_color;
      if (snap.accent_color) active.accent_color = snap.accent_color;
      syncInputs();
      refreshStage();
      toast('Restored v' + snap.version + '.');
    }));
  }

  // Event Listeners
  container.querySelectorAll('[data-jw-filter]').forEach((b) => b.addEventListener('click', () => {
    filterBody = b.dataset.jwFilter;
    container.querySelectorAll('[data-jw-filter]').forEach((x) => {
      x.classList.toggle('fv-btn-primary', x.dataset.jwFilter === filterBody);
      x.classList.toggle('fv-btn-secondary', x.dataset.jwFilter !== filterBody);
    });
    renderList();
  }));

  const bind = (id, fn) => document.getElementById(id)?.addEventListener('input', (e) => { fn(e.target.value); refreshStage(); });
  bind('jw-title', (v) => { active.title = v; });
  bind('jw-code', (v) => { active.style_code = v; });
  bind('jw-status', (v) => { active.status = v; });
  bind('jw-craft', (v) => { active.config.craft = v; });
  bind('jw-shape', (v) => { active.config.stoneShape = v; });
  bind('jw-tiers', (v) => { active.config.tiers = Number(v); });
  bind('jw-scale', (v) => { active.config.stoneScale = Number(v); document.getElementById('jw-scale-val').textContent = Number(v).toFixed(1) + '×'; });
  bind('jw-m-col', (v) => { active.metal_color = v; active.metal_finish = 'Custom Finish'; document.getElementById('jw-metal-name').textContent = active.metal_finish; });
  bind('jw-g-col', (v) => { active.gem_color = v; });
  bind('jw-a-col', (v) => { active.accent_color = v; });
  bind('jw-wt', (v) => { active.weight_grams = Number(v || 0); });
  bind('jw-cost', (v) => { active.estimated_cost = Number(v || 0); });
  bind('jw-col', (v) => { active.collection_id = v; });
  bind('jw-notes', (v) => { active.design_notes = v; });

  document.getElementById('jw-cat')?.addEventListener('change', (e) => {
    active.category = e.target.value;
    active.body_part = e.target.selectedOptions[0]?.dataset.body || 'Neck';
    refreshStage();
  });

  document.getElementById('jw-drops')?.addEventListener('change', (e) => {
    active.config.pearlDrops = e.target.checked;
    refreshStage();
  });

  container.querySelectorAll('[data-metal]').forEach((b) => b.addEventListener('click', () => {
    active.metal_color = b.dataset.metal;
    active.metal_finish = b.dataset.mname;
    document.getElementById('jw-m-col').value = active.metal_color;
    document.getElementById('jw-metal-name').textContent = active.metal_finish;
    refreshStage();
  }));

  container.querySelectorAll('[data-gem]').forEach((b) => b.addEventListener('click', () => {
    active.gem_color = b.dataset.gem;
    document.getElementById('jw-g-col').value = active.gem_color;
    refreshStage();
  }));

  document.getElementById('jw-new-btn')?.addEventListener('click', () => {
    Object.assign(active, {
      id: null,
      style_code: 'FV-JW-' + Math.floor(100 + Math.random() * 900),
      title: 'Untitled Jewellery Piece',
      version_number: 1,
      version_history: [],
      design_notes: '',
    });
    syncInputs();
    refreshStage();
    renderList();
    renderVersions();
  });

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
      weight_grams: active.weight_grams,
      estimated_cost: active.estimated_cost,
      config: active.config,
      design_notes: active.design_notes,
      thumbnail_svg: svg,
      save_new_version: asNewVer,
      version_note: asNewVer ? (prompt('Version note:', 'Updated gemstone & craft setting') || 'Revision') : 'Updated',
    };
    try {
      if (active.id) {
        const res = await api.put('api/jewellery.php', payload);
        active.version_number = res.version_number || active.version_number;
        toast(asNewVer ? `Saved as v${active.version_number}.` : 'Jewellery design updated.');
      } else {
        const res = await api.post('api/jewellery.php', payload);
        active.id = res.id;
        toast('Jewellery design saved.');
      }
      const listRes = await api.get('api/jewellery.php');
      items = listRes.jewellery || [];
      const cur = items.find((x) => Number(x.id) === Number(active.id));
      if (cur) active.version_history = cur.version_history || [];
      renderList();
      renderVersions();
      refreshStage();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  document.getElementById('jw-save-btn')?.addEventListener('click', () => saveJewellery(false));
  document.getElementById('jw-ver-btn')?.addEventListener('click', () => saveJewellery(true));

  document.getElementById('jw-export-png')?.addEventListener('click', async () => {
    const png = await svgMarkupToPngDataUrl(renderJewellerySVG(active));
    const a = document.createElement('a');
    a.href = png;
    a.download = `${active.style_code}_jewellery.png`;
    a.click();
  });

  document.getElementById('jw-pdf-btn')?.addEventListener('click', async () => {
    const png = await svgMarkupToPngDataUrl(renderJewellerySVG(active));
    exportJewelleryPDF({ ...active, dataUrl: png }, profile);
  });

  refreshStage();
  renderList();
  renderVersions();
}
