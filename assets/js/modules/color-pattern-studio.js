import { api, confirmDelete, esc, renderIcons, toast } from '../core/api.js';
import { renderGarmentFlatSVG } from './garment-studio.js';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function generateHarmony(baseHex, type) {
  const { r, g, b } = hexToRgb(baseHex);
  const { h, s, l } = rgbToHsl(r, g, b);
  if (type === 'Complementary') return [baseHex, hslToHex(h, s, Math.min(92, l + 24)), hslToHex(h + 180, s, l), hslToHex(h + 180, s, Math.max(20, l - 18)), '#FAF7F2'];
  if (type === 'Analogous') return [hslToHex(h - 30, s, l), baseHex, hslToHex(h + 30, s, l), hslToHex(h + 15, Math.max(20, s - 20), 86), '#1E1D1B'];
  if (type === 'Triadic') return [baseHex, hslToHex(h + 120, s, l), hslToHex(h + 240, s, l), '#E8DCC8', '#1E1D1B'];
  // Monochrome
  return [hslToHex(h, s, Math.min(93, l + 32)), hslToHex(h, s, Math.min(82, l + 16)), baseHex, hslToHex(h, s, Math.max(22, l - 18)), hslToHex(h, s, Math.max(12, l - 32))];
}

const BUILTIN_PATTERNS = [
  { key: 'paisley', name: 'Paisley Buti (Traditional Indian)', category: 'Traditional Indian' },
  { key: 'lotus', name: 'Lotus Mandala Repeat (Traditional Indian)', category: 'Traditional Indian' },
  { key: 'windowpane', name: 'Editorial Windowpane Check (Geometric)', category: 'Geometric' },
  { key: 'floral', name: 'Botanical Rose Vine (Floral)', category: 'Floral' },
  { key: 'stripes', name: 'Atelier Pinstripes (Geometric)', category: 'Geometric' },
];

export async function render(container) {
  let palettes = [];
  let customPatterns = [];
  let baseHex = '#9E686D';
  let harmonyType = 'Analogous';
  let activeColors = generateHarmony(baseHex, harmonyType);
  let testPattern = 'paisley';
  let patternScale = 1.0;

  async function load() {
    const res = await api.get('api/palettes.php');
    palettes = res.palettes || [];
    customPatterns = res.patterns || [];
    draw();
  }

  function draw() {
    const rgb = hexToRgb(baseHex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const colourwayPreview = renderGarmentFlatSVG({
      category: 'Kurti',
      primary_color: activeColors[0],
      secondary_color: activeColors[1],
      accent_color: '#1E1D1B',
      pattern_key: testPattern,
      config: { neckline: 'sweetheart', sleeve: 'three-quarter', collar: 'mandarin', silhouette: 'a-line' },
    }, 'front');

    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">HEX/RGB Picker, Harmonies &amp; Motifs</div>
          <h1 class="fv-page-title">Colour &amp; Pattern Studio</h1>
        </div>
      </div>

      <div class="row g-4">
        <!-- Left: Colour Picker & Combination Generator -->
        <div class="col-lg-6 vstack gap-4">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Colour Combination Generator</h2></div>
            <div class="fv-card-body vstack gap-3">
              <div class="row g-3 align-items-end">
                <div class="col-4">
                  <label class="form-label" for="cp-picker">Base Colour</label>
                  <input type="color" id="cp-picker" class="form-control form-control-color w-100" value="${esc(baseHex)}">
                </div>
                <div class="col-4">
                  <label class="form-label" for="cp-hex">HEX Code</label>
                  <input type="text" id="cp-hex" class="form-control" value="${esc(baseHex)}" maxlength="7">
                </div>
                <div class="col-4">
                  <label class="form-label" for="cp-harmony">Harmony Rule</label>
                  <select id="cp-harmony" class="form-select">
                    ${['Analogous', 'Complementary', 'Triadic', 'Monochrome'].map((h) => `<option value="${h}" ${h === harmonyType ? 'selected' : ''}>${h}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="small fv-muted">RGB(${rgb.r}, ${rgb.g}, ${rgb.b}) · HSL(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)</div>

              <div class="d-flex border rounded-1 overflow-hidden" style="height:64px;">
                ${activeColors.map((c) => `
                  <div class="flex-grow-1 d-flex align-items-end justify-content-center p-1" style="background:${esc(c)};">
                    <span class="badge bg-dark bg-opacity-75" style="font-size:0.68rem;">${esc(c)}</span>
                  </div>
                `).join('')}
              </div>

              <form id="cp-save-pal-form" class="row g-2 align-items-end border-top pt-3">
                <div class="col-md-5"><label class="form-label mb-1" for="cp-pal-name">Palette Name</label><input class="form-control form-control-sm" id="cp-pal-name" required placeholder="e.g., Monsoon Rose"></div>
                <div class="col-md-4"><label class="form-label mb-1" for="cp-pal-season">Season</label><input class="form-control form-control-sm" id="cp-pal-season" value="Festive 2026"></div>
                <div class="col-md-3"><button type="submit" class="fv-btn-primary fv-btn-sm w-100">Save Palette</button></div>
              </form>
            </div>
          </section>

          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Saved Palettes (${palettes.length})</h2></div>
            <div class="fv-card-body vstack gap-2">
              ${palettes.map((p) => `
                <div class="p-2 border rounded-1 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <div class="small fw-semibold">${esc(p.name)} ${Number(p.is_sample) ? '<span class="fv-badge fv-badge-sample">Sample</span>' : ''}</div>
                    <div class="fv-muted" style="font-size:0.74rem;">${esc(p.season)} · ${esc(p.harmony_type)}</div>
                    <div class="d-flex gap-1 mt-1">
                      ${p.colors.map((c) => `<span class="fv-swatch" style="width:20px;height:20px;background:${esc(c)};" title="${esc(c)}"></span>`).join('')}
                    </div>
                  </div>
                  <div class="d-flex gap-1">
                    <button type="button" class="fv-btn-secondary fv-btn-sm" data-use-pal='${esc(JSON.stringify(p.colors))}'>Test</button>
                    <button type="button" class="btn btn-sm btn-outline-danger" data-del-pal="${p.id}">×</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        </div>

        <!-- Right: Pattern Library, Upload & Garment Colourway Tester -->
        <div class="col-lg-6 vstack gap-4">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Colourway &amp; Pattern Previewer</h2></div>
            <div class="fv-card-body">
              <div class="row g-3 align-items-center">
                <div class="col-md-6 text-center border p-2 rounded-1" style="background:#FAF7F2;">
                  ${colourwayPreview}
                </div>
                <div class="col-md-6 vstack gap-2">
                  <label class="form-label mb-0" for="cp-pat-select">Active Pattern Motif</label>
                  <select class="form-select form-select-sm" id="cp-pat-select">
                    <option value="none">Solid Colour</option>
                    ${BUILTIN_PATTERNS.map((bp) => `<option value="${bp.key}" ${bp.key === testPattern ? 'selected' : ''}>${bp.name}</option>`).join('')}
                  </select>
                  <div>
                    <div class="d-flex justify-content-between small"><label for="cp-scale">Preview Tile Scale</label><span>${patternScale.toFixed(1)}×</span></div>
                    <input type="range" class="form-range" id="cp-scale" min="0.5" max="2.5" step="0.1" value="${patternScale}">
                  </div>
                  <div class="p-2 border rounded-1" style="background:var(--fv-surface-alt);">
                    <div class="small fw-semibold mb-1">Upload Custom Motif / Print</div>
                    <form id="cp-upload-pat-form" class="vstack gap-2">
                      <input class="form-control form-control-sm" id="cp-pat-name" required placeholder="Motif name">
                      <select class="form-select form-select-sm" id="cp-pat-cat">
                        <option value="Traditional Indian">Traditional Indian</option>
                        <option value="Floral">Floral</option>
                        <option value="Geometric">Geometric</option>
                        <option value="Custom">Custom</option>
                      </select>
                      <input type="file" class="form-control form-control-sm" id="cp-pat-file" accept="image/*" required>
                      <button type="submit" class="fv-btn-secondary fv-btn-sm">Upload &amp; Save Pattern</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Uploaded &amp; Saved Patterns</h2></div>
            <div class="fv-card-body">
              <div class="row g-2">
                ${customPatterns.map((pt) => `
                  <div class="col-sm-6">
                    <div class="border rounded-1 p-2 d-flex align-items-center justify-content-between gap-2">
                      <div class="d-flex align-items-center gap-2 min-w-0">
                        ${pt.image_path ? `<img src="${esc(pt.image_path)}" alt="${esc(pt.name)}" style="width:44px;height:44px;object-fit:cover;transform:scale(${Math.min(1.3, patternScale)});">` : `<div class="fv-badge fv-badge-gold">${esc(pt.category)}</div>`}
                        <div class="min-w-0">
                          <div class="small fw-semibold text-truncate">${esc(pt.name)}</div>
                          <div class="fv-muted" style="font-size:0.72rem;">${esc(pt.category)}</div>
                        </div>
                      </div>
                      <button type="button" class="btn btn-sm btn-outline-danger" data-del-pat="${pt.id}">×</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
    renderIcons(container);

    const updateBase = (hex) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
        baseHex = hex.toUpperCase();
        activeColors = generateHarmony(baseHex, harmonyType);
        draw();
      }
    };
    document.getElementById('cp-picker')?.addEventListener('change', (e) => updateBase(e.target.value));
    document.getElementById('cp-hex')?.addEventListener('change', (e) => updateBase(e.target.value));
    document.getElementById('cp-harmony')?.addEventListener('change', (e) => {
      harmonyType = e.target.value;
      activeColors = generateHarmony(baseHex, harmonyType);
      draw();
    });
    document.getElementById('cp-pat-select')?.addEventListener('change', (e) => { testPattern = e.target.value; draw(); });
    document.getElementById('cp-scale')?.addEventListener('change', (e) => { patternScale = Number(e.target.value); draw(); });

    document.getElementById('cp-save-pal-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await api.post('api/palettes.php', {
        name: document.getElementById('cp-pal-name').value,
        season: document.getElementById('cp-pal-season').value,
        harmony_type: harmonyType,
        colors: activeColors,
      });
      toast('Palette saved.');
      load();
    });

    document.getElementById('cp-upload-pat-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('cp-pat-file').files?.[0];
      if (!file) return;
      try {
        const up = await api.upload(file, 'patterns');
        await api.post('api/palettes.php', {
          entity: 'pattern',
          name: document.getElementById('cp-pat-name').value,
          category: document.getElementById('cp-pat-cat').value,
          image_path: up.path,
          default_scale: patternScale,
        });
        toast('Custom pattern uploaded.');
        load();
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-use-pal]').forEach((b) => {
      b.addEventListener('click', () => {
        activeColors = JSON.parse(b.dataset.usePal);
        if (activeColors[0]) baseHex = activeColors[0];
        draw();
      });
    });

    container.querySelectorAll('[data-del-pal]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!(await confirmDelete('Delete this colour palette?'))) return;
        await api.del('api/palettes.php?id=' + b.dataset.delPal);
        load();
      });
    });

    container.querySelectorAll('[data-del-pat]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!(await confirmDelete('Delete this pattern?'))) return;
        await api.del('api/palettes.php?entity=pattern&id=' + b.dataset.delPat);
        load();
      });
    });
  }

  await load();
}
