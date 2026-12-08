import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';

export async function render(container) {
  let collections = [];

  async function load() {
    const res = await api.get('api/collections.php');
    collections = res.collections || [];
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Seasonal Capsules, Moodboards &amp; Linked Designs</div>
          <h1 class="fv-page-title">Collection Manager</h1>
        </div>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="col-add-btn"><i data-lucide="plus"></i><span>New Collection</span></button>
      </div>

      <div class="row g-4">
        ${collections.map((c) => `
          <div class="col-lg-6">
            <article class="fv-card h-100 d-flex flex-column">
              <div class="fv-card-header">
                <div>
                  <div class="d-flex align-items-center gap-2 flex-wrap">
                    <h2 class="fv-serif h3 mb-0">${esc(c.title)}</h2>
                    ${Number(c.is_sample) ? '<span class="fv-badge fv-badge-sample">Sample</span>' : ''}
                    <span class="fv-badge fv-badge-rose">${esc(c.status)}</span>
                  </div>
                  <div class="small fv-muted">${esc(c.season)} ${esc(c.year)} · ${esc(c.category)}</div>
                </div>
                <div class="d-flex gap-1">
                  <button type="button" class="fv-btn-secondary fv-btn-sm" data-col-edit="${c.id}">Edit</button>
                  <button type="button" class="btn btn-sm btn-outline-danger" data-col-del="${c.id}">×</button>
                </div>
              </div>
              <div class="fv-card-body vstack gap-3 flex-grow-1">
                ${c.description ? `<p class="small mb-0">${esc(c.description)}</p>` : ''}
                ${c.moodboard_notes ? `<div class="p-2 border rounded-1 small" style="background:var(--fv-surface-alt);"><strong>Moodboard Direction:</strong> ${esc(c.moodboard_notes)}</div>` : ''}
                <div class="row g-2 small">
                  <div class="col-6">
                    <div class="fw-semibold mb-1">Garment Flats (${(c.designs || []).length})</div>
                    ${(c.designs || []).map((d) => `<div class="text-truncate">· ${esc(d.style_code)} ${esc(d.title)}</div>`).join('') || '<div class="fv-muted">None linked</div>'}
                  </div>
                  <div class="col-6">
                    <div class="fw-semibold mb-1">Illustrations (${(c.illustrations || []).length})</div>
                    ${(c.illustrations || []).map((i) => `<div class="text-truncate">· ${esc(i.title)}</div>`).join('') || '<div class="fv-muted">None linked</div>'}
                  </div>
                </div>
                ${(c.history || []).length ? `
                  <div class="small fv-muted border-top pt-2">
                    <strong>History:</strong> ${esc(c.history[c.history.length - 1].date)} — ${esc(c.history[c.history.length - 1].event)}
                  </div>
                ` : ''}
              </div>
            </article>
          </div>
        `).join('') || '<div class="col-12"><div class="fv-card p-5 text-center fv-muted">No collections created yet.</div></div>'}
      </div>
    `;
    renderIcons(container);

    document.getElementById('col-add-btn')?.addEventListener('click', () => openColModal());
    container.querySelectorAll('[data-col-edit]').forEach((b) => b.addEventListener('click', () => {
      const c = collections.find((x) => Number(x.id) === Number(b.dataset.colEdit));
      if (c) openColModal(c);
    }));
    container.querySelectorAll('[data-col-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this collection?'))) return;
      await api.del('api/collections.php?id=' + b.dataset.colDel);
      toast('Collection deleted.');
      load();
    }));
  }

  function openColModal(c = null) {
    openModal({
      title: c ? 'Edit Collection' : 'Create Collection',
      html: `<form id="col-form" class="vstack gap-3">
        <div><label class="form-label" for="cf-title">Collection Name *</label><input class="form-control" id="cf-title" name="title" required value="${esc(c?.title || '')}"></div>
        <div class="row g-2">
          <div class="col-4"><label class="form-label" for="cf-season">Season</label><input class="form-control" id="cf-season" name="season" value="${esc(c?.season || 'Festive')}"></div>
          <div class="col-4"><label class="form-label" for="cf-year">Year</label><input class="form-control" id="cf-year" name="year" value="${esc(c?.year || '2026')}"></div>
          <div class="col-4"><label class="form-label" for="cf-cat">Category</label><input class="form-control" id="cf-cat" name="category" value="${esc(c?.category || 'Ethnic')}"></div>
        </div>
        <div>
          <label class="form-label" for="cf-status">Project Status</label>
          <select class="form-select" id="cf-status" name="status">
            ${['Concept','In Design','Sampling','Completed','Archived'].map((s) => `<option value="${s}" ${s === c?.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div><label class="form-label" for="cf-desc">Collection Description</label><textarea class="form-control" id="cf-desc" name="description" rows="2">${esc(c?.description || '')}</textarea></div>
        <div><label class="form-label" for="cf-mood">Moodboard Notes</label><textarea class="form-control" id="cf-mood" name="moodboard_notes" rows="2">${esc(c?.moodboard_notes || '')}</textarea></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="cf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Collection</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelector('#cf-cancel').addEventListener('click', closeModal);
        body.querySelector('#col-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          if (c) {
            payload.id = c.id;
            await api.put('api/collections.php', payload);
            toast('Collection updated.');
          } else {
            await api.post('api/collections.php', payload);
            toast('Collection created.');
          }
          closeModal();
          load();
        });
      },
    });
  }

  await load();
}
