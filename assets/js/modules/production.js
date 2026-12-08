import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';

const DEFAULT_QC = [
  'Measurements match spec sheet tolerance',
  'Seam tension & SPI even without puckering',
  'Hem, neckline & facing symmetry checked',
  'Zippers, buttons & hooks secured',
  'Pressing & thread trimming complete',
];

export async function render(container) {
  let items = [];

  async function load() {
    const res = await api.get('api/production.php');
    items = res.items || [];
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Samples, Tailor Records, Fitting Feedback &amp; Quality Checks</div>
          <h1 class="fv-page-title">Sampling &amp; Production</h1>
        </div>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="pr-add-btn"><i data-lucide="plus"></i><span>New Sample / Production Record</span></button>
      </div>

      <div class="row g-4">
        ${items.length ? items.map((s) => `
          <div class="col-lg-6">
            <article class="fv-card h-100 d-flex flex-column">
              <div class="fv-card-header">
                <div>
                  <div class="d-flex align-items-center gap-2 flex-wrap">
                    <h2 class="fv-serif h4 mb-0">${esc(s.title)}</h2>
                    <span class="fv-badge fv-badge-gold">${esc(s.sample_stage)}</span>
                    <span class="fv-badge ${s.approval_status === 'Approved' ? 'fv-badge-success' : (s.approval_status === 'Revision Needed' ? 'fv-badge-rose' : '')}">${esc(s.approval_status)}</span>
                  </div>
                  <div class="small fv-muted">${esc(s.style_number || '—')} · Qty: ${s.quantity} · Tailor: ${esc(s.tailor_name || 'Unassigned')}</div>
                </div>
                <div class="d-flex gap-1">
                  <button type="button" class="fv-btn-secondary fv-btn-sm" data-pr-edit="${s.id}">Update</button>
                  <button type="button" class="btn btn-sm btn-outline-danger" data-pr-del="${s.id}">×</button>
                </div>
              </div>
              <div class="fv-card-body small vstack gap-2">
                <div>
                  <div class="d-flex justify-content-between mb-1"><span>Status: <strong>${esc(s.dev_status)}</strong></span><span>${s.progress_percent}%</span></div>
                  <div class="progress" style="height:7px; background:rgba(255,253,249,0.1);"><div class="progress-bar" style="width:${s.progress_percent}%; background:var(--fv-gold);"></div></div>
                </div>
                ${s.fitting_feedback ? `<div><strong>Fitting Feedback:</strong> ${esc(s.fitting_feedback)}</div>` : ''}
                ${s.revision_notes ? `<div><strong>Revision Notes:</strong> ${esc(s.revision_notes)}</div>` : ''}
                <div class="border-top pt-2">
                  <strong class="d-block mb-1">Quality Checking Checklist</strong>
                  ${(s.qc_checklist || []).map((q) => `
                    <div class="fv-muted">· ${q.done ? '✓' : '○'} ${esc(q.label)}</div>
                  `).join('') || '<span class="fv-muted">No QC items configured.</span>'}
                </div>
              </div>
            </article>
          </div>
        `).join('') : '<div class="col-12"><div class="fv-card p-5 text-center fv-muted">No sampling or production records yet. Click "New Sample / Production Record" to track a prototype or production batch.</div></div>'}
      </div>
    `;
    renderIcons(container);

    document.getElementById('pr-add-btn')?.addEventListener('click', () => openProdModal());
    container.querySelectorAll('[data-pr-edit]').forEach((b) => b.addEventListener('click', () => {
      const s = items.find((x) => Number(x.id) === Number(b.dataset.prEdit));
      if (s) openProdModal(s);
    }));
    container.querySelectorAll('[data-pr-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this sampling/production record?'))) return;
      await api.del('api/production.php?id=' + b.dataset.prDel);
      toast('Record deleted.');
      load();
    }));
  }

  function openProdModal(s = null) {
    const qc = Array.isArray(s?.qc_checklist) && s.qc_checklist.length
      ? JSON.parse(JSON.stringify(s.qc_checklist))
      : DEFAULT_QC.map((label) => ({ label, done: false }));

    openModal({
      title: s ? 'Update Sample / Production Record' : 'New Sample / Production Record',
      wide: true,
      html: `<form id="pr-form" class="vstack gap-3">
        <div class="row g-2">
          <div class="col-md-6"><label class="form-label" for="prf-title">Garment / Batch Title *</label><input class="form-control" id="prf-title" name="title" required value="${esc(s?.title || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="prf-style">Style No.</label><input class="form-control" id="prf-style" name="style_number" value="${esc(s?.style_number || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="prf-qty">Quantity</label><input type="number" min="1" class="form-control" id="prf-qty" name="quantity" value="${esc(s?.quantity ?? 1)}"></div>
        </div>
        <div class="row g-2">
          <div class="col-md-3"><label class="form-label" for="prf-stage">Stage</label><select class="form-select" id="prf-stage" name="sample_stage">${['Proto','Fit','PP Sample','Size Set','Production'].map((st) => `<option value="${st}" ${st === s?.sample_stage ? 'selected' : ''}>${st}</option>`).join('')}</select></div>
          <div class="col-md-3"><label class="form-label" for="prf-dev">Dev Status</label><input class="form-control" id="prf-dev" name="dev_status" value="${esc(s?.dev_status || 'In Cutting')}"></div>
          <div class="col-md-3"><label class="form-label" for="prf-app">Approval</label><select class="form-select" id="prf-app" name="approval_status">${['Pending','Revision Needed','Approved'].map((a) => `<option value="${a}" ${a === s?.approval_status ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
          <div class="col-md-3"><label class="form-label" for="prf-prog">Progress %</label><input type="number" min="0" max="100" class="form-control" id="prf-prog" name="progress_percent" value="${esc(s?.progress_percent ?? 25)}"></div>
        </div>
        <div class="row g-2">
          <div class="col-md-5"><label class="form-label" for="prf-tailor">Tailor / Workshop</label><input class="form-control" id="prf-tailor" name="tailor_name" value="${esc(s?.tailor_name || '')}"></div>
          <div class="col-md-4"><label class="form-label" for="prf-tcon">Tailor Contact</label><input class="form-control" id="prf-tcon" name="tailor_contact" value="${esc(s?.tailor_contact || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="prf-due">Due Date</label><input type="date" class="form-control" id="prf-due" name="due_date" value="${esc(s?.due_date || '')}"></div>
        </div>
        <div class="row g-2">
          <div class="col-md-6"><label class="form-label" for="prf-fit">Fitting Feedback</label><textarea class="form-control" id="prf-fit" name="fitting_feedback" rows="2">${esc(s?.fitting_feedback || '')}</textarea></div>
          <div class="col-md-6"><label class="form-label" for="prf-rev">Revision Notes</label><textarea class="form-control" id="prf-rev" name="revision_notes" rows="2">${esc(s?.revision_notes || '')}</textarea></div>
        </div>
        <div class="border-top pt-2">
          <strong class="small d-block mb-2">Quality Checking Checklist</strong>
          <div class="vstack gap-1">
            ${qc.map((item, i) => `
              <div class="form-check">
                <input class="form-check-input" type="checkbox" id="qc-cb-${i}" data-qc-idx="${i}" ${item.done ? 'checked' : ''}>
                <label class="form-check-label small" for="qc-cb-${i}">${esc(item.label)}</label>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="prf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Record</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelectorAll('[data-qc-idx]').forEach((cb) => {
          cb.addEventListener('change', () => { qc[Number(cb.dataset.qcIdx)].done = cb.checked; });
        });
        body.querySelector('#prf-cancel').addEventListener('click', closeModal);
        body.querySelector('#pr-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          payload.qc_checklist = qc;
          if (s) {
            payload.id = s.id;
            await api.put('api/production.php', payload);
            toast('Production record updated.');
          } else {
            await api.post('api/production.php', payload);
            toast('Production record created.');
          }
          closeModal();
          load();
        });
      },
    });
  }

  await load();
}
