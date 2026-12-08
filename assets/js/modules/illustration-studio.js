import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';
import { exportIllustrationPDF } from '../core/pdf-export.js';

const CANVAS_W = 700;
const CANVAS_H = 900;

const PAPER_STYLES = {
  ivory: { label: 'Ivory Atelier', bg: '#FAF7F2', grid: null },
  white: { label: 'Crisp White', bg: '#FFFFFF', grid: null },
  grid: { label: 'Atelier Grid', bg: '#FAF7F2', grid: 'line' },
  dots: { label: 'Dot Grid', bg: '#FAF7F2', grid: 'dots' },
  charcoal: { label: 'Charcoal Sketchbook', bg: '#23211E', grid: null },
};

const CROQUIS_OPTIONS = [
  { id: 'female-front', label: 'Female — Front Standing' },
  { id: 'female-back', label: 'Female — Back Standing' },
  { id: 'female-runway', label: 'Female — Runway S-Curve' },
  { id: 'male-front', label: 'Male — Front Standing' },
  { id: 'male-back', label: 'Male — Back Standing' },
  { id: 'none', label: 'Blank Canvas (No Croquis)' },
];

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildCroquisGroup(type, strokeColor = '#9C8B76') {
  const fabric = window.fabric;
  if (!fabric || type === 'none') return null;

  const lineOpt = { stroke: strokeColor, strokeWidth: 1.35, fill: 'transparent', strokeLineCap: 'round', strokeLineJoin: 'round' };
  const guideOpt = { stroke: strokeColor, strokeWidth: 0.7, strokeDashArray: [4, 5], opacity: 0.55, fill: 'transparent' };
  const cx = CANVAS_W / 2;
  const parts = [];

  // 9-head proportion horizontal balance lines + center plumb line
  parts.push(new fabric.Line([cx, 48, cx, 850], guideOpt));
  [125, 225, 315, 395, 585, 815].forEach((y) => {
    parts.push(new fabric.Line([cx - 120, y, cx + 120, y], { ...guideOpt, opacity: 0.3 }));
  });

  if (type === 'female-front' || type === 'female-back') {
    // Head & Neck
    parts.push(new fabric.Ellipse({ left: cx - 22, top: 55, rx: 22, ry: 30, ...lineOpt }));
    parts.push(new fabric.Path(`M ${cx - 10} 112 L ${cx - 12} 134 M ${cx + 10} 112 L ${cx + 12} 134`, lineOpt));
    // Torso (Shoulder 150, Bust 215, Waist 310, Hip 395)
    parts.push(new fabric.Path(
      `M ${cx - 12} 134 L ${cx - 64} 152 L ${cx - 50} 220 L ${cx - 34} 310 L ${cx - 62} 392 L ${cx - 56} 430 ` +
      `M ${cx + 12} 134 L ${cx + 64} 152 L ${cx + 50} 220 L ${cx + 34} 310 L ${cx + 62} 392 L ${cx + 56} 430`,
      lineOpt
    ));
    // Shoulder / Bust / Waist / Hip contour guides
    parts.push(new fabric.Path(`M ${cx - 62} 152 Q ${cx} 162 ${cx + 62} 152`, { ...lineOpt, opacity: 0.5 }));
    parts.push(new fabric.Path(`M ${cx - 34} 310 Q ${cx} 316 ${cx + 34} 310`, { ...lineOpt, opacity: 0.55 }));
    if (type === 'female-front') {
      parts.push(new fabric.Path(`M ${cx - 46} 214 Q ${cx - 24} 234 ${cx - 6} 216 M ${cx + 46} 214 Q ${cx + 24} 234 ${cx + 6} 216`, { ...lineOpt, opacity: 0.6 }));
      parts.push(new fabric.Path(`M ${cx - 60} 392 Q ${cx} 448 ${cx + 60} 392`, { ...lineOpt, opacity: 0.55 }));
    } else {
      parts.push(new fabric.Path(`M ${cx - 38} 170 Q ${cx - 18} 205 ${cx - 12} 240 M ${cx + 38} 170 Q ${cx + 18} 205 ${cx + 12} 240`, { ...lineOpt, opacity: 0.5 }));
      parts.push(new fabric.Path(`M ${cx - 58} 398 Q ${cx} 435 ${cx + 58} 398`, { ...lineOpt, opacity: 0.55 }));
    }
    // Arms
    parts.push(new fabric.Path(
      `M ${cx - 64} 152 L ${cx - 88} 275 L ${cx - 98} 388 L ${cx - 92} 430 L ${cx - 80} 422 L ${cx - 72} 280 ` +
      `M ${cx + 64} 152 L ${cx + 88} 275 L ${cx + 98} 388 L ${cx + 92} 430 L ${cx + 80} 422 L ${cx + 72} 280`,
      lineOpt
    ));
    // Legs & Feet
    parts.push(new fabric.Path(
      `M ${cx - 56} 430 L ${cx - 44} 585 L ${cx - 38} 790 L ${cx - 48} 845 L ${cx - 24} 845 L ${cx - 18} 790 L ${cx - 14} 585 L ${cx - 4} 435 ` +
      `M ${cx + 56} 430 L ${cx + 44} 585 L ${cx + 38} 790 L ${cx + 48} 845 L ${cx + 24} 845 L ${cx + 18} 790 L ${cx + 14} 585 L ${cx + 4} 435`,
      lineOpt
    ));
  } else if (type === 'female-runway') {
    // S-curve contrapposto pose
    parts.push(new fabric.Ellipse({ left: cx - 18, top: 55, rx: 21, ry: 29, angle: -4, ...lineOpt }));
    parts.push(new fabric.Path(`M ${cx - 8} 112 L ${cx - 12} 135 M ${cx + 12} 112 L ${cx + 10} 136`, lineOpt));
    parts.push(new fabric.Path(
      `M ${cx - 12} 135 L ${cx - 66} 145 L ${cx - 45} 222 L ${cx - 26} 308 L ${cx - 48} 388 L ${cx - 38} 430 ` +
      `M ${cx + 10} 136 L ${cx + 60} 162 L ${cx + 52} 228 L ${cx + 38} 312 L ${cx + 72} 395 L ${cx + 62} 435`,
      lineOpt
    ));
    parts.push(new fabric.Path(`M ${cx - 66} 145 Q ${cx} 162 ${cx + 60} 162`, { ...lineOpt, opacity: 0.5 }));
    parts.push(new fabric.Path(`M ${cx - 26} 308 Q ${cx + 6} 318 ${cx + 38} 312`, { ...lineOpt, opacity: 0.55 }));
    // Arms (one hand on hip)
    parts.push(new fabric.Path(
      `M ${cx - 66} 145 L ${cx - 102} 260 L ${cx - 56} 316 M ${cx + 60} 162 L ${cx + 88} 285 L ${cx + 95} 405`,
      lineOpt
    ));
    // Crossed runway legs
    parts.push(new fabric.Path(
      `M ${cx - 38} 430 L ${cx - 2} 590 L ${cx + 14} 810 L ${cx + 2} 852 L ${cx + 24} 852 L ${cx + 30} 805 L ${cx + 22} 590 L ${cx + 12} 435 ` +
      `M ${cx + 62} 435 L ${cx + 36} 592 L ${cx - 24} 785 L ${cx - 34} 835 L ${cx - 12} 835 L ${cx - 4} 782 L ${cx + 52} 595 L ${cx + 62} 435`,
      lineOpt
    ));
  } else if (type === 'male-front' || type === 'male-back') {
    parts.push(new fabric.Ellipse({ left: cx - 23, top: 52, rx: 23, ry: 31, ...lineOpt }));
    parts.push(new fabric.Path(`M ${cx - 13} 112 L ${cx - 16} 135 M ${cx + 13} 112 L ${cx + 16} 135`, lineOpt));
    parts.push(new fabric.Path(
      `M ${cx - 16} 135 L ${cx - 82} 152 L ${cx - 64} 238 L ${cx - 50} 322 L ${cx - 60} 405 ` +
      `M ${cx + 16} 135 L ${cx + 82} 152 L ${cx + 64} 238 L ${cx + 50} 322 L ${cx + 60} 405`,
      lineOpt
    ));
    parts.push(new fabric.Path(`M ${cx - 82} 152 Q ${cx} 160 ${cx + 82} 152`, { ...lineOpt, opacity: 0.5 }));
    parts.push(new fabric.Path(`M ${cx - 50} 322 Q ${cx} 326 ${cx + 50} 322`, { ...lineOpt, opacity: 0.55 }));
    if (type === 'male-front') {
      parts.push(new fabric.Path(`M ${cx - 56} 225 Q ${cx - 25} 238 ${cx - 4} 224 M ${cx + 56} 225 Q ${cx + 25} 238 ${cx + 4} 224`, { ...lineOpt, opacity: 0.45 }));
    }
    parts.push(new fabric.Path(
      `M ${cx - 82} 152 L ${cx - 108} 285 L ${cx - 114} 405 L ${cx - 98} 428 L ${cx - 88} 288 ` +
      `M ${cx + 82} 152 L ${cx + 108} 285 L ${cx + 114} 405 L ${cx + 98} 428 L ${cx + 88} 288`,
      lineOpt
    ));
    parts.push(new fabric.Path(
      `M ${cx - 60} 405 L ${cx - 54} 595 L ${cx - 48} 805 L ${cx - 58} 848 L ${cx - 24} 848 L ${cx - 20} 805 L ${cx - 14} 595 L ${cx - 6} 430 ` +
      `M ${cx + 60} 405 L ${cx + 54} 595 L ${cx + 48} 805 L ${cx + 58} 848 L ${cx + 24} 848 L ${cx + 20} 805 L ${cx + 14} 595 L ${cx + 6} 430`,
      lineOpt
    ));
  }

  return new fabric.Group(parts, {
    selectable: false,
    evented: false,
    excludeFromExport: false,
    data: { isCroquis: true },
  });
}

function createPaperPattern(bgKey) {
  const style = PAPER_STYLES[bgKey] || PAPER_STYLES.ivory;
  if (!style.grid) return style.bg;

  const tile = document.createElement('canvas');
  tile.width = 24;
  tile.height = 24;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, 24, 24);
  if (style.grid === 'line') {
    ctx.strokeStyle = 'rgba(156, 139, 118, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, 0); ctx.lineTo(0, 0); ctx.lineTo(0, 24);
    ctx.stroke();
  } else if (style.grid === 'dots') {
    ctx.fillStyle = 'rgba(156, 139, 118, 0.42)';
    ctx.beginPath();
    ctx.arc(12, 12, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  return new window.fabric.Pattern({ source: tile, repeat: 'repeat' });
}

export async function render(container) {
  let savedList = [];
  let collections = [];
  let palettes = [];
  let designerName = 'Deepanshi';

  try {
    const [illRes, colRes, palRes, profRes] = await Promise.all([
      api.get('api/illustrations.php'),
      api.get('api/collections.php'),
      api.get('api/palettes.php'),
      api.get('api/profile.php'),
    ]);
    savedList = illRes.illustrations || [];
    collections = colRes.collections || [];
    palettes = palRes.palettes || [];
    designerName = profRes.profile?.full_name || 'Deepanshi';
  } catch (err) {
    toast(err.message, 'error');
  }

  const state = {
    currentId: null,
    title: 'Untitled Illustration',
    category: 'Ethnic',
    collection_id: '',
    croquis_type: 'female-front',
    croquisVisible: true,
    croquisOpacity: 0.75,
    canvas_bg: 'ivory',
    notes: '',
    tool: 'pencil',
    color: '#1E1D1B',
    brushSize: 3,
    opacity: 1.0,
    zoom: 1,
    layers: [
      { id: 'layer-1', name: 'Base Sketch', visible: true, locked: false },
      { id: 'layer-2', name: 'Garment & Drape', visible: true, locked: false },
      { id: 'layer-3', name: 'Details & Annotations', visible: true, locked: false },
    ],
    activeLayerId: 'layer-1',
    undoStack: [],
    redoStack: [],
    isRestoring: false,
  };

  container.innerHTML = `
    <div class="fv-page-head">
      <div>
        <div class="fv-eyebrow">Interactive Croquis &amp; Vector Sketchpad</div>
        <h1 class="fv-page-title">Fashion Illustration Studio</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="is-new-btn"><i data-lucide="file-plus"></i><span>New Sheet</span></button>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="is-open-btn"><i data-lucide="folder-open"></i><span>Saved Projects (${savedList.length})</span></button>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="is-save-btn"><i data-lucide="save"></i><span>Save to Studio</span></button>
        <div class="dropdown">
          <button type="button" class="fv-btn-rose fv-btn-sm dropdown-toggle" data-bs-toggle="dropdown"><i data-lucide="download"></i><span>Export</span></button>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><button type="button" class="dropdown-item" id="is-exp-png">Export PNG Image</button></li>
            <li><button type="button" class="dropdown-item" id="is-exp-jpg">Export JPG Image</button></li>
            <li><button type="button" class="dropdown-item" id="is-exp-pdf">Export Printable PDF</button></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Top Project Strip -->
    <div class="fv-card p-3 mb-3">
      <div class="row g-2 align-items-end">
        <div class="col-md-3">
          <label class="form-label mb-1" for="is-title">Illustration Title</label>
          <input class="form-control form-control-sm" id="is-title" value="${esc(state.title)}">
        </div>
        <div class="col-md-2">
          <label class="form-label mb-1" for="is-category">Category</label>
          <select class="form-select form-select-sm" id="is-category">
            ${['Ethnic','Bridal','Western','Indo-Western','Casual','Formal','Streetwear'].map((c) => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>
        <div class="col-md-3">
          <label class="form-label mb-1" for="is-croquis">Croquis Figure Template</label>
          <select class="form-select form-select-sm" id="is-croquis">
            ${CROQUIS_OPTIONS.map((o) => `<option value="${o.id}">${esc(o.label)}</option>`).join('')}
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label mb-1" for="is-paper">Canvas Paper</label>
          <select class="form-select form-select-sm" id="is-paper">
            ${Object.entries(PAPER_STYLES).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label mb-1" for="is-collection">Collection</label>
          <select class="form-select form-select-sm" id="is-collection">
            <option value="">— Unassigned —</option>
            ${collections.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    <!-- Main Studio Layout -->
    <div class="fv-studio-layout">
      <!-- Left Tool Rail -->
      <div class="fv-tool-rail" role="toolbar" aria-label="Drawing Tools">
        <button type="button" class="fv-tool-btn active" data-tool="pencil" title="Pencil"><i data-lucide="pencil"></i><span>Pencil</span></button>
        <button type="button" class="fv-tool-btn" data-tool="brush" title="Soft Brush"><i data-lucide="paintbrush"></i><span>Brush</span></button>
        <button type="button" class="fv-tool-btn" data-tool="marker" title="Marker"><i data-lucide="highlighter"></i><span>Marker</span></button>
        <button type="button" class="fv-tool-btn" data-tool="eraser" title="Stroke Eraser"><i data-lucide="eraser"></i><span>Eraser</span></button>
        <button type="button" class="fv-tool-btn" data-tool="select" title="Select / Move"><i data-lucide="mouse-pointer"></i><span>Select</span></button>
        <button type="button" class="fv-tool-btn" data-tool="pan" title="Pan Canvas"><i data-lucide="hand"></i><span>Pan</span></button>
        <button type="button" class="fv-tool-btn" id="is-add-text-btn" title="Add Annotation"><i data-lucide="type"></i><span>Text</span></button>
        <label class="fv-tool-btn mb-0" title="Import Reference Image" style="cursor:pointer;">
          <i data-lucide="image-plus"></i><span>Image</span>
          <input type="file" id="is-import-img" accept="image/*" class="visually-hidden">
        </label>
        <hr class="my-1 w-100">
        <button type="button" class="fv-tool-btn" id="is-undo-btn" title="Undo"><i data-lucide="undo-2"></i><span>Undo</span></button>
        <button type="button" class="fv-tool-btn" id="is-redo-btn" title="Redo"><i data-lucide="redo-2"></i><span>Redo</span></button>
        <button type="button" class="fv-tool-btn" id="is-clear-btn" title="Clear Drawings"><i data-lucide="trash-2"></i><span>Clear</span></button>
      </div>

      <!-- Center Canvas Stage -->
      <div class="fv-canvas-stage" id="is-stage">
        <div class="d-flex align-items-center justify-content-between w-100 mb-2 px-1" style="max-width:${CANVAS_W}px;">
          <div class="small fw-semibold" id="is-status-line">Tool: Pencil · Layer: Base Sketch</div>
          <div class="btn-group btn-group-sm">
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="is-zoom-out" aria-label="Zoom out">-</button>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="is-zoom-reset">100%</button>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="is-zoom-in" aria-label="Zoom in">+</button>
          </div>
        </div>
        <div class="fv-canvas-frame">
          <canvas id="fv-illustration-canvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
        </div>
      </div>

      <!-- Right Properties & Layers Panel -->
      <div class="vstack gap-3">
        <!-- Brush & Colour -->
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Brush &amp; Ink</strong></div>
          <div class="fv-card-body p-3 vstack gap-3">
            <div class="d-flex align-items-center justify-content-between">
              <label for="is-color-picker" class="form-label mb-0">Colour</label>
              <input type="color" id="is-color-picker" value="${state.color}" class="form-control form-control-color" style="width:46px; height:32px;">
            </div>
            <div class="d-flex flex-wrap gap-1" id="is-swatches">
              ${['#1E1D1B','#FAF7F2','#9E686D','#B69158','#7A232B','#2C3E38','#3E5168','#D4AF72','#6D4C41'].map((hex) =>
                `<button type="button" class="fv-swatch" data-swatch="${hex}" style="background:${hex};" aria-label="Colour ${hex}"></button>`
              ).join('')}
            </div>
            ${palettes.length ? `
              <div>
                <div class="fv-muted mb-1" style="font-size:0.72rem;">Saved Studio Palettes</div>
                <div class="d-flex flex-wrap gap-1">
                  ${palettes.slice(0, 2).flatMap((p) => p.colors.map((hex) =>
                    `<button type="button" class="fv-swatch" data-swatch="${esc(hex)}" style="background:${esc(hex)}; width:20px; height:20px;" title="${esc(p.name)}"></button>`
                  )).join('')}
                </div>
              </div>
            ` : ''}
            <div>
              <div class="d-flex justify-content-between small"><label for="is-size-range">Brush Size</label><span id="is-size-val">${state.brushSize} px</span></div>
              <input type="range" class="form-range" id="is-size-range" min="1" max="50" value="${state.brushSize}">
            </div>
            <div>
              <div class="d-flex justify-content-between small"><label for="is-opacity-range">Opacity</label><span id="is-opacity-val">100%</span></div>
              <input type="range" class="form-range" id="is-opacity-range" min="10" max="100" value="100">
            </div>
          </div>
        </div>

        <!-- Layers & Croquis -->
        <div class="fv-card">
          <div class="fv-card-header py-2">
            <strong class="small text-uppercase">Layers</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" id="is-add-layer-btn">+ Layer</button>
          </div>
          <div class="fv-card-body p-2 vstack gap-2">
            <!-- Croquis Template Control -->
            <div class="p-2 border rounded-1" style="background:var(--fv-surface-alt);">
              <div class="d-flex align-items-center justify-content-between small">
                <span class="fw-semibold">Croquis Template</span>
                <button type="button" class="btn btn-sm text-light py-0 px-1" id="is-toggle-croquis" title="Show/Hide Croquis">
                  <i data-lucide="eye"></i>
                </button>
              </div>
              <input type="range" class="form-range mt-1" id="is-croquis-opacity" min="10" max="100" value="75" aria-label="Croquis Opacity">
            </div>
            <div id="is-layers-list" class="vstack gap-1"></div>
          </div>
        </div>

        <!-- Notes -->
        <div class="fv-card">
          <div class="fv-card-header py-2"><strong class="small text-uppercase">Illustration Notes</strong></div>
          <div class="fv-card-body p-2">
            <textarea class="form-control form-control-sm" id="is-notes" rows="3" placeholder="Fabric drape, embroidery placement, silhouette notes..."></textarea>
          </div>
        </div>
      </div>
    </div>
  `;

  if (!window.fabric) {
    toast('Fabric.js failed to load. Check assets/vendor/fabric/fabric.min.js.', 'error');
    return;
  }

  const canvas = new window.fabric.Canvas('fv-illustration-canvas', {
    isDrawingMode: true,
    preserveObjectStacking: true,
    selection: true,
  });

  let croquisObj = null;
  let isErasing = false;
  let isPanning = false;
  let panLast = { x: 0, y: 0 };

  function getActiveLayer() {
    return state.layers.find((l) => l.id === state.activeLayerId) || state.layers[0];
  }

  function applyBackground() {
    canvas.setBackgroundColor(createPaperPattern(state.canvas_bg), () => canvas.renderAll());
  }

  function rebuildCroquis() {
    if (croquisObj) {
      canvas.remove(croquisObj);
      croquisObj = null;
    }
    const strokeCol = state.canvas_bg === 'charcoal' ? '#B9A995' : '#94836E';
    croquisObj = buildCroquisGroup(state.croquis_type, strokeCol);
    if (croquisObj) {
      croquisObj.set({ visible: state.croquisVisible, opacity: state.croquisOpacity });
      canvas.add(croquisObj);
      canvas.sendToBack(croquisObj);
    }
    canvas.renderAll();
  }

  function syncBrush() {
    const tool = state.tool;
    const status = document.getElementById('is-status-line');
    const activeLayer = getActiveLayer();
    if (status) status.textContent = `Tool: ${tool.toUpperCase()} · Layer: ${activeLayer?.name || ''}`;

    if (tool === 'select' || tool === 'pan' || tool === 'eraser') {
      canvas.isDrawingMode = false;
      canvas.selection = tool === 'select';
      canvas.defaultCursor = tool === 'pan' ? 'grab' : (tool === 'eraser' ? 'crosshair' : 'default');
    } else {
      canvas.isDrawingMode = true;
      const brush = new window.fabric.PencilBrush(canvas);
      const alpha = tool === 'brush' ? Math.min(state.opacity, 0.55) : (tool === 'marker' ? Math.min(state.opacity, 0.8) : state.opacity);
      const width = tool === 'marker' ? Math.max(8, state.brushSize * 2) : state.brushSize;
      brush.color = hexToRgba(state.color, alpha);
      brush.width = width;
      brush.strokeLineCap = tool === 'marker' ? 'square' : 'round';
      canvas.freeDrawingBrush = brush;
    }
  }

  function syncLayerOrderAndVisibility() {
    if (croquisObj) {
      croquisObj.set({ visible: state.croquisVisible, opacity: state.croquisOpacity });
      canvas.sendToBack(croquisObj);
    }
    const orderMap = new Map();
    state.layers.forEach((l, idx) => orderMap.set(l.id, idx));

    const userObjs = canvas.getObjects().filter((o) => !o.data?.isCroquis);
    userObjs.sort((a, b) => (orderMap.get(a.data?.layerId) ?? 0) - (orderMap.get(b.data?.layerId) ?? 0));

    let baseIndex = croquisObj ? 1 : 0;
    userObjs.forEach((obj) => {
      const layer = state.layers.find((l) => l.id === obj.data?.layerId) || state.layers[0];
      obj.set({
        visible: layer ? layer.visible : true,
        selectable: layer ? !layer.locked && state.tool === 'select' : true,
        evented: layer ? !layer.locked : true,
      });
      canvas.moveTo(obj, baseIndex++);
    });
    canvas.renderAll();
  }

  function renderLayersPanel() {
    const list = document.getElementById('is-layers-list');
    if (!list) return;
    list.innerHTML = [...state.layers].reverse().map((l) => {
      const isActive = l.id === state.activeLayerId;
      return `
        <div class="p-2 border rounded-1 d-flex align-items-center justify-content-between gap-1" data-layer-row="${l.id}" style="cursor:pointer; ${isActive ? 'border-color:var(--fv-gold) !important; background:rgba(212,175,114,0.14);' : ''}">
          <button type="button" class="btn btn-sm text-light p-0 text-start text-truncate flex-grow-1 fw-semibold" data-layer-select="${l.id}">${esc(l.name)}</button>
          <div class="d-flex align-items-center gap-1">
            <button type="button" class="btn btn-sm text-light p-1" data-layer-vis="${l.id}" title="Toggle visibility">${l.visible ? 'Vis' : 'Off'}</button>
            <button type="button" class="btn btn-sm text-light p-1" data-layer-lock="${l.id}" title="Toggle lock">${l.locked ? 'Lock' : 'Open'}</button>
            ${state.layers.length > 1 ? `<button type="button" class="btn btn-sm p-1 text-danger" data-layer-del="${l.id}" title="Delete layer">×</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-layer-select]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeLayerId = b.dataset.layerSelect;
        renderLayersPanel();
        syncBrush();
      });
    });
    list.querySelectorAll('[data-layer-vis]').forEach((b) => {
      b.addEventListener('click', () => {
        const l = state.layers.find((x) => x.id === b.dataset.layerVis);
        if (l) l.visible = !l.visible;
        renderLayersPanel();
        syncLayerOrderAndVisibility();
      });
    });
    list.querySelectorAll('[data-layer-lock]').forEach((b) => {
      b.addEventListener('click', () => {
        const l = state.layers.find((x) => x.id === b.dataset.layerLock);
        if (l) l.locked = !l.locked;
        renderLayersPanel();
        syncLayerOrderAndVisibility();
      });
    });
    list.querySelectorAll('[data-layer-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.layerDel;
        canvas.getObjects().filter((o) => o.data?.layerId === id).forEach((o) => canvas.remove(o));
        state.layers = state.layers.filter((l) => l.id !== id);
        if (state.activeLayerId === id) state.activeLayerId = state.layers[0].id;
        pushHistory();
        renderLayersPanel();
        syncLayerOrderAndVisibility();
      });
    });
  }

  function exportUserState() {
    const userObjs = canvas.getObjects().filter((o) => !o.data?.isCroquis).map((o) => o.toObject(['data']));
    return JSON.stringify({ layers: state.layers, objects: userObjs });
  }

  function pushHistory() {
    if (state.isRestoring) return;
    state.undoStack.push(exportUserState());
    if (state.undoStack.length > 35) state.undoStack.shift();
    state.redoStack = [];
  }

  function restoreUserState(jsonStr) {
    state.isRestoring = true;
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed.layers) && parsed.layers.length) {
      state.layers = parsed.layers;
      if (!state.layers.some((l) => l.id === state.activeLayerId)) state.activeLayerId = state.layers[0].id;
    }
    canvas.getObjects().filter((o) => !o.data?.isCroquis).forEach((o) => canvas.remove(o));
    window.fabric.util.enlivenObjects(parsed.objects || [], (objs) => {
      objs.forEach((o) => canvas.add(o));
      renderLayersPanel();
      syncLayerOrderAndVisibility();
      state.isRestoring = false;
    });
  }

  // Assign newly drawn paths to active layer + push history
  canvas.on('path:created', (opt) => {
    const active = getActiveLayer();
    if (active?.locked) {
      canvas.remove(opt.path);
      toast('Active layer is locked. Unlock it or choose another layer.', 'error');
      return;
    }
    opt.path.set({ data: { layerId: state.activeLayerId } });
    syncLayerOrderAndVisibility();
    pushHistory();
  });

  canvas.on('object:modified', () => pushHistory());

  // Stroke Eraser & Pan Handlers
  canvas.on('mouse:down', (opt) => {
    if (state.tool === 'eraser') {
      isErasing = true;
      eraseAtTarget(opt.target);
    } else if (state.tool === 'pan') {
      isPanning = true;
      panLast = { x: opt.e.clientX, y: opt.e.clientY };
    }
  });

  canvas.on('mouse:move', (opt) => {
    if (isErasing && state.tool === 'eraser') {
      const target = canvas.findTarget(opt.e, false);
      eraseAtTarget(target);
    } else if (isPanning && state.tool === 'pan') {
      const stage = document.getElementById('is-stage');
      if (stage) {
        stage.scrollLeft -= opt.e.clientX - panLast.x;
        stage.scrollTop -= opt.e.clientY - panLast.y;
      }
      panLast = { x: opt.e.clientX, y: opt.e.clientY };
    }
  });

  canvas.on('mouse:up', () => {
    if (isErasing) pushHistory();
    isErasing = false;
    isPanning = false;
  });

  function eraseAtTarget(target) {
    if (!target || target.data?.isCroquis) return;
    const layer = state.layers.find((l) => l.id === target.data?.layerId);
    if (layer?.locked) return;
    canvas.remove(target);
    canvas.renderAll();
  }

  // Tool Rail Buttons
  container.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-tool]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.tool = btn.dataset.tool;
      syncBrush();
      syncLayerOrderAndVisibility();
    });
  });

  document.getElementById('is-color-picker')?.addEventListener('input', (e) => {
    state.color = e.target.value;
    syncBrush();
  });

  container.querySelectorAll('[data-swatch]').forEach((sw) => {
    sw.addEventListener('click', () => {
      state.color = sw.dataset.swatch;
      const picker = document.getElementById('is-color-picker');
      if (picker) picker.value = state.color;
      syncBrush();
    });
  });

  document.getElementById('is-size-range')?.addEventListener('input', (e) => {
    state.brushSize = Number(e.target.value);
    document.getElementById('is-size-val').textContent = state.brushSize + ' px';
    syncBrush();
  });

  document.getElementById('is-opacity-range')?.addEventListener('input', (e) => {
    state.opacity = Number(e.target.value) / 100;
    document.getElementById('is-opacity-val').textContent = e.target.value + '%';
    syncBrush();
  });

  document.getElementById('is-croquis')?.addEventListener('change', (e) => {
    state.croquis_type = e.target.value;
    rebuildCroquis();
  });

  document.getElementById('is-paper')?.addEventListener('change', (e) => {
    state.canvas_bg = e.target.value;
    applyBackground();
    rebuildCroquis();
  });

  document.getElementById('is-toggle-croquis')?.addEventListener('click', () => {
    state.croquisVisible = !state.croquisVisible;
    syncLayerOrderAndVisibility();
  });

  document.getElementById('is-croquis-opacity')?.addEventListener('input', (e) => {
    state.croquisOpacity = Number(e.target.value) / 100;
    syncLayerOrderAndVisibility();
  });

  document.getElementById('is-add-layer-btn')?.addEventListener('click', () => {
    const idx = state.layers.length + 1;
    const id = 'layer-' + Date.now();
    state.layers.push({ id, name: 'Layer ' + idx, visible: true, locked: false });
    state.activeLayerId = id;
    renderLayersPanel();
    syncBrush();
  });

  document.getElementById('is-add-text-btn')?.addEventListener('click', () => {
    const itext = new window.fabric.IText('Design note...', {
      left: 120,
      top: 160,
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: 18,
      fill: state.color,
      data: { layerId: state.activeLayerId },
    });
    canvas.add(itext);
    canvas.setActiveObject(itext);
    state.tool = 'select';
    container.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === 'select'));
    syncBrush();
    syncLayerOrderAndVisibility();
    pushHistory();
  });

  document.getElementById('is-import-img')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      window.fabric.Image.fromURL(reader.result, (img) => {
        const scale = Math.min(360 / img.width, 460 / img.height, 1);
        img.set({ left: 160, top: 140, scaleX: scale, scaleY: scale, data: { layerId: state.activeLayerId } });
        canvas.add(img);
        canvas.setActiveObject(img);
        syncLayerOrderAndVisibility();
        pushHistory();
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('is-undo-btn')?.addEventListener('click', () => {
    if (state.undoStack.length <= 1) return toast('Nothing more to undo.');
    const cur = state.undoStack.pop();
    state.redoStack.push(cur);
    restoreUserState(state.undoStack[state.undoStack.length - 1]);
  });

  document.getElementById('is-redo-btn')?.addEventListener('click', () => {
    if (!state.redoStack.length) return toast('Nothing to redo.');
    const next = state.redoStack.pop();
    state.undoStack.push(next);
    restoreUserState(next);
  });

  document.getElementById('is-clear-btn')?.addEventListener('click', async () => {
    if (!(await confirmDelete('Clear all drawn strokes and imported items from this sheet? (Croquis template remains)'))) return;
    canvas.getObjects().filter((o) => !o.data?.isCroquis).forEach((o) => canvas.remove(o));
    canvas.renderAll();
    pushHistory();
  });

  // Zoom controls
  function applyZoom(z) {
    state.zoom = Math.max(0.5, Math.min(2.2, z));
    canvas.setZoom(state.zoom);
    canvas.setDimensions({ width: CANVAS_W * state.zoom, height: CANVAS_H * state.zoom });
    document.getElementById('is-zoom-reset').textContent = Math.round(state.zoom * 100) + '%';
  }
  document.getElementById('is-zoom-in')?.addEventListener('click', () => applyZoom(state.zoom + 0.15));
  document.getElementById('is-zoom-out')?.addEventListener('click', () => applyZoom(state.zoom - 0.15));
  document.getElementById('is-zoom-reset')?.addEventListener('click', () => applyZoom(1));

  // New Sheet
  document.getElementById('is-new-btn')?.addEventListener('click', () => {
    state.currentId = null;
    state.title = 'Untitled Illustration';
    document.getElementById('is-title').value = state.title;
    document.getElementById('is-notes').value = '';
    canvas.getObjects().filter((o) => !o.data?.isCroquis).forEach((o) => canvas.remove(o));
    canvas.renderAll();
    state.undoStack = [exportUserState()];
    state.redoStack = [];
    toast('Started a fresh illustration sheet.');
  });

  // Save to MySQL
  document.getElementById('is-save-btn')?.addEventListener('click', async () => {
    const title = document.getElementById('is-title').value.trim() || 'Untitled Illustration';
    state.title = title;
    state.category = document.getElementById('is-category').value;
    state.collection_id = document.getElementById('is-collection').value;
    state.notes = document.getElementById('is-notes').value;

    const prevZoom = state.zoom;
    applyZoom(1);
    const thumbData = canvas.toDataURL({ format: 'png', multiplier: 0.45 });
    applyZoom(prevZoom);

    const payload = {
      id: state.currentId,
      title: state.title,
      category: state.category,
      collection_id: state.collection_id || null,
      croquis_type: state.croquis_type,
      canvas_bg: state.canvas_bg,
      canvas_json: exportUserState(),
      thumbnail_data_url: thumbData,
      notes: state.notes,
    };

    try {
      if (state.currentId) {
        await api.put('api/illustrations.php', payload);
        toast('Illustration updated in database.');
      } else {
        const res = await api.post('api/illustrations.php', payload);
        state.currentId = res.id;
        toast('Illustration saved to The Fashion Desk.');
      }
      const listRes = await api.get('api/illustrations.php');
      savedList = listRes.illustrations || [];
      document.getElementById('is-open-btn').innerHTML = `<i data-lucide="folder-open"></i><span>Saved Projects (${savedList.length})</span>`;
      renderIcons(document.getElementById('is-open-btn'));
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Reopen Saved Project Modal
  document.getElementById('is-open-btn')?.addEventListener('click', async () => {
    try {
      const listRes = await api.get('api/illustrations.php');
      savedList = listRes.illustrations || [];
    } catch { /* use cached */ }

    openModal({
      title: 'Open Saved Illustration',
      wide: true,
      html: savedList.length === 0
        ? '<p class="fv-muted">No saved illustrations yet. Draw on the studio canvas and click Save to Studio.</p>'
        : `<div class="row g-3">
            ${savedList.map((it) => `
              <div class="col-md-4">
                <div class="fv-card h-100 d-flex flex-column">
                  <div class="p-2 text-center border-bottom" style="background:var(--fv-surface-alt); height:160px;">
                    ${it.thumbnail_path ? `<img src="${esc(it.thumbnail_path)}" alt="${esc(it.title)}" style="max-height:144px; max-width:100%; object-fit:contain;">` : '<span class="fv-muted small">No preview</span>'}
                  </div>
                  <div class="p-2 flex-grow-1">
                    <div class="fw-semibold small text-truncate">${esc(it.title)}</div>
                    <div class="fv-muted" style="font-size:0.74rem;">${esc(it.category)} · ${esc(it.croquis_type)}</div>
                  </div>
                  <div class="p-2 border-top d-flex gap-2">
                    <button type="button" class="fv-btn-primary fv-btn-sm flex-grow-1" data-load-ill="${it.id}">Open</button>
                    <button type="button" class="btn btn-sm btn-outline-danger" data-del-ill="${it.id}">Delete</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>`,
      onMount: (body) => {
        body.querySelectorAll('[data-load-ill]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            try {
              const res = await api.get('api/illustrations.php?id=' + btn.dataset.loadIll);
              const ill = res.illustration;
              state.currentId = ill.id;
              state.title = ill.title;
              state.category = ill.category;
              state.croquis_type = ill.croquis_type || 'female-front';
              state.canvas_bg = ill.canvas_bg || 'ivory';
              state.collection_id = ill.collection_id || '';
              state.notes = ill.notes || '';
              document.getElementById('is-title').value = state.title;
              document.getElementById('is-category').value = state.category;
              document.getElementById('is-croquis').value = state.croquis_type;
              document.getElementById('is-paper').value = state.canvas_bg;
              document.getElementById('is-collection').value = state.collection_id;
              document.getElementById('is-notes').value = state.notes;
              applyBackground();
              rebuildCroquis();
              if (ill.canvas_json) {
                restoreUserState(ill.canvas_json);
                state.undoStack = [ill.canvas_json];
              }
              closeModal();
              toast('Opened "' + ill.title + '".');
            } catch (err) {
              toast(err.message, 'error');
            }
          });
        });

        body.querySelectorAll('[data-del-ill]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!(await confirmDelete('Delete this saved illustration permanently?'))) return;
            await api.del('api/illustrations.php?id=' + btn.dataset.delIll);
            btn.closest('.col-md-4')?.remove();
            toast('Illustration deleted.');
          });
        });
      },
    });
  });

  // Exports (PNG / JPG / PDF)
  function exportDataUrl(format) {
    const prevZoom = state.zoom;
    applyZoom(1);
    const dataUrl = canvas.toDataURL({ format, quality: 0.95, multiplier: 1.5 });
    applyZoom(prevZoom);
    return dataUrl;
  }

  document.getElementById('is-exp-png')?.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = exportDataUrl('png');
    a.download = (document.getElementById('is-title').value.trim() || 'illustration') + '.png';
    a.click();
  });

  document.getElementById('is-exp-jpg')?.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = exportDataUrl('jpeg');
    a.download = (document.getElementById('is-title').value.trim() || 'illustration') + '.jpg';
    a.click();
  });

  document.getElementById('is-exp-pdf')?.addEventListener('click', () => {
    try {
      exportIllustrationPDF({
        title: document.getElementById('is-title').value.trim() || 'Fashion Illustration',
        category: document.getElementById('is-category').value,
        notes: document.getElementById('is-notes').value,
        dataUrl: exportDataUrl('png'),
        designerName,
      });
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Initial Setup
  applyBackground();
  rebuildCroquis();
  renderLayersPanel();
  syncBrush();
  pushHistory();

  return () => {
    canvas.dispose();
  };
}
