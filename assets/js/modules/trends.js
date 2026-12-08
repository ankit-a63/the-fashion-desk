import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';

const CATEGORIES = ['All', 'Bridal', 'Ethnic', 'Western', 'Casual', 'Formal', 'Streetwear'];

export async function render(container) {
  let boards = [];
  let activeCat = 'All';

  async function load() {
    const res = await api.get('api/trends.php');
    boards = res.boards || [];
    draw();
  }

  function draw() {
    const filtered = activeCat === 'All' ? boards : boards.filter((b) => b.category === activeCat);
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Moodboards, References &amp; Seasonal Curation</div>
          <h1 class="fv-page-title">Trend Research Workspace</h1>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="fv-btn-primary fv-btn-sm" id="tr-new-board"><i data-lucide="plus"></i><span>New Moodboard</span></button>
        </div>
      </div>

      <!-- Category Filter + Optional External Research Links -->
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div class="d-flex flex-wrap gap-1">
          ${CATEGORIES.map((c) => `
            <button type="button" class="fv-btn-sm ${c === activeCat ? 'fv-btn-primary' : 'fv-btn-secondary'}" data-tr-cat="${c}">${c}</button>
          `).join('')}
        </div>
        <div class="small fv-muted d-flex flex-wrap align-items-center gap-2">
          <span>External References:</span>
          <a href="https://www.vogue.com/fashion-shows" target="_blank" rel="noopener noreferrer" class="link-light">Vogue Runway</a> ·
          <a href="https://www.pantone.com/color-finder" target="_blank" rel="noopener noreferrer" class="link-light">Pantone Finder</a> ·
          <a href="https://artsandculture.google.com/project/we-wear-culture" target="_blank" rel="noopener noreferrer" class="link-light">Textile Archives</a>
        </div>
      </div>

      <div class="row g-4">
        ${filtered.length ? filtered.map((b) => `
          <div class="col-lg-6">
            <article class="fv-card h-100 d-flex flex-column">
              <div class="fv-card-header">
                <div>
                  <div class="d-flex align-items-center gap-2">
                    <h2 class="fv-serif h4 mb-0">${esc(b.title)}</h2>
                    ${Number(b.is_sample) ? '<span class="fv-badge fv-badge-sample">Sample</span>' : ''}
                  </div>
                  <div class="fv-muted small">${esc(b.category)} · ${esc(b.season)} ${b.project_name ? '· ' + esc(b.project_name) : ''}</div>
                </div>
                <div class="d-flex gap-1">
                  <button type="button" class="fv-btn-secondary fv-btn-sm" data-add-ref="${b.id}">+ Add Image</button>
                  <button type="button" class="btn btn-sm btn-outline-danger" data-del-board="${b.id}" aria-label="Delete moodboard">×</button>
                </div>
              </div>
              <div class="fv-card-body flex-grow-1">
                ${b.notes ? `<p class="small fv-muted mb-3">${esc(b.notes)}</p>` : ''}
                ${b.items.length ? `
                  <div class="row g-2">
                    ${b.items.map((it) => `
                      <div class="col-6 col-sm-4">
                        <div class="border rounded-1 p-1 position-relative h-100" style="background:var(--fv-surface-alt);">
                          <img src="${esc(it.image_url)}" alt="${esc(it.title)}" class="w-100" style="height:130px; object-fit:cover;" onerror="this.alt='Image unavailable';this.style.display='none';">
                          <div class="p-1">
                            <div class="small fw-semibold text-truncate">${esc(it.title)}</div>
                            ${it.color_notes ? `<div class="fv-muted text-truncate" style="font-size:0.7rem;">${esc(it.color_notes)}</div>` : ''}
                          </div>
                          <button type="button" class="btn btn-sm btn-light position-absolute top-0 end-0 m-1 py-0 px-1 text-danger" data-del-item="${it.id}" title="Remove reference">×</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : '<div class="p-4 text-center border rounded-1 fv-muted small" style="border-style:dashed !important;">No inspiration images saved on this board yet. Click "+ Add Image" to upload or link URLs.</div>'}
              </div>
            </article>
          </div>
        `).join('') : '<div class="col-12"><div class="fv-card p-5 text-center fv-muted">No moodboards in this category yet.</div></div>'}
      </div>
    `;
    renderIcons(container);

    container.querySelectorAll('[data-tr-cat]').forEach((btn) => {
      btn.addEventListener('click', () => { activeCat = btn.dataset.trCat; draw(); });
    });

    document.getElementById('tr-new-board')?.addEventListener('click', () => {
      openModal({
        title: 'Create Trend Moodboard',
        html: `<form id="tr-board-form" class="vstack gap-3">
          <div><label class="form-label" for="tb-title">Moodboard Title *</label><input class="form-control" id="tb-title" name="title" required></div>
          <div class="row g-2">
            <div class="col-6"><label class="form-label" for="tb-cat">Category</label><select class="form-select" id="tb-cat" name="category">${CATEGORIES.filter((x) => x !== 'All').map((c) => `<option value="${c}">${c}</option>`).join('')}</select></div>
            <div class="col-6"><label class="form-label" for="tb-season">Season</label><input class="form-control" id="tb-season" name="season" value="Festive 2026"></div>
          </div>
          <div><label class="form-label" for="tb-proj">Project / Collection Reference</label><input class="form-control" id="tb-proj" name="project_name"></div>
          <div><label class="form-label" for="tb-notes">Research Notes</label><textarea class="form-control" id="tb-notes" name="notes" rows="3"></textarea></div>
          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="fv-btn-secondary" id="tb-cancel">Cancel</button>
            <button type="submit" class="fv-btn-primary">Create Moodboard</button>
          </div>
        </form>`,
        onMount: (body) => {
          body.querySelector('#tb-cancel').addEventListener('click', closeModal);
          body.querySelector('#tr-board-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await api.post('api/trends.php', Object.fromEntries(new FormData(e.target).entries()));
            closeModal();
            toast('Moodboard created.');
            load();
          });
        },
      });
    });

    container.querySelectorAll('[data-add-ref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const boardId = Number(btn.dataset.addRef);
        openModal({
          title: 'Add Inspiration Reference',
          html: `<form id="tr-ref-form" class="vstack gap-3">
            <div><label class="form-label" for="ti-title">Reference Title *</label><input class="form-control" id="ti-title" name="title" required></div>
            <div><label class="form-label" for="ti-file">Upload Local Image</label><input type="file" class="form-control" id="ti-file" accept="image/*"></div>
            <div><label class="form-label" for="ti-url">Or Paste Image URL</label><input type="url" class="form-control" id="ti-url" name="image_url" placeholder="https://..."></div>
            <div class="row g-2">
              <div class="col-6"><label class="form-label" for="ti-colors">Colour / Texture Notes</label><input class="form-control" id="ti-colors" name="color_notes"></div>
              <div class="col-6"><label class="form-label" for="ti-tags">Tags</label><input class="form-control" id="ti-tags" name="tags" placeholder="zari, drape, neckline"></div>
            </div>
            <div><label class="form-label" for="ti-src">Source Reference Note</label><input class="form-control" id="ti-src" name="source_note"></div>
            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="fv-btn-secondary" id="ti-cancel">Cancel</button>
              <button type="submit" class="fv-btn-primary">Save to Moodboard</button>
            </div>
          </form>`,
          onMount: (body) => {
            body.querySelector('#ti-cancel').addEventListener('click', closeModal);
            body.querySelector('#tr-ref-form').addEventListener('submit', async (e) => {
              e.preventDefault();
              const fileInput = body.querySelector('#ti-file');
              let imageUrl = body.querySelector('#ti-url').value.trim();
              try {
                if (fileInput.files?.[0]) {
                  const up = await api.upload(fileInput.files[0], 'trends');
                  imageUrl = up.path;
                }
                if (!imageUrl) return toast('Upload an image or provide a valid image URL.', 'error');
                await api.post('api/trends.php', {
                  entity: 'item',
                  board_id: boardId,
                  title: body.querySelector('#ti-title').value,
                  image_url: imageUrl,
                  color_notes: body.querySelector('#ti-colors').value,
                  tags: body.querySelector('#ti-tags').value,
                  source_note: body.querySelector('#ti-src').value,
                });
                closeModal();
                toast('Reference added to moodboard.');
                load();
              } catch (err) {
                toast(err.message, 'error');
              }
            });
          },
        });
      });
    });

    container.querySelectorAll('[data-del-board]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!(await confirmDelete('Delete this moodboard and all its reference images?'))) return;
        await api.del('api/trends.php?id=' + btn.dataset.delBoard);
        toast('Moodboard deleted.');
        load();
      });
    });

    container.querySelectorAll('[data-del-item]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!(await confirmDelete('Remove this inspiration image?'))) return;
        await api.del('api/trends.php?entity=item&id=' + btn.dataset.delItem);
        load();
      });
    });
  }

  await load();
}
