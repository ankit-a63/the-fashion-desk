import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';

const PATTERN_TEMPLATES = [
  'Basic Bodice & Sleeve Sloper',
  'Princess-Seam Kurti Sloper',
  'A-Line Skirt Block',
  'Kalidar Lehenga Panel Block',
  'Trouser / Salwar Draft Record',
  'Custom Collar & Facing Set',
  "Men's Classic Shirt & Collar Block",
  "Men's Kurta & Mandarin Sloper",
  "Men's Two-Piece Blazer & Lapel Block",
  "Men's Sherwani / Bandhgala Block",
  "Men's Flat-Front Trouser Draft",
];

export async function render(container) {
  let records = [];
  let measurements = [];

  async function load() {
    const [pRes, mRes] = await Promise.all([api.get('api/patterns.php'), api.get('api/measurements.php')]);
    records = pRes.patterns || [];
    measurements = mRes.measurements || [];
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Pattern Piece Records, Seam Allowances &amp; Size Grading</div>
          <h1 class="fv-page-title">Pattern Making</h1>
        </div>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="pm-add-btn"><i data-lucide="plus"></i><span>New Pattern Record</span></button>
      </div>

      <div class="fv-card p-3 mb-4" style="border-left:3px solid var(--fv-rose); background:var(--fv-surface-alt);">
        <div class="small">
          <strong>Studio Scope Notice:</strong> This module manages manual pattern-making documentation — cut piece inventories, seam allowances, size grading increment tables, and pattern revision logs linked to your measurement charts. It is not an automated 2D/3D CAD block-drafting engine (such as Gerber/Lectra/CLO); physical drafting and muslin fitting remain manual atelier steps.
        </div>
      </div>

      <div class="row g-4">
        ${records.map((p) => `
          <div class="col-lg-6">
            <article class="fv-card h-100 d-flex flex-column">
              <div class="fv-card-header">
                <div>
                  <div class="d-flex align-items-center gap-2">
                    <h2 class="fv-serif h4 mb-0">${esc(p.title)}</h2>
                    ${Number(p.is_sample) ? '<span class="fv-badge fv-badge-sample">Sample</span>' : ''}
                  </div>
                  <div class="small fv-muted">${esc(p.garment_category)} · ${esc(p.template_name)} · Seam Allowance: <strong>${esc(p.seam_allowance_cm)} cm</strong></div>
                </div>
                <div class="d-flex gap-1">
                  <button type="button" class="fv-btn-secondary fv-btn-sm" data-pm-edit="${p.id}">Edit</button>
                  <button type="button" class="btn btn-sm btn-outline-danger" data-pm-del="${p.id}">×</button>
                </div>
              </div>
              <div class="fv-card-body vstack gap-3 flex-grow-1">
                ${p.measurement_name ? `<div class="small"><strong>Linked Size Chart:</strong> ${esc(p.measurement_name)}</div>` : ''}
                <div>
                  <div class="small fw-semibold mb-1">Pattern Pieces (${(p.pieces || []).length})</div>
                  <table class="fv-table">
                    <thead><tr><th>Piece</th><th>Cut</th><th>Grain</th><th>Notes</th></tr></thead>
                    <tbody>
                      ${(p.pieces || []).map((pc) => `<tr><td>${esc(pc.name)}</td><td>${esc(pc.cut)}</td><td>${esc(pc.grain)}</td><td class="fv-muted">${esc(pc.notes)}</td></tr>`).join('') || '<tr><td colspan="4" class="fv-muted">No pieces listed.</td></tr>'}
                    </tbody>
                  </table>
                </div>

                ${(p.grading || []).length ? `
                  <div>
                    <div class="small fw-semibold mb-1">Size Grading Increments</div>
                    <div class="d-flex flex-wrap gap-2 small">
                      ${p.grading.map((g) => `<span class="fv-badge">${esc(g.size)}: B ${g.bust >= 0 ? '+' : ''}${g.bust} / W ${g.waist >= 0 ? '+' : ''}${g.waist} / H ${g.hip >= 0 ? '+' : ''}${g.hip}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}

                ${(p.revisions || []).length ? `
                  <div class="small fv-muted border-top pt-2">
                    <strong>Latest Revision:</strong> ${esc(p.revisions[p.revisions.length - 1].rev)} (${esc(p.revisions[p.revisions.length - 1].date)}) — ${esc(p.revisions[p.revisions.length - 1].summary)}
                  </div>
                ` : ''}
              </div>
            </article>
          </div>
        `).join('') || '<div class="col-12"><div class="fv-card p-5 text-center fv-muted">No pattern records created yet.</div></div>'}
      </div>
    `;
    renderIcons(container);

    document.getElementById('pm-add-btn')?.addEventListener('click', () => openPatternModal());
    container.querySelectorAll('[data-pm-edit]').forEach((b) => b.addEventListener('click', () => {
      const p = records.find((x) => Number(x.id) === Number(b.dataset.pmEdit));
      if (p) openPatternModal(p);
    }));
    container.querySelectorAll('[data-pm-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this pattern record?'))) return;
      await api.del('api/patterns.php?id=' + b.dataset.pmDel);
      toast('Pattern record deleted.');
      load();
    }));
  }

  function openPatternModal(p = null) {
    const pieces = Array.isArray(p?.pieces) && p.pieces.length ? JSON.parse(JSON.stringify(p.pieces)) : [{ name: 'Front Bodice', cut: '1 on fold', grain: 'Straight', notes: '' }];
    const grading = Array.isArray(p?.grading) && p.grading.length ? JSON.parse(JSON.stringify(p.grading)) : [
      { size: 'S', bust: -2, waist: -2, hip: -2 },
      { size: 'M', bust: 0, waist: 0, hip: 0 },
      { size: 'L', bust: 2, waist: 2, hip: 2 },
    ];
    const revisions = Array.isArray(p?.revisions) ? JSON.parse(JSON.stringify(p.revisions)) : [];

    openModal({
      title: p ? 'Edit Pattern Record' : 'New Pattern Record',
      wide: true,
      html: `<form id="pm-form" class="vstack gap-3">
        <div class="row g-3">
          <div class="col-md-5"><label class="form-label" for="pf-title">Pattern Title *</label><input class="form-control" id="pf-title" name="title" required value="${esc(p?.title || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="pf-cat">Garment Category</label><input class="form-control" id="pf-cat" name="garment_category" value="${esc(p?.garment_category || 'Kurti')}"></div>
          <div class="col-md-4"><label class="form-label" for="pf-tpl">Pattern Template</label><select class="form-select" id="pf-tpl" name="template_name">${PATTERN_TEMPLATES.map((t) => `<option value="${t}" ${t === p?.template_name ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        </div>
        <div class="row g-3">
          <div class="col-md-6"><label class="form-label" for="pf-meas">Linked Measurement Chart</label><select class="form-select" id="pf-meas" name="measurement_id"><option value="">— None —</option>${measurements.map((m) => `<option value="${m.id}" ${Number(m.id) === Number(p?.measurement_id) ? 'selected' : ''}>${esc(m.profile_name)}</option>`).join('')}</select></div>
          <div class="col-md-3"><label class="form-label" for="pf-sa">Seam Allowance (cm)</label><input type="number" step="0.1" class="form-control" id="pf-sa" name="seam_allowance_cm" value="${esc(p?.seam_allowance_cm ?? 1.5)}"></div>
          <div class="col-md-3"><label class="form-label" for="pf-rev-note">New Revision Note</label><input class="form-control" id="pf-rev-note" placeholder="e.g., Adjusted armhole"></div>
        </div>

        <div class="border-top pt-2">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong class="small">Pattern Pieces</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="pf-add-piece">+ Add Piece</button>
          </div>
          <div id="pf-pieces-box" class="vstack gap-2"></div>
        </div>

        <div><label class="form-label" for="pf-notes">Drafting &amp; Cutting Notes</label><textarea class="form-control" id="pf-notes" name="notes" rows="2">${esc(p?.notes || '')}</textarea></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="pf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Pattern Record</button>
        </div>
      </form>`,
      onMount: (body) => {
        const pBox = body.querySelector('#pf-pieces-box');
        const renderPieces = () => {
          pBox.innerHTML = pieces.map((pc, i) => `
            <div class="row g-2 align-items-center">
              <div class="col-3"><input class="form-control form-control-sm" data-pc-name="${i}" value="${esc(pc.name)}" placeholder="Piece name"></div>
              <div class="col-3"><input class="form-control form-control-sm" data-pc-cut="${i}" value="${esc(pc.cut)}" placeholder="Cut qty"></div>
              <div class="col-2"><input class="form-control form-control-sm" data-pc-grain="${i}" value="${esc(pc.grain)}" placeholder="Grain"></div>
              <div class="col-3"><input class="form-control form-control-sm" data-pc-notes="${i}" value="${esc(pc.notes)}" placeholder="Notes"></div>
              <div class="col-1"><button type="button" class="btn btn-sm btn-outline-danger w-100" data-pc-del="${i}">×</button></div>
            </div>
          `).join('');
          pBox.querySelectorAll('[data-pc-name]').forEach((inp) => inp.addEventListener('input', (e) => { pieces[Number(inp.dataset.pcName)].name = e.target.value; }));
          pBox.querySelectorAll('[data-pc-cut]').forEach((inp) => inp.addEventListener('input', (e) => { pieces[Number(inp.dataset.pcCut)].cut = e.target.value; }));
          pBox.querySelectorAll('[data-pc-grain]').forEach((inp) => inp.addEventListener('input', (e) => { pieces[Number(inp.dataset.pcGrain)].grain = e.target.value; }));
          pBox.querySelectorAll('[data-pc-notes]').forEach((inp) => inp.addEventListener('input', (e) => { pieces[Number(inp.dataset.pcNotes)].notes = e.target.value; }));
          pBox.querySelectorAll('[data-pc-del]').forEach((b) => b.addEventListener('click', () => { pieces.splice(Number(b.dataset.pcDel), 1); renderPieces(); }));
        };
        renderPieces();

        body.querySelector('#pf-add-piece').addEventListener('click', () => { pieces.push({ name: '', cut: '1', grain: 'Straight', notes: '' }); renderPieces(); });
        body.querySelector('#pf-cancel').addEventListener('click', closeModal);
        body.querySelector('#pm-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          payload.pieces = pieces.filter((x) => x.name.trim() !== '');
          payload.grading = grading;
          const revSummary = body.querySelector('#pf-rev-note').value.trim();
          if (revSummary) {
            revisions.push({ rev: 'R' + (revisions.length + 1), date: new Date().toISOString().slice(0, 10), summary: revSummary });
          } else if (!revisions.length) {
            revisions.push({ rev: 'R1', date: new Date().toISOString().slice(0, 10), summary: 'Created pattern record' });
          }
          payload.revisions = revisions;
          if (p) {
            payload.id = p.id;
            await api.put('api/patterns.php', payload);
            toast('Pattern record updated.');
          } else {
            await api.post('api/patterns.php', payload);
            toast('Pattern record created.');
          }
          closeModal();
          load();
        });
      },
    });
  }

  await load();
}
