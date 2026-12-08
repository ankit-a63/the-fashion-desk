import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';

export const GARMENT_CATEGORIES = [
  'Saree', 'Blouse', 'Lehenga', 'Kurti', 'Salwar Suit',
  'Gown', 'Dresses', 'Shirts', 'T-Shirts', 'Jeans', 'Jackets', 'Skirts', 'Accessories'
];

export const NECKLINE_OPTIONS = [
  { id: 'round', label: 'Round / Jewel' },
  { id: 'v-neck', label: 'V-Neck' },
  { id: 'sweetheart', label: 'Sweetheart' },
  { id: 'boat', label: 'Boat / Bateau' },
  { id: 'square', label: 'Square' },
  { id: 'mandarin', label: 'Mandarin Slit' },
  { id: 'halter', label: 'Halter' },
  { id: 'collar', label: 'Shirt Collar Neck' },
];

export const SLEEVE_OPTIONS = [
  { id: 'sleeveless', label: 'Sleeveless' },
  { id: 'cap', label: 'Cap Sleeve' },
  { id: 'short', label: 'Short Sleeve' },
  { id: 'elbow', label: 'Elbow Sleeve' },
  { id: 'three-quarter', label: '3/4th Sleeve' },
  { id: 'full', label: 'Full Sleeve' },
  { id: 'puff', label: 'Puff Sleeve' },
  { id: 'bell', label: 'Bell Sleeve' },
];

export const COLLAR_OPTIONS = [
  { id: 'none', label: 'None / Clean Binding' },
  { id: 'shirt-collar', label: 'Classic Shirt Collar' },
  { id: 'mandarin', label: 'Mandarin Band Collar' },
  { id: 'peter-pan', label: 'Peter Pan Collar' },
  { id: 'zari-border', label: 'Zari / Contrast Neck Trim' },
];

export const PATTERN_OVERLAYS = [
  { id: 'none', label: 'Solid / Plain Weave' },
  { id: 'paisley', label: 'Paisley Buti Motif' },
  { id: 'lotus', label: 'Lotus Mandala Repeat' },
  { id: 'windowpane', label: 'Windowpane Check' },
  { id: 'floral', label: 'Botanical Rose Vine' },
  { id: 'stripes', label: 'Atelier Pinstripes' },
  { id: 'denim', label: 'Twill Diagonal Weave' },
];

function buildPatternDef(patternId, accentColor, secondaryColor, uid) {
  if (!patternId || patternId === 'none') return '';
  if (patternId === 'windowpane') {
    return `<pattern id="${uid}" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M 26 0 L 0 0 0 26" fill="none" stroke="${esc(accentColor)}" stroke-width="0.9" stroke-opacity="0.35"/>
    </pattern>`;
  }
  if (patternId === 'stripes') {
    return `<pattern id="${uid}" width="12" height="12" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="12" stroke="${esc(secondaryColor)}" stroke-width="1.8" stroke-opacity="0.45"/>
    </pattern>`;
  }
  if (patternId === 'denim') {
    return `<pattern id="${uid}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.22"/>
    </pattern>`;
  }
  if (patternId === 'paisley') {
    return `<pattern id="${uid}" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M16 7 C21 7 23 14 18 19 C14 23 9 19 11 14 C12 10 14 7 16 7 Z" fill="none" stroke="${esc(secondaryColor)}" stroke-width="1.2" stroke-opacity="0.7"/>
      <circle cx="16" cy="14" r="1.5" fill="${esc(secondaryColor)}" fill-opacity="0.65"/>
    </pattern>`;
  }
  if (patternId === 'lotus') {
    return `<pattern id="${uid}" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="17" cy="17" r="6" fill="none" stroke="${esc(secondaryColor)}" stroke-width="1" stroke-opacity="0.6"/>
      <path d="M17 6 Q21 12 17 17 Q13 12 17 6 M17 28 Q21 22 17 17 Q13 22 17 28 M6 17 Q12 21 17 17 Q12 13 6 17 M28 17 Q22 21 17 17 Q22 13 28 17" fill="none" stroke="${esc(secondaryColor)}" stroke-width="0.9" stroke-opacity="0.6"/>
    </pattern>`;
  }
  // floral
  return `<pattern id="${uid}" width="30" height="30" patternUnits="userSpaceOnUse">
    <circle cx="15" cy="15" r="4" fill="none" stroke="${esc(secondaryColor)}" stroke-width="1.1" stroke-opacity="0.7"/>
    <circle cx="15" cy="10" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
    <circle cx="20" cy="15" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
    <circle cx="15" cy="20" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
    <circle cx="10" cy="15" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
  </pattern>`;
}

function getNeckPath(neckline, side, cx = 140) {
  if (side === 'back') {
    return neckline === 'halter'
      ? `M ${cx - 22} 50 Q ${cx} 54 ${cx + 22} 50`
      : `M ${cx - 28} 50 Q ${cx} 68 ${cx + 28} 50`;
  }
  switch (neckline) {
    case 'v-neck': return `M ${cx - 28} 50 L ${cx} 102 L ${cx + 28} 50`;
    case 'sweetheart': return `M ${cx - 28} 50 Q ${cx - 14} 84 ${cx} 74 Q ${cx + 14} 84 ${cx + 28} 50`;
    case 'boat': return `M ${cx - 38} 52 Q ${cx} 64 ${cx + 38} 52`;
    case 'square': return `M ${cx - 26} 50 L ${cx - 24} 84 L ${cx + 24} 84 L ${cx + 26} 50`;
    case 'mandarin': return `M ${cx - 24} 50 Q ${cx} 60 ${cx + 24} 50 M ${cx} 55 L ${cx} 98`;
    case 'halter': return `M ${cx - 20} 44 Q ${cx} 58 ${cx + 20} 44`;
    default: return `M ${cx - 28} 50 Q ${cx} 82 ${cx + 28} 50`;
  }
}

function getSleevesMarkup(sleeve, primary, accent, patternFill, side) {
  if (sleeve === 'sleeveless') return '';
  const drawSide = (dir) => {
    const sx = dir === 'L' ? 88 : 192;
    const m = dir === 'L' ? -1 : 1;
    let d = '';
    if (sleeve === 'cap') {
      d = `M ${sx} 56 Q ${sx + m * 24} 64 ${sx + m * 22} 90 L ${sx + m * 2} 102 Z`;
    } else if (sleeve === 'short') {
      d = `M ${sx} 56 L ${sx + m * 38} 82 L ${sx + m * 28} 118 L ${sx + m * 2} 104 Z`;
    } else if (sleeve === 'elbow') {
      d = `M ${sx} 56 L ${sx + m * 46} 115 L ${sx + m * 30} 135 L ${sx + m * 2} 104 Z`;
    } else if (sleeve === 'three-quarter') {
      d = `M ${sx} 56 L ${sx + m * 54} 145 L ${sx + m * 38} 162 L ${sx + m * 2} 104 Z`;
    } else if (sleeve === 'puff') {
      d = `M ${sx} 56 Q ${sx + m * 46} 54 ${sx + m * 36} 104 L ${sx + m * 22} 114 L ${sx + m * 2} 104 Z`;
    } else if (sleeve === 'bell') {
      d = `M ${sx} 56 L ${sx + m * 42} 140 L ${sx + m * 62} 178 L ${sx + m * 26} 182 L ${sx + m * 2} 104 Z`;
    } else {
      // full
      d = `M ${sx} 56 L ${sx + m * 62} 186 L ${sx + m * 46} 196 L ${sx + m * 2} 104 Z`;
    }
    const base = `<path d="${d}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.6"/>`;
    const pat = patternFill ? `<path d="${d}" fill="${patternFill}" pointer-events="none"/>` : '';
    return base + pat;
  };
  return drawSide('L') + drawSide('R');
}

function getCollarMarkup(collar, secondary, accent, side) {
  if (!collar || collar === 'none' || side === 'back') return '';
  if (collar === 'shirt-collar') {
    return `<path d="M112 50 L104 68 L138 66 L140 56 L142 66 L176 68 L168 50 Q140 58 112 50 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
  }
  if (collar === 'mandarin') {
    return `<path d="M114 44 L114 54 Q140 62 166 54 L166 44 Q140 52 114 44 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
  }
  if (collar === 'peter-pan') {
    return `<path d="M112 50 Q98 76 138 68 Q140 58 142 68 Q182 76 168 50" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
  }
  if (collar === 'zari-border') {
    return `<path d="M112 50 Q140 86 168 50" fill="none" stroke="${esc(secondary)}" stroke-width="5"/>`;
  }
  return '';
}

export function renderGarmentFlatSVG(design, side = 'front') {
  const cat = design.category || 'Kurti';
  const cfg = design.config || {};
  const primary = design.primary_color || '#B8868A';
  const secondary = design.secondary_color || '#E8DCC8';
  const accent = design.accent_color || '#1E1D1B';
  const patternKey = design.pattern_key || 'none';
  const uid = 'pat_' + side + '_' + Math.random().toString(36).slice(2, 8);
  const patDef = buildPatternDef(patternKey, accent, secondary, uid);
  const patFill = patDef ? `url(#${uid})` : '';

  const neckline = cfg.neckline || 'round';
  const sleeve = cfg.sleeve || 'short';
  const collar = cfg.collar || 'none';
  const hem = cfg.hem || 'straight';

  let bodyMarkup = '';

  if (cat === 'Jeans') {
    const pocket = side === 'front'
      ? `<path d="M98 78 Q112 95 124 78 M182 78 Q168 95 156 78 M140 76 L140 132" fill="none" stroke="${esc(accent)}" stroke-width="1.2" stroke-dasharray="3 2"/>`
      : `<path d="M102 95 L126 95 L124 124 L114 130 L104 124 Z M154 95 L178 95 L176 124 L166 130 L156 124 Z M96 76 Q140 86 184 76" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.2"/>`;
    const legs = `M94 58 L186 58 L194 145 L184 315 L150 315 L140 155 L130 315 L96 315 L86 145 Z`;
    bodyMarkup = `
      <path d="${legs}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${legs}" fill="${patFill}"/>` : ''}
      <rect x="94" y="54" width="92" height="16" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>
      ${pocket}
    `;
  } else if (cat === 'Skirts') {
    const flare = cfg.silhouette === 'a-line' ? 42 : (cfg.silhouette === 'flared' ? 68 : 14);
    const d = `M98 70 L182 70 L${190 + flare} 290 Q140 ${hem === 'scalloped' ? 305 : 298} ${90 - flare} 290 Z`;
    bodyMarkup = `
      <path d="${d}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${d}" fill="${patFill}"/>` : ''}
      <rect x="98" y="62" width="84" height="14" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>
      <line x1="122" y1="76" x2="${116 - flare * 0.4}" y2="288" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.45"/>
      <line x1="158" y1="76" x2="${164 + flare * 0.4}" y2="288" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.45"/>
    `;
  } else if (cat === 'Saree') {
    // Blouse + Draped Saree & Pallu
    const blouse = getSleevesMarkup(sleeve, secondary, accent, '', side) +
      `<path d="M90 54 L190 54 L182 128 L98 128 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.6"/>`;
    const drape = `M98 130 L184 130 L198 312 L84 312 Z`;
    const pallu = side === 'front'
      ? `M104 54 L132 54 L184 168 L156 178 Z`
      : `M108 54 L168 54 L190 220 L145 225 Z`;
    bodyMarkup = `
      ${blouse}
      <path d="${drape}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${drape}" fill="${patFill}"/>` : ''}
      <rect x="85" y="294" width="112" height="18" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
      <path d="${pallu}" fill="${esc(primary)}" stroke="${esc(secondary)}" stroke-width="3.2"/>
      <line x1="130" y1="132" x2="124" y2="310" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.5"/>
      <line x1="142" y1="132" x2="140" y2="310" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.5"/>
      <line x1="154" y1="132" x2="156" y2="310" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.5"/>
    `;
  } else if (cat === 'Lehenga') {
    const choli = getSleevesMarkup(sleeve, secondary, accent, '', side) +
      `<path d="M88 54 L192 54 L180 124 L100 124 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.6"/>`;
    const skirt = `M98 134 L182 134 L232 315 Q140 326 48 315 Z`;
    bodyMarkup = `
      ${choli}
      <path d="${skirt}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${skirt}" fill="${patFill}"/>` : ''}
      <rect x="98" y="130" width="84" height="12" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
      <path d="M52 298 Q140 310 228 298 L232 315 Q140 326 48 315 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
      <path d="${getNeckPath(neckline, side)}" fill="#FAF7F2" stroke="${esc(accent)}" stroke-width="1.4"/>
    `;
  } else if (cat === 'Accessories') {
    // Structured Atelier Tote & Embroidered Stole
    bodyMarkup = `
      <path d="M105 95 C105 45 175 45 175 95" fill="none" stroke="${esc(accent)}" stroke-width="5"/>
      <rect x="78" y="95" width="124" height="150" rx="4" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<rect x="78" y="95" width="124" height="150" rx="4" fill="${patFill}"/>` : ''}
      <rect x="78" y="210" width="124" height="35" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
      <circle cx="140" cy="145" r="14" fill="none" stroke="${esc(secondary)}" stroke-width="2"/>
    `;
  } else {
    // Upper / Full Garments: Blouse, Kurti, Salwar Suit, Gown, Dresses, Shirts, T-Shirts, Jackets
    const lengthMap = {
      'Blouse': 142,
      'T-Shirts': 205,
      'Shirts': 215,
      'Jackets': 220,
      'Kurti': 275,
      'Salwar Suit': 265,
      'Dresses': 280,
      'Gown': 320,
    };
    const bottomY = lengthMap[cat] || 245;
    const flare = (cat === 'Gown' || cat === 'Dresses' || cfg.silhouette === 'a-line' || cfg.silhouette === 'flared') ? 38 : (cat === 'Kurti' ? 18 : 4);
    const hemCurve = hem === 'curved' ? bottomY + 14 : (hem === 'scalloped' ? bottomY + 8 : bottomY);

    const torsoD = `M112 50 L88 56 L98 106 L102 150 L${88 - flare} ${bottomY} Q140 ${hemCurve} ${192 + flare} ${bottomY} L178 150 L182 106 L192 56 L168 50 Z`;
    const sleeves = getSleevesMarkup(sleeve, primary, accent, patFill, side);
    const collarHtml = getCollarMarkup(collar, secondary, accent, side);

    let extra = '';
    if ((cat === 'Shirts' || cat === 'Jackets') && side === 'front') {
      extra += `<line x1="140" y1="62" x2="140" y2="${bottomY}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
      [85, 115, 145, 175].forEach((by) => {
        if (by < bottomY - 10) extra += `<circle cx="140" cy="${by}" r="2.2" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="0.9"/>`;
      });
    }
    if (cat === 'Salwar Suit') {
      extra += `<path d="M104 ${bottomY} L100 328 L134 328 L140 278 L146 328 L180 328 L176 ${bottomY} Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>`;
    }
    if (hem === 'zari' || cat === 'Kurti' || cat === 'Gown') {
      extra += `<path d="M${89 - flare} ${bottomY - 12} Q140 ${hemCurve - 8} ${191 + flare} ${bottomY - 12} L${192 + flare} ${bottomY} Q140 ${hemCurve} ${88 - flare} ${bottomY} Z" fill="${esc(secondary)}" fill-opacity="0.85" stroke="${esc(accent)}" stroke-width="1"/>`;
    }

    bodyMarkup = `
      ${sleeves}
      <path d="${torsoD}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${torsoD}" fill="${patFill}"/>` : ''}
      ${extra}
      <path d="${getNeckPath(neckline, side)}" fill="#FAF7F2" stroke="${esc(accent)}" stroke-width="1.5"/>
      ${collarHtml}
    `;
  }

  return `<svg viewBox="0 0 280 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cat)} ${side} technical flat">
    <defs>${patDef}</defs>
    <rect x="0" y="0" width="280" height="350" fill="#FFFDF9"/>
    <line x1="140" y1="16" x2="140" y2="338" stroke="#D8CCB8" stroke-width="0.8" stroke-dasharray="4 4"/>
    ${bodyMarkup}
    <text x="14" y="24" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#6B655D">${side.toUpperCase()} VIEW</text>
  </svg>`;
}

export async function svgMarkupToPngDataUrl(svgMarkup) {
  return new Promise((resolve) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 560;
      c.height = 700;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(''); };
    img.src = url;
  });
}

export async function render(container) {
  let designs = [];
  let collections = [];
  let fabrics = [];
  let palettes = [];

  try {
    const [dRes, cRes, fRes, pRes] = await Promise.all([
      api.get('api/garments.php'),
      api.get('api/collections.php'),
      api.get('api/fabrics.php'),
      api.get('api/palettes.php'),
    ]);
    designs = dRes.designs || [];
    collections = cRes.collections || [];
    fabrics = fRes.fabrics || [];
    palettes = pRes.palettes || [];
  } catch (err) {
    toast(err.message, 'error');
  }

  const active = {
    id: designs[0]?.id || null,
    style_code: designs[0]?.style_code || 'FV-NEW-001',
    title: designs[0]?.title || 'New Garment Concept',
    category: designs[0]?.category || 'Kurti',
    collection_id: designs[0]?.collection_id || '',
    status: designs[0]?.status || 'Draft',
    fabric_id: designs[0]?.fabric_id || '',
    primary_color: designs[0]?.primary_color || '#B8868A',
    secondary_color: designs[0]?.secondary_color || '#E8DCC8',
    accent_color: designs[0]?.accent_color || '#1E1D1B',
    pattern_key: designs[0]?.pattern_key || 'none',
    config: designs[0]?.config || { neckline: 'sweetheart', sleeve: 'three-quarter', collar: 'mandarin', hem: 'straight', silhouette: 'a-line' },
    design_notes: designs[0]?.design_notes || '',
    version_number: designs[0]?.version_number || 1,
    version_history: designs[0]?.version_history || [],
  };

  container.innerHTML = `
    <div class="fv-page-head">
      <div>
        <div class="fv-eyebrow">Parametric Front &amp; Back Technical Flats</div>
        <h1 class="fv-page-title">Garment Design Studio</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="gs-new-btn"><i data-lucide="plus"></i><span>New Design</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="gs-save-ver-btn"><i data-lucide="git-branch"></i><span>Save as New Version</span></button>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="gs-save-btn"><i data-lucide="save"></i><span>Save Design</span></button>
        <button type="button" class="fv-btn-rose fv-btn-sm" id="gs-send-tp-btn"><i data-lucide="file-spreadsheet"></i><span>Create Tech Pack</span></button>
      </div>
    </div>

    <div class="row g-3">
      <!-- Left: Saved Designs List -->
      <div class="col-lg-3">
        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase">Saved Garments (${designs.length})</strong>
          </div>
          <div class="list-group list-group-flush" id="gs-design-list" style="max-height:680px; overflow-y:auto;"></div>
        </div>
      </div>

      <!-- Center: Live Front & Back Technical Stage -->
      <div class="col-lg-5">
        <div class="fv-card p-3 mb-3">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
              <span class="fv-badge fv-badge-gold" id="gs-ver-badge">v${active.version_number}</span>
              <span class="fv-badge ms-1" id="gs-code-badge">${esc(active.style_code)}</span>
            </div>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="gs-export-png"><i data-lucide="download"></i><span>Export Flats PNG</span></button>
          </div>
          <div class="fv-garment-stage" id="gs-stage">
            <div class="fv-garment-view-box" id="gs-front-box"></div>
            <div class="fv-garment-view-box" id="gs-back-box"></div>
          </div>
        </div>

        <!-- Version History -->
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Design Version History</strong></div>
          <div class="fv-card-body p-3" id="gs-versions-box"></div>
        </div>
      </div>

      <!-- Right: Genuine Parametric Controls -->
      <div class="col-lg-4">
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Garment Specifications</strong></div>
          <div class="fv-card-body p-3 vstack gap-2">
            <div class="row g-2">
              <div class="col-8">
                <label class="form-label mb-1" for="gs-title">Design Title</label>
                <input class="form-control form-control-sm" id="gs-title" value="${esc(active.title)}">
              </div>
              <div class="col-4">
                <label class="form-label mb-1" for="gs-code">Style Code</label>
                <input class="form-control form-control-sm" id="gs-code" value="${esc(active.style_code)}">
              </div>
            </div>

            <div class="row g-2">
              <div class="col-6">
                <label class="form-label mb-1" for="gs-category">Category</label>
                <select class="form-select form-select-sm" id="gs-category">
                  ${GARMENT_CATEGORIES.map((c) => `<option value="${c}" ${c === active.category ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label mb-1" for="gs-status">Status</label>
                <select class="form-select form-select-sm" id="gs-status">
                  ${['Draft','In Review','Finalized'].map((s) => `<option value="${s}" ${s === active.status ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="row g-2">
              <div class="col-6">
                <label class="form-label mb-1" for="gs-neckline">Neckline</label>
                <select class="form-select form-select-sm" id="gs-neckline">
                  ${NECKLINE_OPTIONS.map((o) => `<option value="${o.id}" ${o.id === active.config.neckline ? 'selected' : ''}>${o.label}</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label mb-1" for="gs-sleeve">Sleeve Style</label>
                <select class="form-select form-select-sm" id="gs-sleeve">
                  ${SLEEVE_OPTIONS.map((o) => `<option value="${o.id}" ${o.id === active.config.sleeve ? 'selected' : ''}>${o.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="row g-2">
              <div class="col-6">
                <label class="form-label mb-1" for="gs-collar">Collar / Neck Trim</label>
                <select class="form-select form-select-sm" id="gs-collar">
                  ${COLLAR_OPTIONS.map((o) => `<option value="${o.id}" ${o.id === active.config.collar ? 'selected' : ''}>${o.label}</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label mb-1" for="gs-silhouette">Silhouette / Hem</label>
                <select class="form-select form-select-sm" id="gs-silhouette">
                  <option value="straight" ${active.config.silhouette === 'straight' ? 'selected' : ''}>Straight Cut</option>
                  <option value="a-line" ${active.config.silhouette === 'a-line' ? 'selected' : ''}>A-Line</option>
                  <option value="flared" ${active.config.silhouette === 'flared' ? 'selected' : ''}>Flared / Anarkali</option>
                </select>
              </div>
            </div>

            <div class="row g-2">
              <div class="col-6">
                <label class="form-label mb-1" for="gs-fabric">Fabric Material</label>
                <select class="form-select form-select-sm" id="gs-fabric">
                  <option value="">— Select Fabric —</option>
                  ${fabrics.map((f) => `<option value="${f.id}" data-hex="${esc(f.swatch_hex)}" ${Number(f.id) === Number(active.fabric_id) ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label mb-1" for="gs-pattern">Fabric Texture / Motif</label>
                <select class="form-select form-select-sm" id="gs-pattern">
                  ${PATTERN_OVERLAYS.map((p) => `<option value="${p.id}" ${p.id === active.pattern_key ? 'selected' : ''}>${p.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <div>
              <label class="form-label mb-1" for="gs-collection">Assign Collection</label>
              <select class="form-select form-select-sm" id="gs-collection">
                <option value="">— Unassigned —</option>
                ${collections.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(active.collection_id) ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}
              </select>
            </div>

            <!-- Colours -->
            <div class="row g-2 pt-1">
              <div class="col-4">
                <label class="form-label mb-1" for="gs-c1">Primary</label>
                <input type="color" class="form-control form-control-color w-100" id="gs-c1" value="${esc(active.primary_color)}">
              </div>
              <div class="col-4">
                <label class="form-label mb-1" for="gs-c2">Trim / Border</label>
                <input type="color" class="form-control form-control-color w-100" id="gs-c2" value="${esc(active.secondary_color)}">
              </div>
              <div class="col-4">
                <label class="form-label mb-1" for="gs-c3">Outline / Stitch</label>
                <input type="color" class="form-control form-control-color w-100" id="gs-c3" value="${esc(active.accent_color)}">
              </div>
            </div>

            ${palettes.length ? `
              <div>
                <div class="fv-muted mb-1" style="font-size:0.72rem;">Apply Studio Colour Palette</div>
                <div class="d-flex flex-wrap gap-1">
                  ${palettes.map((p) => `<button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-apply-pal='${esc(JSON.stringify(p.colors))}'>${esc(p.name)}</button>`).join('')}
                </div>
              </div>
            ` : ''}

            <div>
              <label class="form-label mb-1" for="gs-notes">Design &amp; Construction Notes</label>
              <textarea class="form-control form-control-sm" id="gs-notes" rows="3">${esc(active.design_notes)}</textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  function syncInputsFromActive() {
    document.getElementById('gs-title').value = active.title;
    document.getElementById('gs-code').value = active.style_code;
    document.getElementById('gs-category').value = active.category;
    document.getElementById('gs-status').value = active.status;
    document.getElementById('gs-neckline').value = active.config.neckline || 'round';
    document.getElementById('gs-sleeve').value = active.config.sleeve || 'short';
    document.getElementById('gs-collar').value = active.config.collar || 'none';
    document.getElementById('gs-silhouette').value = active.config.silhouette || 'straight';
    document.getElementById('gs-fabric').value = active.fabric_id || '';
    document.getElementById('gs-pattern').value = active.pattern_key || 'none';
    document.getElementById('gs-collection').value = active.collection_id || '';
    document.getElementById('gs-c1').value = active.primary_color;
    document.getElementById('gs-c2').value = active.secondary_color;
    document.getElementById('gs-c3').value = active.accent_color;
    document.getElementById('gs-notes').value = active.design_notes || '';
    document.getElementById('gs-ver-badge').textContent = 'v' + active.version_number;
    document.getElementById('gs-code-badge').textContent = active.style_code;
  }

  function refreshPreview() {
    document.getElementById('gs-front-box').innerHTML = renderGarmentFlatSVG(active, 'front');
    document.getElementById('gs-back-box').innerHTML = renderGarmentFlatSVG(active, 'back');
    document.getElementById('gs-ver-badge').textContent = 'v' + active.version_number;
    document.getElementById('gs-code-badge').textContent = active.style_code;
  }

  function renderDesignList() {
    const list = document.getElementById('gs-design-list');
    if (!designs.length) {
      list.innerHTML = '<div class="p-3 small fv-muted">No garment designs saved yet.</div>';
      return;
    }
    list.innerHTML = designs.map((d) => `
      <div class="list-group-item d-flex align-items-center justify-content-between gap-2 ${Number(d.id) === Number(active.id) ? 'fw-semibold' : ''}" style="${Number(d.id) === Number(active.id) ? 'background:rgba(212,175,114,0.16); border-left:2px solid var(--fv-gold);' : ''}">
        <button type="button" class="btn btn-sm p-0 text-start flex-grow-1" data-pick-design="${d.id}">
          <div class="d-flex align-items-center gap-2">
            <span class="fv-swatch" style="width:14px; height:14px; background:${esc(d.primary_color)};"></span>
            <span class="small text-truncate">${esc(d.title)}</span>
          </div>
          <div class="fv-muted" style="font-size:0.72rem;">${esc(d.style_code)} · ${esc(d.category)} · v${d.version_number}</div>
        </button>
        <button type="button" class="btn btn-sm text-danger p-1" data-del-design="${d.id}" title="Delete design">×</button>
      </div>
    `).join('');

    list.querySelectorAll('[data-pick-design]').forEach((b) => {
      b.addEventListener('click', () => {
        const found = designs.find((x) => Number(x.id) === Number(b.dataset.pickDesign));
        if (!found) return;
        Object.assign(active, {
          id: found.id,
          style_code: found.style_code,
          title: found.title,
          category: found.category,
          collection_id: found.collection_id || '',
          status: found.status,
          fabric_id: found.fabric_id || '',
          primary_color: found.primary_color,
          secondary_color: found.secondary_color,
          accent_color: found.accent_color,
          pattern_key: found.pattern_key || 'none',
          config: { ...(found.config || {}) },
          design_notes: found.design_notes || '',
          version_number: found.version_number || 1,
          version_history: found.version_history || [],
        });
        syncInputsFromActive();
        refreshPreview();
        renderDesignList();
        renderVersions();
      });
    });

    list.querySelectorAll('[data-del-design]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!(await confirmDelete('Delete this garment design and its version history?'))) return;
        await api.del('api/garments.php?id=' + b.dataset.delDesign);
        designs = designs.filter((x) => Number(x.id) !== Number(b.dataset.delDesign));
        if (Number(active.id) === Number(b.dataset.delDesign)) active.id = null;
        renderDesignList();
        toast('Garment design deleted.');
      });
    });
  }

  function renderVersions() {
    const box = document.getElementById('gs-versions-box');
    const hist = Array.isArray(active.version_history) ? active.version_history : [];
    if (!hist.length) {
      box.innerHTML = '<div class="small fv-muted">Save a design or click "Save as New Version" to track design iterations.</div>';
      return;
    }
    box.innerHTML = hist.slice().reverse().map((v, idx) => `
      <div class="d-flex justify-content-between align-items-center py-1 border-bottom small">
        <div>
          <strong>v${v.version}</strong> · ${esc(v.note || 'Snapshot')}
          <span class="fv-muted ms-1" style="font-size:0.74rem;">${esc(v.date || '')}</span>
        </div>
        ${v.config ? `<button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-restore-ver="${hist.length - 1 - idx}">Restore</button>` : ''}
      </div>
    `).join('');

    box.querySelectorAll('[data-restore-ver]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const snap = hist[Number(btn.dataset.restoreVer)];
        if (!snap) return;
        if (snap.config) active.config = { ...snap.config };
        if (snap.primary_color) active.primary_color = snap.primary_color;
        if (snap.secondary_color) active.secondary_color = snap.secondary_color;
        syncInputsFromActive();
        refreshPreview();
        toast('Restored v' + snap.version + ' into editor.');
      });
    });
  }

  // Bind Live Control Changes
  const bindVal = (id, fn) => document.getElementById(id)?.addEventListener('input', (e) => { fn(e.target.value); refreshPreview(); });
  bindVal('gs-title', (v) => { active.title = v; });
  bindVal('gs-code', (v) => { active.style_code = v; });
  bindVal('gs-category', (v) => { active.category = v; });
  bindVal('gs-status', (v) => { active.status = v; });
  bindVal('gs-neckline', (v) => { active.config.neckline = v; });
  bindVal('gs-sleeve', (v) => { active.config.sleeve = v; });
  bindVal('gs-collar', (v) => { active.config.collar = v; });
  bindVal('gs-silhouette', (v) => { active.config.silhouette = v; });
  bindVal('gs-pattern', (v) => { active.pattern_key = v; });
  bindVal('gs-collection', (v) => { active.collection_id = v; });
  bindVal('gs-c1', (v) => { active.primary_color = v; });
  bindVal('gs-c2', (v) => { active.secondary_color = v; });
  bindVal('gs-c3', (v) => { active.accent_color = v; });
  bindVal('gs-notes', (v) => { active.design_notes = v; });

  document.getElementById('gs-fabric')?.addEventListener('change', (e) => {
    active.fabric_id = e.target.value;
    const opt = e.target.selectedOptions[0];
    if (opt?.dataset.hex) {
      active.primary_color = opt.dataset.hex;
      document.getElementById('gs-c1').value = active.primary_color;
    }
    refreshPreview();
  });

  container.querySelectorAll('[data-apply-pal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cols = JSON.parse(btn.dataset.applyPal);
      if (cols[2]) active.primary_color = cols[2];
      if (cols[1]) active.secondary_color = cols[1];
      if (cols[4] || cols[0]) active.accent_color = cols[4] || cols[0];
      syncInputsFromActive();
      refreshPreview();
    });
  });

  document.getElementById('gs-new-btn')?.addEventListener('click', () => {
    Object.assign(active, {
      id: null,
      style_code: 'FV-' + Math.floor(100 + Math.random() * 900),
      title: 'Untitled Garment Design',
      version_number: 1,
      version_history: [],
      design_notes: '',
    });
    syncInputsFromActive();
    refreshPreview();
    renderDesignList();
    renderVersions();
  });

  async function saveDesign(asNewVersion = false) {
    const frontSvg = renderGarmentFlatSVG(active, 'front');
    const payload = {
      id: active.id,
      style_code: active.style_code,
      title: active.title.trim() || 'Untitled Garment Design',
      category: active.category,
      collection_id: active.collection_id || null,
      status: active.status,
      fabric_id: active.fabric_id || null,
      primary_color: active.primary_color,
      secondary_color: active.secondary_color,
      accent_color: active.accent_color,
      pattern_key: active.pattern_key,
      config: active.config,
      design_notes: active.design_notes,
      thumbnail_svg: frontSvg,
      save_new_version: asNewVersion,
      version_note: asNewVersion ? prompt('Version note (optional):', 'Updated silhouette & colourway') || 'Revision' : 'Updated',
    };

    try {
      if (active.id) {
        const res = await api.put('api/garments.php', payload);
        active.version_number = res.version_number || active.version_number;
        toast(asNewVersion ? `Saved as version v${active.version_number}.` : 'Garment design updated.');
      } else {
        const res = await api.post('api/garments.php', payload);
        active.id = res.id;
        toast('Garment design saved.');
      }
      const listRes = await api.get('api/garments.php');
      designs = listRes.designs || [];
      const cur = designs.find((x) => Number(x.id) === Number(active.id));
      if (cur) active.version_history = cur.version_history || [];
      renderDesignList();
      renderVersions();
      refreshPreview();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  document.getElementById('gs-save-btn')?.addEventListener('click', () => saveDesign(false));
  document.getElementById('gs-save-ver-btn')?.addEventListener('click', () => saveDesign(true));

  document.getElementById('gs-export-png')?.addEventListener('click', async () => {
    const frontPng = await svgMarkupToPngDataUrl(renderGarmentFlatSVG(active, 'front'));
    const a = document.createElement('a');
    a.href = frontPng;
    a.download = `${active.style_code}_front.png`;
    a.click();
  });

  document.getElementById('gs-send-tp-btn')?.addEventListener('click', async () => {
    const frontImg = await svgMarkupToPngDataUrl(renderGarmentFlatSVG(active, 'front'));
    const backImg = await svgMarkupToPngDataUrl(renderGarmentFlatSVG(active, 'back'));
    const fabricObj = fabrics.find((f) => Number(f.id) === Number(active.fabric_id));
    await api.post('api/techpacks.php', {
      style_number: active.style_code,
      garment_name: active.title,
      garment_design_id: active.id,
      collection_id: active.collection_id || null,
      season: '2026',
      fabric_details: fabricObj ? `${fabricObj.name} (${fabricObj.composition}, ${fabricObj.gsm_weight} GSM)` : 'To be specified',
      color_details: `Primary ${active.primary_color}, Trim ${active.secondary_color}, Stitch ${active.accent_color}`,
      construction_notes: active.design_notes || `${active.category} with ${active.config.neckline} neckline and ${active.config.sleeve} sleeve.`,
      stitching_details: 'Lockstitch 12 SPI · Overlock 4-thread seams',
      front_image: frontImg,
      back_image: backImg,
      bom: [{ item: 'Main Fabric', material: fabricObj?.name || 'Shell Fabric', placement: 'Body', qty: '2.5 m', cost: fabricObj?.price_per_meter || '0' }],
      size_specs: [
        { pom: 'Chest / Bust', xs: '32', s: '34', m: '36', l: '38.5', xl: '41' },
        { pom: 'Waist', xs: '25', s: '27', m: '29', l: '31.5', xl: '34' },
        { pom: 'Garment Length', xs: '40', s: '41', m: '42', l: '43', xl: '44' },
      ],
    });
    toast('Technical Pack generated! Opening Technical Pack Generator...');
    window.location.hash = '#techpacks';
  });

  refreshPreview();
  renderDesignList();
  renderVersions();
}
