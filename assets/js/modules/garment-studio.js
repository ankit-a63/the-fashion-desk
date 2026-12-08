import { api, confirmDelete, esc, renderIcons, toast } from '../core/api.js';

export const WOMENS_GARMENT_CATEGORIES = [
  'Saree', 'Blouse', 'Lehenga', 'Kurti', 'Salwar Suit', 'Gown', 'Dresses', 'Skirts'
];

export const MENS_GARMENT_CATEGORIES = [
  "Men's Kurta", 'Kurta Pajama', 'Sherwani', 'Nehru Jacket', 'Bandhgala',
  'Formal Blazer', 'Pathani Suit', 'Dhoti Kurta', "Men's Formal Shirt",
  "Polo & Men's Tee", 'Formal Trousers', 'Denim & Cargo', 'Hoodie & Sweatshirt'
];

export const UNISEX_GARMENT_CATEGORIES = [
  'Shirts', 'T-Shirts', 'Jeans', 'Jackets', 'Accessories'
];

export const GARMENT_CATEGORIES = [
  ...WOMENS_GARMENT_CATEGORIES,
  ...MENS_GARMENT_CATEGORIES,
  ...UNISEX_GARMENT_CATEGORIES,
];

export function isMensCategory(cat) {
  return MENS_GARMENT_CATEGORIES.includes(cat);
}

const MENS_CATEGORY_DEFAULTS = {
  "Men's Kurta": { gender: 'mens', neckline: 'mandarin', sleeve: 'full', collar: 'mandarin', silhouette: 'straight' },
  'Kurta Pajama': { gender: 'mens', neckline: 'mandarin', sleeve: 'full', collar: 'mandarin', silhouette: 'straight' },
  'Sherwani': { gender: 'mens', neckline: 'mandarin', sleeve: 'full', collar: 'bandhgala', silhouette: 'tailored-mens' },
  'Nehru Jacket': { gender: 'mens', neckline: 'mandarin', sleeve: 'sleeveless', collar: 'mandarin', silhouette: 'tailored-mens' },
  'Bandhgala': { gender: 'mens', neckline: 'mandarin', sleeve: 'full', collar: 'bandhgala', silhouette: 'tailored-mens' },
  'Formal Blazer': { gender: 'mens', neckline: 'v-neck', sleeve: 'full', collar: 'notched-lapel', silhouette: 'tailored-mens' },
  'Pathani Suit': { gender: 'mens', neckline: 'collar', sleeve: 'full', collar: 'shirt-collar', silhouette: 'relaxed-mens' },
  'Dhoti Kurta': { gender: 'mens', neckline: 'mandarin', sleeve: 'full', collar: 'mandarin', silhouette: 'straight' },
  "Men's Formal Shirt": { gender: 'mens', neckline: 'collar', sleeve: 'full', collar: 'shirt-collar', silhouette: 'tailored-mens' },
  "Polo & Men's Tee": { gender: 'mens', neckline: 'collar', sleeve: 'short', collar: 'polo-placket', silhouette: 'straight' },
  'Formal Trousers': { gender: 'mens', neckline: 'round', sleeve: 'sleeveless', collar: 'none', silhouette: 'tailored-mens' },
  'Denim & Cargo': { gender: 'mens', neckline: 'round', sleeve: 'sleeveless', collar: 'none', silhouette: 'relaxed-mens' },
  'Hoodie & Sweatshirt': { gender: 'mens', neckline: 'round', sleeve: 'full', collar: 'hooded', silhouette: 'relaxed-mens' },
};

export const NECKLINE_OPTIONS = [
  { id: 'round', label: 'Round / Crew Neck' },
  { id: 'v-neck', label: 'V-Neck' },
  { id: 'sweetheart', label: 'Sweetheart' },
  { id: 'boat', label: 'Boat / Bateau' },
  { id: 'square', label: 'Square' },
  { id: 'mandarin', label: 'Mandarin / Band Slit' },
  { id: 'halter', label: 'Halter' },
  { id: 'collar', label: 'Shirt / Polo Collar Neck' },
];

export const SLEEVE_OPTIONS = [
  { id: 'sleeveless', label: 'Sleeveless / Waistcoat' },
  { id: 'cap', label: 'Cap Sleeve' },
  { id: 'short', label: 'Short / Half Sleeve' },
  { id: 'elbow', label: 'Elbow Sleeve' },
  { id: 'three-quarter', label: '3/4th Sleeve' },
  { id: 'full', label: 'Full / Tailored Cuff' },
  { id: 'rolled-cuff', label: 'Rolled-Up Tab Sleeve' },
  { id: 'puff', label: 'Puff Sleeve' },
  { id: 'bell', label: 'Bell Sleeve' },
];

export const COLLAR_OPTIONS = [
  { id: 'none', label: 'None / Clean Binding' },
  { id: 'shirt-collar', label: 'Classic Point Shirt Collar' },
  { id: 'mandarin', label: 'Mandarin / Nehru Band' },
  { id: 'bandhgala', label: 'Bandhgala High Stand' },
  { id: 'notched-lapel', label: 'Notched Blazer Lapel' },
  { id: 'shawl-lapel', label: 'Shawl / Velvet Lapel' },
  { id: 'polo-placket', label: 'Polo 2-Button Placket' },
  { id: 'hooded', label: 'Structured Drawstring Hood' },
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
  return `<pattern id="${uid}" width="30" height="30" patternUnits="userSpaceOnUse">
    <circle cx="15" cy="15" r="4" fill="none" stroke="${esc(secondaryColor)}" stroke-width="1.1" stroke-opacity="0.7"/>
    <circle cx="15" cy="10" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
    <circle cx="20" cy="15" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
    <circle cx="15" cy="20" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
    <circle cx="10" cy="15" r="2.2" fill="${esc(secondaryColor)}" fill-opacity="0.3"/>
  </pattern>`;
}

function getNeckPath(neckline, side, cx = 140, neckW = 28) {
  if (side === 'back') {
    return neckline === 'halter'
      ? `M ${cx - 22} 50 Q ${cx} 54 ${cx + 22} 50`
      : `M ${cx - neckW} 50 Q ${cx} 64 ${cx + neckW} 50`;
  }
  switch (neckline) {
    case 'v-neck': return `M ${cx - neckW} 50 L ${cx} 102 L ${cx + neckW} 50`;
    case 'sweetheart': return `M ${cx - neckW} 50 Q ${cx - 14} 84 ${cx} 74 Q ${cx + 14} 84 ${cx + neckW} 50`;
    case 'boat': return `M ${cx - 38} 52 Q ${cx} 64 ${cx + 38} 52`;
    case 'square': return `M ${cx - (neckW - 2)} 50 L ${cx - (neckW - 4)} 84 L ${cx + (neckW - 4)} 84 L ${cx + (neckW - 2)} 50`;
    case 'mandarin': return `M ${cx - 24} 50 Q ${cx} 58 ${cx + 24} 50 M ${cx} 54 L ${cx} 112`;
    case 'halter': return `M ${cx - 20} 44 Q ${cx} 58 ${cx + 20} 44`;
    case 'collar': return `M ${cx - 25} 50 Q ${cx} 64 ${cx + 25} 50`;
    default: return `M ${cx - neckW} 50 Q ${cx} 78 ${cx + neckW} 50`;
  }
}

function getSleevesMarkup(sleeve, primary, secondary, accent, patternFill, side, isMens = false) {
  if (sleeve === 'sleeveless') return '';
  const shL = isMens ? 82 : 88;
  const shR = isMens ? 198 : 192;
  const ahY = isMens ? 108 : 104;
  const cuffH = isMens ? 12 : 0;
  const drawSide = (dir) => {
    const sx = dir === 'L' ? shL : shR;
    const m = dir === 'L' ? -1 : 1;
    let d = '';
    let cuff = '';
    if (sleeve === 'cap') {
      d = `M ${sx} 55 Q ${sx + m * 24} 64 ${sx + m * 22} 90 L ${sx + m * 2} ${ahY} Z`;
    } else if (sleeve === 'short') {
      d = `M ${sx} 55 L ${sx + m * (isMens ? 40 : 38)} 84 L ${sx + m * (isMens ? 30 : 28)} 122 L ${sx + m * 2} ${ahY} Z`;
    } else if (sleeve === 'elbow') {
      d = `M ${sx} 55 L ${sx + m * 46} 116 L ${sx + m * 30} 138 L ${sx + m * 2} ${ahY} Z`;
    } else if (sleeve === 'rolled-cuff') {
      d = `M ${sx} 55 L ${sx + m * 48} 136 L ${sx + m * 32} 152 L ${sx + m * 2} ${ahY} Z`;
      cuff = `<polygon points="${sx + m * 46},128 ${sx + m * 49},138 ${sx + m * 31},153 ${sx + m * 28},143" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>`;
    } else if (sleeve === 'three-quarter') {
      d = `M ${sx} 55 L ${sx + m * 54} 146 L ${sx + m * 38} 164 L ${sx + m * 2} ${ahY} Z`;
    } else if (sleeve === 'puff') {
      d = `M ${sx} 56 Q ${sx + m * 46} 54 ${sx + m * 36} 104 L ${sx + m * 22} 114 L ${sx + m * 2} ${ahY} Z`;
    } else if (sleeve === 'bell') {
      d = `M ${sx} 56 L ${sx + m * 42} 140 L ${sx + m * 62} 178 L ${sx + m * 26} 182 L ${sx + m * 2} ${ahY} Z`;
    } else {
      d = `M ${sx} 55 L ${sx + m * (isMens ? 58 : 62)} 188 L ${sx + m * (isMens ? 40 : 46)} 198 L ${sx + m * 2} ${ahY} Z`;
      if (isMens && cuffH) {
        cuff = `<polygon points="${sx + m * 56},176 ${sx + m * 59},188 ${sx + m * 40},198 ${sx + m * 37},186" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>`;
      }
    }
    const base = `<path d="${d}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.6"/>`;
    const pat = patternFill ? `<path d="${d}" fill="${patternFill}" pointer-events="none"/>` : '';
    return base + pat + cuff;
  };
  return drawSide('L') + drawSide('R');
}

function getCollarMarkup(collar, secondary, accent, side, primary = '#B8868A') {
  if (!collar || collar === 'none') return '';
  if (side === 'back') {
    if (collar === 'hooded') {
      return `<path d="M108 50 Q140 16 172 50 L176 92 Q140 112 104 92 Z" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.5"/>`;
    }
    if (collar === 'shirt-collar' || collar === 'mandarin' || collar === 'bandhgala') {
      return `<path d="M114 43 L114 52 Q140 58 166 52 L166 43 Q140 49 114 43 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>`;
    }
    return '';
  }
  if (collar === 'shirt-collar') {
    return `<path d="M113 48 L104 68 L138 66 L140 56 L142 66 L176 68 L167 48 Q140 57 113 48 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
  }
  if (collar === 'mandarin') {
    return `<path d="M115 44 L115 55 Q140 62 165 55 L165 44 Q140 52 115 44 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
  }
  if (collar === 'bandhgala') {
    return `<path d="M114 39 L114 55 Q140 62 166 55 L166 39 Q140 48 114 39 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>`;
  }
  if (collar === 'notched-lapel') {
    return `
      <path d="M114 49 L99 88 L113 94 L106 105 L140 148 L140 72 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>
      <path d="M166 49 L181 88 L167 94 L174 105 L140 148 L140 72 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>
      <path d="M115 50 L140 132 L165 50 Z" fill="#FAF7F2" stroke="${esc(accent)}" stroke-width="1"/>
    `;
  }
  if (collar === 'shawl-lapel') {
    return `
      <path d="M114 49 Q94 98 140 150 Q186 98 166 49 Q152 60 140 138 Q128 60 114 49 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>
      <path d="M117 50 L140 134 L163 50 Z" fill="#FAF7F2" stroke="${esc(accent)}" stroke-width="1"/>
    `;
  }
  if (collar === 'polo-placket') {
    return `
      <path d="M114 48 L106 66 L138 64 L140 55 L142 64 L174 66 L166 48 Q140 56 114 48 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>
      <rect x="135" y="56" width="10" height="44" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.1"/>
      <circle cx="140" cy="72" r="2" fill="${esc(accent)}"/>
      <circle cx="140" cy="89" r="2" fill="${esc(accent)}"/>
    `;
  }
  if (collar === 'hooded') {
    return `
      <path d="M108 50 Q140 16 172 50 Q168 78 140 78 Q112 78 108 50 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>
      <line x1="133" y1="68" x2="133" y2="108" stroke="${esc(accent)}" stroke-width="1.4"/>
      <line x1="147" y1="68" x2="147" y2="108" stroke="${esc(accent)}" stroke-width="1.4"/>
    `;
  }
  if (collar === 'peter-pan') {
    return `<path d="M112 50 Q98 76 138 68 Q140 58 142 68 Q182 76 168 50" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
  }
  if (collar === 'zari-border') {
    return `<path d="M112 50 Q140 86 168 50" fill="none" stroke="${esc(secondary)}" stroke-width="5"/>`;
  }
  return '';
}

function drawPocketButtons(xs, ys, secondary, accent) {
  return ys.map((y) => `<circle cx="${xs}" cy="${y}" r="2.3" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1"/>`).join('');
}

export function renderGarmentFlatSVG(design, side = 'front') {
  const cat = design.category || 'Kurti';
  const cfg = design.config || {};
  const isMens = cfg.gender === 'mens' || isMensCategory(cat);
  const primary = design.primary_color || '#B8868A';
  const secondary = design.secondary_color || '#E8DCC8';
  const accent = design.accent_color || '#1E1D1B';
  const patternKey = design.pattern_key || 'none';
  const uid = 'pat_' + side + '_' + Math.random().toString(36).slice(2, 8);
  const patDef = buildPatternDef(patternKey, accent, secondary, uid);
  const patFill = patDef ? `url(#${uid})` : '';

  const neckline = cfg.neckline || 'round';
  const sleeve = cfg.sleeve || (cat === 'Nehru Jacket' ? 'sleeveless' : 'short');
  const collar = cfg.collar || 'none';
  const hem = cfg.hem || 'straight';

  let bodyMarkup = '';

  if (cat === 'Jeans' || cat === 'Formal Trousers' || cat === 'Denim & Cargo') {
    const isFormalTrouser = cat === 'Formal Trousers';
    const isCargo = cat === 'Denim & Cargo';
    const waistW = isMens ? 98 : 92;
    const wx = 140 - waistW / 2;
    const wxR = 140 + waistW / 2;
    const legOut = isCargo ? 196 : (isMens ? 190 : 194);
    const legIn = isCargo ? 84 : (isMens ? 90 : 86);
    const hemL1 = isFormalTrouser ? 98 : 96;
    const hemR2 = isFormalTrouser ? 182 : 184;
    const legs = `M${wx} 58 L${wxR} 58 L${legOut} 146 L${hemR2} 316 L${isMens ? 148 : 150} 316 L140 156 L${isMens ? 132 : 130} 316 L${hemL1} 316 L${legIn} 146 Z`;

    let details = '';
    if (side === 'front') {
      details += isFormalTrouser
        ? `<path d="M98 76 L114 114 M182 76 L166 114 M140 72 L140 132" fill="none" stroke="${esc(accent)}" stroke-width="1.2"/>
           <line x1="115" y1="95" x2="115" y2="310" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.45"/>
           <line x1="165" y1="95" x2="165" y2="310" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.45"/>
           <rect x="108" y="54" width="5" height="16" fill="${esc(accent)}"/><rect x="137.5" y="54" width="5" height="16" fill="${esc(accent)}"/><rect x="167" y="54" width="5" height="16" fill="${esc(accent)}"/>`
        : `<path d="M98 78 Q112 96 124 78 M182 78 Q168 96 156 78 M140 74 L140 132" fill="none" stroke="${esc(accent)}" stroke-width="1.2" stroke-dasharray="3 2"/>`;
      if (isCargo) {
        details += `
          <rect x="86" y="156" width="24" height="44" rx="2" fill="${esc(secondary)}" fill-opacity="0.7" stroke="${esc(accent)}" stroke-width="1.2"/>
          <path d="M86 156 L110 156 L110 168 L86 168 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
          <rect x="170" y="156" width="24" height="44" rx="2" fill="${esc(secondary)}" fill-opacity="0.7" stroke="${esc(accent)}" stroke-width="1.2"/>
          <path d="M170 156 L194 156 L194 168 L170 168 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
        `;
      }
    } else {
      details = isFormalTrouser
        ? `<line x1="102" y1="98" x2="128" y2="98" stroke="${esc(accent)}" stroke-width="1.8"/><line x1="152" y1="98" x2="178" y2="98" stroke="${esc(accent)}" stroke-width="1.8"/><circle cx="115" cy="102" r="1.8" fill="${esc(secondary)}" stroke="${esc(accent)}"/><circle cx="165" cy="102" r="1.8" fill="${esc(secondary)}" stroke="${esc(accent)}"/>`
        : `<path d="M102 95 L126 95 L124 124 L114 130 L104 124 Z M154 95 L178 95 L176 124 L166 130 L156 124 Z M96 76 Q140 86 184 76" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.2"/>`;
    }

    bodyMarkup = `
      <path d="${legs}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${legs}" fill="${patFill}"/>` : ''}
      <rect x="${wx}" y="54" width="${waistW}" height="16" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>
      ${details}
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
    const blouse = getSleevesMarkup(sleeve, secondary, secondary, accent, '', side, false) +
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
    const choli = getSleevesMarkup(sleeve, secondary, secondary, accent, '', side, false) +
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
    bodyMarkup = `
      <path d="M105 95 C105 45 175 45 175 95" fill="none" stroke="${esc(accent)}" stroke-width="5"/>
      <rect x="78" y="95" width="124" height="150" rx="4" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<rect x="78" y="95" width="124" height="150" rx="4" fill="${patFill}"/>` : ''}
      <rect x="78" y="210" width="124" height="35" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.2"/>
      <circle cx="140" cy="145" r="14" fill="none" stroke="${esc(secondary)}" stroke-width="2"/>
    `;
  } else {
    // Upper / Full Garments — Women's & Menswear / Boyswear Parametric Blocks
    const lengthMap = {
      'Blouse': 142,
      'T-Shirts': 205,
      "Polo & Men's Tee": 208,
      'Shirts': 215,
      "Men's Formal Shirt": 218,
      'Hoodie & Sweatshirt': 218,
      'Nehru Jacket': 216,
      'Bandhgala': 224,
      'Formal Blazer': 226,
      'Jackets': 222,
      'Pathani Suit': 248,
      "Men's Kurta": 258,
      'Kurta Pajama': 246,
      'Dhoti Kurta': 236,
      'Sherwani': 276,
      'Kurti': 275,
      'Salwar Suit': 265,
      'Dresses': 280,
      'Gown': 320,
    };
    const bottomY = lengthMap[cat] || 245;

    let torsoD = '';
    if (isMens) {
      // Structured Broad-Shouldered Menswear / Boyswear Block
      const taper = cfg.silhouette === 'tailored-mens' ? 5 : 0;
      const flareM = cfg.silhouette === 'relaxed-mens' ? 8 : (cat === 'Sherwani' ? 14 : 2);
      const hemCurve = (cat === "Men's Formal Shirt" || cat === 'Pathani Suit' || hem === 'curved') ? bottomY + 12 : bottomY;
      torsoD = `M115 48 L82 55 L92 108 L${95 + taper} 152 L${92 - flareM} ${bottomY} Q140 ${hemCurve} ${188 + flareM} ${bottomY} L${185 - taper} 152 L188 108 L198 55 L165 48 Z`;
    } else {
      const flare = (cat === 'Gown' || cat === 'Dresses' || cfg.silhouette === 'a-line' || cfg.silhouette === 'flared') ? 38 : (cat === 'Kurti' ? 18 : 4);
      const hemCurve = hem === 'curved' ? bottomY + 14 : (hem === 'scalloped' ? bottomY + 8 : bottomY);
      torsoD = `M112 50 L88 56 L98 106 L102 150 L${88 - flare} ${bottomY} Q140 ${hemCurve} ${192 + flare} ${bottomY} L178 150 L182 106 L192 56 L168 50 Z`;
    }

    const effSleeve = cat === 'Nehru Jacket' ? 'sleeveless' : sleeve;
    const sleeves = getSleevesMarkup(effSleeve, primary, secondary, accent, patFill, side, isMens);
    const collarHtml = getCollarMarkup(collar, secondary, accent, side, primary);

    let extra = '';
    let lowerSet = '';

    // Menswear Back Construction Details
    if (isMens && side === 'back') {
      if (cat === "Men's Formal Shirt" || cat === 'Shirts' || cat === 'Pathani Suit') {
        extra += `<line x1="88" y1="86" x2="192" y2="86" stroke="${esc(accent)}" stroke-width="1.2"/>
                  <path d="M134 86 L134 114 M146 86 L146 114" stroke="${esc(accent)}" stroke-width="0.9" stroke-opacity="0.55"/>`;
      }
      if (cat === 'Formal Blazer' || cat === 'Bandhgala' || cat === 'Sherwani') {
        extra += `<line x1="140" y1="54" x2="140" y2="${bottomY}" stroke="${esc(accent)}" stroke-width="1" stroke-opacity="0.55"/>
                  <rect x="137" y="${bottomY - 46}" width="6" height="46" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1"/>`;
      }
      if (cat === 'Nehru Jacket') {
        extra += `<path d="M104 148 L176 148 L174 156 L106 156 Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1"/>`;
      }
    }

    // Front Plackets, Pockets, Lapels & Ethnic Lower Pieces
    if ((cat === 'Shirts' || cat === 'Jackets' || cat === "Men's Formal Shirt" || cat === 'Nehru Jacket' || cat === 'Bandhgala' || cat === 'Sherwani' || cat === 'Formal Blazer') && side === 'front') {
      const startY = cat === 'Formal Blazer' ? 142 : 58;
      extra += `<line x1="140" y1="${startY}" x2="140" y2="${bottomY}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
      const btnYs = cat === 'Formal Blazer'
        ? [156, 184]
        : (cat === 'Sherwani' ? [82, 108, 134, 160, 186, 212] : [80, 108, 136, 164, 192]);
      extra += drawPocketButtons(140, btnYs.filter((by) => by < bottomY - 12), secondary, accent);

      if (cat === 'Formal Blazer' || cat === 'Nehru Jacket' || cat === 'Bandhgala' || cat === 'Sherwani') {
        // Chest welt pocket + pocket square accent
        extra += `<polygon points="154,96 172,96 168,87 158,89" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1"/>`;
        extra += `<line x1="152" y1="96" x2="174" y2="96" stroke="${esc(accent)}" stroke-width="1.8"/>`;
        if (cat !== 'Sherwani') {
          extra += `<rect x="98" y="168" width="24" height="16" rx="1" fill="${esc(secondary)}" fill-opacity="0.35" stroke="${esc(accent)}" stroke-width="1.1"/>
                    <rect x="158" y="168" width="24" height="16" rx="1" fill="${esc(secondary)}" fill-opacity="0.35" stroke="${esc(accent)}" stroke-width="1.1"/>`;
        }
      }
      if (cat === "Men's Formal Shirt" || cat === 'Shirts') {
        extra += `<path d="M153 96 L175 96 L175 118 Q164 124 153 118 Z" fill="none" stroke="${esc(accent)}" stroke-width="1.1"/>`;
      }
    }

    if ((cat === "Men's Kurta" || cat === 'Kurta Pajama' || cat === 'Dhoti Kurta' || cat === 'Pathani Suit') && side === 'front') {
      extra += `<rect x="135" y="56" width="10" height="62" fill="${esc(secondary)}" fill-opacity="0.7" stroke="${esc(accent)}" stroke-width="1.1"/>`;
      extra += drawPocketButtons(140, [70, 88, 106], primary, accent);
      if (cat === 'Pathani Suit') {
        extra += `<rect x="100" y="92" width="22" height="24" fill="${esc(secondary)}" fill-opacity="0.45" stroke="${esc(accent)}" stroke-width="1.1"/>
                  <rect x="158" y="92" width="22" height="24" fill="${esc(secondary)}" fill-opacity="0.45" stroke="${esc(accent)}" stroke-width="1.1"/>`;
      }
      // Side seam slits
      extra += `<line x1="94" y1="${bottomY - 40}" x2="94" y2="${bottomY}" stroke="${esc(accent)}" stroke-width="2"/>
                <line x1="186" y1="${bottomY - 40}" x2="186" y2="${bottomY}" stroke="${esc(accent)}" stroke-width="2"/>`;
    }

    if (cat === 'Hoodie & Sweatshirt') {
      if (side === 'front') {
        extra += `<path d="M110 156 L170 156 L178 198 L102 198 Z" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.3"/>
                  <line x1="104" y1="176" x2="110" y2="156" stroke="${esc(accent)}" stroke-width="1.1"/>
                  <line x1="176" y1="176" x2="170" y2="156" stroke="${esc(accent)}" stroke-width="1.1"/>`;
      }
      extra += `<rect x="92" y="${bottomY - 14}" width="96" height="14" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.3"/>`;
    }

    if (cat === 'Salwar Suit') {
      lowerSet = `<path d="M104 ${bottomY - 6} L100 328 L134 328 L140 278 L146 328 L180 328 L176 ${bottomY - 6} Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>`;
    } else if (cat === 'Kurta Pajama' || cat === 'Sherwani') {
      const legStart = bottomY - 12;
      lowerSet = `<path d="M104 ${legStart} L108 326 L132 326 L140 276 L148 326 L172 326 L176 ${legStart} Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.4"/>`;
    } else if (cat === 'Pathani Suit') {
      lowerSet = `<path d="M100 ${bottomY - 10} L86 286 L104 326 L132 326 L140 274 L148 326 L176 326 L194 286 L180 ${bottomY - 10} Z" fill="${esc(primary)}" fill-opacity="0.9" stroke="${esc(accent)}" stroke-width="1.4"/>`;
    } else if (cat === 'Dhoti Kurta') {
      lowerSet = `<path d="M98 ${bottomY - 8} Q82 288 106 325 L135 316 L140 272 L145 316 L174 325 Q198 288 182 ${bottomY - 8} Z" fill="${esc(secondary)}" stroke="${esc(accent)}" stroke-width="1.5"/>
                  <path d="M140 242 Q122 284 106 324 M140 242 Q158 284 174 324" fill="none" stroke="${esc(accent)}" stroke-width="1.1"/>
                  <line x1="106" y1="322" x2="174" y2="322" stroke="${esc(primary)}" stroke-width="3"/>`;
    }

    if (hem === 'zari' || cat === 'Kurti' || cat === 'Gown' || cat === 'Sherwani') {
      const fl = isMens ? (cat === 'Sherwani' ? 14 : 2) : (cat === 'Gown' ? 38 : 18);
      const hc = isMens ? bottomY : (hem === 'curved' ? bottomY + 14 : (hem === 'scalloped' ? bottomY + 8 : bottomY));
      const sxL = isMens ? 92 - fl : 88 - fl;
      const sxR = isMens ? 188 + fl : 192 + fl;
      extra += `<path d="M${sxL + 1} ${bottomY - 12} Q140 ${hc - 8} ${sxR - 1} ${bottomY - 12} L${sxR} ${bottomY} Q140 ${hc} ${sxL} ${bottomY} Z" fill="${esc(secondary)}" fill-opacity="0.85" stroke="${esc(accent)}" stroke-width="1"/>`;
    }

    bodyMarkup = `
      ${lowerSet}
      ${sleeves}
      <path d="${torsoD}" fill="${esc(primary)}" stroke="${esc(accent)}" stroke-width="1.8"/>
      ${patFill ? `<path d="${torsoD}" fill="${patFill}"/>` : ''}
      ${extra}
      <path d="${getNeckPath(neckline, side, 140, isMens ? 25 : 28)}" fill="#FAF7F2" stroke="${esc(accent)}" stroke-width="1.5"/>
      ${collarHtml}
    `;
  }

  return `<svg viewBox="0 0 280 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cat)} ${side} technical flat">
    <defs>${patDef}</defs>
    <rect x="0" y="0" width="280" height="350" fill="#FFFDF9"/>
    <line x1="140" y1="16" x2="140" y2="338" stroke="#D8CCB8" stroke-width="0.8" stroke-dasharray="4 4"/>
    ${bodyMarkup}
    <text x="14" y="24" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#6B655D">${side.toUpperCase()} VIEW</text>
    <text x="266" y="24" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="600" fill="#8C7E6A">${isMens ? 'MENSWEAR' : 'WOMENSWEAR'}</text>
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
  let listFilter = 'all';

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

  const firstCat = designs[0]?.category || 'Kurti';
  const active = {
    id: designs[0]?.id || null,
    style_code: designs[0]?.style_code || 'FV-NEW-001',
    title: designs[0]?.title || 'New Garment Concept',
    category: firstCat,
    collection_id: designs[0]?.collection_id || '',
    status: designs[0]?.status || 'Draft',
    fabric_id: designs[0]?.fabric_id || '',
    primary_color: designs[0]?.primary_color || '#B8868A',
    secondary_color: designs[0]?.secondary_color || '#E8DCC8',
    accent_color: designs[0]?.accent_color || '#1E1D1B',
    pattern_key: designs[0]?.pattern_key || 'none',
    config: {
      gender: designs[0]?.config?.gender || (isMensCategory(firstCat) ? 'mens' : 'womens'),
      neckline: designs[0]?.config?.neckline || 'sweetheart',
      sleeve: designs[0]?.config?.sleeve || 'three-quarter',
      collar: designs[0]?.config?.collar || 'mandarin',
      hem: designs[0]?.config?.hem || 'straight',
      silhouette: designs[0]?.config?.silhouette || 'a-line',
    },
    design_notes: designs[0]?.design_notes || '',
    version_number: designs[0]?.version_number || 1,
    version_history: designs[0]?.version_history || [],
  };

  function categoryOptionsHtml(selected) {
    return `
      <optgroup label="Womenswear &amp; Ethnic">
        ${WOMENS_GARMENT_CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === selected ? 'selected' : ''}>${esc(c)}</option>`).join('')}
      </optgroup>
      <optgroup label="Menswear &amp; Boyswear">
        ${MENS_GARMENT_CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === selected ? 'selected' : ''}>${esc(c)}</option>`).join('')}
      </optgroup>
      <optgroup label="Unisex &amp; Studio Essentials">
        ${UNISEX_GARMENT_CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === selected ? 'selected' : ''}>${esc(c)}</option>`).join('')}
      </optgroup>
    `;
  }

  container.innerHTML = `
    <div class="fv-page-head">
      <div>
        <div class="fv-eyebrow">Parametric Womenswear, Menswear &amp; Boyswear Technical Flats</div>
        <h1 class="fv-page-title">Garment Design Studio</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="gs-new-btn"><i data-lucide="plus"></i><span>New Women's</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="gs-new-mens-btn"><i data-lucide="user-plus"></i><span>New Men's / Boys</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="gs-save-ver-btn"><i data-lucide="git-branch"></i><span>Save Version</span></button>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="gs-save-btn"><i data-lucide="save"></i><span>Save Design</span></button>
        <button type="button" class="fv-btn-rose fv-btn-sm" id="gs-send-tp-btn"><i data-lucide="file-spreadsheet"></i><span>Create Tech Pack</span></button>
      </div>
    </div>

    <div class="row g-3">
      <!-- Left: Saved Designs List -->
      <div class="col-lg-3">
        <div class="fv-card">
          <div class="fv-card-header py-2 d-flex justify-content-between align-items-center">
            <strong class="small text-uppercase">Saved (${designs.length})</strong>
            <div class="btn-group btn-group-sm" role="group" aria-label="Filter designs">
              <button type="button" class="btn btn-sm py-0 px-2 fv-btn-primary" data-gs-filter="all">All</button>
              <button type="button" class="btn btn-sm py-0 px-2 fv-btn-secondary" data-gs-filter="womens">Women</button>
              <button type="button" class="btn btn-sm py-0 px-2 fv-btn-secondary" data-gs-filter="mens">Men</button>
            </div>
          </div>
          <div class="list-group list-group-flush" id="gs-design-list" style="max-height:680px; overflow-y:auto;"></div>
        </div>
      </div>

      <!-- Center: Live Front & Back Technical Stage -->
      <div class="col-lg-5">
        <div class="fv-card p-3 mb-3">
          <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
            <div>
              <span class="fv-badge fv-badge-gold" id="gs-ver-badge">v${active.version_number}</span>
              <span class="fv-badge ms-1" id="gs-code-badge">${esc(active.style_code)}</span>
              <span class="fv-badge ms-1" id="gs-gender-badge">${active.config.gender === 'mens' ? 'Menswear / Boys' : 'Womenswear'}</span>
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
          <div class="fv-card-header py-2 d-flex justify-content-between align-items-center">
            <strong class="small text-uppercase">Garment Specifications</strong>
            <select class="form-select form-select-sm w-auto" id="gs-gender" aria-label="Collection division">
              <option value="womens" ${active.config.gender !== 'mens' ? 'selected' : ''}>Womenswear</option>
              <option value="mens" ${active.config.gender === 'mens' ? 'selected' : ''}>Menswear &amp; Boys</option>
            </select>
          </div>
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
                  ${categoryOptionsHtml(active.category)}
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
                <label class="form-label mb-1" for="gs-collar">Collar / Lapel / Trim</label>
                <select class="form-select form-select-sm" id="gs-collar">
                  ${COLLAR_OPTIONS.map((o) => `<option value="${o.id}" ${o.id === active.config.collar ? 'selected' : ''}>${o.label}</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label mb-1" for="gs-silhouette">Silhouette / Fit</label>
                <select class="form-select form-select-sm" id="gs-silhouette">
                  <option value="straight" ${active.config.silhouette === 'straight' ? 'selected' : ''}>Straight Cut</option>
                  <option value="tailored-mens" ${active.config.silhouette === 'tailored-mens' ? 'selected' : ''}>Tailored / Slim Menswear</option>
                  <option value="relaxed-mens" ${active.config.silhouette === 'relaxed-mens' ? 'selected' : ''}>Relaxed / Oversized</option>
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
                <label class="form-label mb-1" for="gs-c2">Trim / Contrast</label>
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
    document.getElementById('gs-gender').value = active.config.gender === 'mens' ? 'mens' : 'womens';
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
    document.getElementById('gs-gender-badge').textContent = active.config.gender === 'mens' ? 'Menswear / Boys' : 'Womenswear';
  }

  function refreshPreview() {
    document.getElementById('gs-front-box').innerHTML = renderGarmentFlatSVG(active, 'front');
    document.getElementById('gs-back-box').innerHTML = renderGarmentFlatSVG(active, 'back');
    document.getElementById('gs-ver-badge').textContent = 'v' + active.version_number;
    document.getElementById('gs-code-badge').textContent = active.style_code;
    document.getElementById('gs-gender-badge').textContent = active.config.gender === 'mens' ? 'Menswear / Boys' : 'Womenswear';
  }

  function renderDesignList() {
    const list = document.getElementById('gs-design-list');
    const filtered = designs.filter((d) => {
      const dm = d.config?.gender === 'mens' || isMensCategory(d.category);
      if (listFilter === 'mens') return dm;
      if (listFilter === 'womens') return !dm;
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = `<div class="p-3 small fv-muted">No ${listFilter === 'mens' ? 'menswear' : (listFilter === 'womens' ? 'womenswear' : 'garment')} designs saved yet.</div>`;
      return;
    }

    list.innerHTML = filtered.map((d) => {
      const dm = d.config?.gender === 'mens' || isMensCategory(d.category);
      return `
        <div class="list-group-item d-flex align-items-center justify-content-between gap-2 ${Number(d.id) === Number(active.id) ? 'fw-semibold' : ''}" style="${Number(d.id) === Number(active.id) ? 'background:rgba(212,175,114,0.16); border-left:2px solid var(--fv-gold);' : ''}">
          <button type="button" class="btn btn-sm p-0 text-start flex-grow-1" data-pick-design="${d.id}">
            <div class="d-flex align-items-center gap-2">
              <span class="fv-swatch" style="width:14px; height:14px; background:${esc(d.primary_color)};"></span>
              <span class="small text-truncate">${esc(d.title)}</span>
            </div>
            <div class="fv-muted" style="font-size:0.72rem;">${esc(d.style_code)} · ${esc(d.category)} · ${dm ? 'Men' : 'Women'} · v${d.version_number}</div>
          </button>
          <button type="button" class="btn btn-sm text-danger p-1" data-del-design="${d.id}" title="Delete design">×</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-pick-design]').forEach((b) => {
      b.addEventListener('click', () => {
        const found = designs.find((x) => Number(x.id) === Number(b.dataset.pickDesign));
        if (!found) return;
        const foundMens = found.config?.gender === 'mens' || isMensCategory(found.category);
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
          config: { ...(found.config || {}), gender: found.config?.gender || (foundMens ? 'mens' : 'womens') },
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
      box.innerHTML = '<div class="small fv-muted">Save a design or click "Save Version" to track design iterations.</div>';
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

  container.querySelectorAll('[data-gs-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      listFilter = btn.dataset.gsFilter;
      container.querySelectorAll('[data-gs-filter]').forEach((x) => {
        x.className = `btn btn-sm py-0 px-2 ${x.dataset.gsFilter === listFilter ? 'fv-btn-primary' : 'fv-btn-secondary'}`;
      });
      renderDesignList();
    });
  });

  // Division & Category Smart Defaults
  document.getElementById('gs-gender')?.addEventListener('change', (e) => {
    const g = e.target.value;
    active.config.gender = g;
    if (g === 'mens' && WOMENS_GARMENT_CATEGORIES.includes(active.category)) {
      active.category = "Men's Kurta";
      Object.assign(active.config, MENS_CATEGORY_DEFAULTS["Men's Kurta"]);
      syncInputsFromActive();
    } else if (g === 'womens' && MENS_GARMENT_CATEGORIES.includes(active.category)) {
      active.category = 'Kurti';
      active.config.neckline = 'sweetheart';
      active.config.sleeve = 'three-quarter';
      active.config.collar = 'mandarin';
      active.config.silhouette = 'a-line';
      syncInputsFromActive();
    }
    refreshPreview();
  });

  document.getElementById('gs-category')?.addEventListener('change', (e) => {
    const cat = e.target.value;
    active.category = cat;
    if (MENS_CATEGORY_DEFAULTS[cat]) {
      Object.assign(active.config, MENS_CATEGORY_DEFAULTS[cat]);
      syncInputsFromActive();
    } else if (WOMENS_GARMENT_CATEGORIES.includes(cat)) {
      active.config.gender = 'womens';
      syncInputsFromActive();
    }
    refreshPreview();
  });

  // Bind Live Control Changes
  const bindVal = (id, fn) => document.getElementById(id)?.addEventListener('input', (e) => { fn(e.target.value); refreshPreview(); });
  bindVal('gs-title', (v) => { active.title = v; });
  bindVal('gs-code', (v) => { active.style_code = v; });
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
      title: 'Untitled Womenswear Design',
      category: 'Kurti',
      primary_color: '#B8868A',
      secondary_color: '#E8DCC8',
      accent_color: '#1E1D1B',
      config: { gender: 'womens', neckline: 'sweetheart', sleeve: 'three-quarter', collar: 'mandarin', hem: 'straight', silhouette: 'a-line' },
      version_number: 1,
      version_history: [],
      design_notes: '',
    });
    syncInputsFromActive();
    refreshPreview();
    renderDesignList();
    renderVersions();
  });

  document.getElementById('gs-new-mens-btn')?.addEventListener('click', () => {
    Object.assign(active, {
      id: null,
      style_code: 'FV-MN-' + Math.floor(100 + Math.random() * 900),
      title: 'Untitled Menswear Design',
      category: 'Nehru Jacket',
      primary_color: '#1F3A52',
      secondary_color: '#D4AF72',
      accent_color: '#171717',
      pattern_key: 'none',
      config: { gender: 'mens', neckline: 'mandarin', sleeve: 'sleeveless', collar: 'mandarin', hem: 'straight', silhouette: 'tailored-mens' },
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
    const isMensDesign = active.config.gender === 'mens' || isMensCategory(active.category);
    const sizeSpecs = isMensDesign
      ? [
          { pom: 'Chest (Full)', xs: '36', s: '38', m: '40', l: '42', xl: '44' },
          { pom: 'Waist', xs: '30', s: '32', m: '34', l: '36', xl: '38' },
          { pom: 'Across Shoulder', xs: '16.5', s: '17.2', m: '18.0', l: '18.8', xl: '19.5' },
          { pom: 'Garment Length', xs: '28', s: '29', m: '30', l: '31', xl: '32' },
        ]
      : [
          { pom: 'Chest / Bust', xs: '32', s: '34', m: '36', l: '38.5', xl: '41' },
          { pom: 'Waist', xs: '25', s: '27', m: '29', l: '31.5', xl: '34' },
          { pom: 'Garment Length', xs: '40', s: '41', m: '42', l: '43', xl: '44' },
        ];

    await api.post('api/techpacks.php', {
      style_number: active.style_code,
      garment_name: active.title,
      garment_design_id: active.id,
      collection_id: active.collection_id || null,
      season: '2026',
      fabric_details: fabricObj ? `${fabricObj.name} (${fabricObj.composition}, ${fabricObj.gsm_weight} GSM)` : 'To be specified',
      color_details: `Primary ${active.primary_color}, Trim ${active.secondary_color}, Stitch ${active.accent_color}`,
      construction_notes: active.design_notes || `${active.category} (${isMensDesign ? 'Menswear' : 'Womenswear'}) with ${active.config.neckline} neckline, ${active.config.collar} collar, and ${active.config.sleeve} sleeve.`,
      stitching_details: 'Lockstitch 12 SPI · Overlock 4-thread seams',
      front_image: frontImg,
      back_image: backImg,
      bom: [{ item: 'Main Fabric', material: fabricObj?.name || 'Shell Fabric', placement: 'Body', qty: isMensDesign ? '2.8 m' : '2.5 m', cost: fabricObj?.price_per_meter || '0' }],
      size_specs: sizeSpecs,
    });
    toast('Technical Pack generated! Opening Technical Pack Generator...');
    window.location.hash = '#techpacks';
  });

  renderIcons(container);
  refreshPreview();
  renderDesignList();
  renderVersions();
}
