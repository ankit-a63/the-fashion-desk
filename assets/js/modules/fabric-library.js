import { api, confirmDelete, esc, formatCurrency, openModal, closeModal, renderIcons, toast } from '../core/api.js';

const FABRIC_TYPES = ['All', 'Cotton', 'Silk', 'Chiffon', 'Georgette', 'Velvet', 'Denim', 'Linen', 'Satin', 'Organza', 'Wool', 'Other'];

export async function render(container) {
  let fabrics = [];
  let filterCat = 'All';
  let search = '';

  async function load() {
    const res = await api.get('api/fabrics.php');
    fabrics = res.fabrics || [];
    draw();
  }

  function draw() {
    const list = fabrics.filter((f) => {
      const catOk = filterCat === 'All' || f.category === filterCat;
      const q = search.toLowerCase();
      const qOk = !q || f.name.toLowerCase().includes(q) || (f.composition || '').toLowerCase().includes(q) || (f.supplier_name || '').toLowerCase().includes(q);
      return catOk && qOk;
    });

    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Textile Swatches, GSM &amp; Supplier Archive</div>
          <h1 class="fv-page-title">Fabric &amp; Textile Library</h1>
        </div>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="fb-add-btn"><i data-lucide="plus"></i><span>Add Custom Fabric</span></button>
      </div>

      <div class="fv-card p-3 mb-4">
        <div class="row g-2 align-items-center">
          <div class="col-md-4">
            <input type="search" class="form-control form-control-sm" id="fb-search" value="${esc(search)}" placeholder="Filter by fabric name, composition, supplier...">
          </div>
          <div class="col-md-8 d-flex flex-wrap gap-1">
            ${FABRIC_TYPES.map((t) => `<button type="button" class="fv-btn-sm ${t === filterCat ? 'fv-btn-primary' : 'fv-btn-secondary'}" data-fb-cat="${t}">${t}</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="row g-3">
        ${list.map((f) => `
          <div class="col-md-6 col-xl-4">
            <article class="fv-card h-100 d-flex flex-column">
              <div class="p-3 border-bottom d-flex align-items-center gap-3" style="background:var(--fv-surface-alt);">
                ${f.image_path
                  ? `<img src="${esc(f.image_path)}" alt="${esc(f.name)}" style="width:62px;height:62px;object-fit:cover;border:1px solid var(--fv-border);">`
                  : `<div style="width:62px;height:62px;background:${esc(f.swatch_hex || '#E8DCC8')};border:1px solid rgba(30,29,27,0.2);"></div>`}
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex align-items-center gap-1 flex-wrap">
                    <h2 class="fv-serif h5 mb-0 text-truncate">${esc(f.name)}</h2>
                    ${Number(f.is_sample) ? '<span class="fv-badge fv-badge-sample">Sample</span>' : ''}
                  </div>
                  <div class="small fv-muted">${esc(f.category)} · ${esc(f.composition)}</div>
                </div>
              </div>
              <div class="fv-card-body flex-grow-1 small">
                <div class="row g-2 mb-2">
                  <div class="col-6"><span class="fv-muted">Width:</span> <strong>${esc(f.width_cm)} cm</strong></div>
                  <div class="col-6"><span class="fv-muted">Weight:</span> <strong>${esc(f.gsm_weight)} GSM</strong></div>
                  <div class="col-6"><span class="fv-muted">Rate:</span> <strong>${formatCurrency(f.price_per_meter)} / m</strong></div>
                  <div class="col-6"><span class="fv-muted">Stock:</span> <strong class="${Number(f.stock_meters) <= 8 ? 'text-danger' : ''}">${esc(f.stock_meters)} m</strong></div>
                </div>
                ${f.supplier_name ? `<div class="fv-muted">Supplier: ${esc(f.supplier_name)} ${f.supplier_contact ? '(' + esc(f.supplier_contact) + ')' : ''}</div>` : ''}
                ${f.notes ? `<p class="mt-2 mb-0 fv-muted">${esc(f.notes)}</p>` : ''}
              </div>
              <div class="p-2 px-3 border-top d-flex justify-content-end gap-2">
                <button type="button" class="fv-btn-secondary fv-btn-sm" data-fb-edit="${f.id}">Edit</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-fb-del="${f.id}">Delete</button>
              </div>
            </article>
          </div>
        `).join('') || '<div class="col-12"><div class="fv-card p-4 text-center fv-muted">No matching fabrics found.</div></div>'}
      </div>
    `;
    renderIcons(container);

    document.getElementById('fb-search')?.addEventListener('input', (e) => { search = e.target.value; draw(); });
    container.querySelectorAll('[data-fb-cat]').forEach((b) => b.addEventListener('click', () => { filterCat = b.dataset.fbCat; draw(); }));
    document.getElementById('fb-add-btn')?.addEventListener('click', () => openFabricModal());
    container.querySelectorAll('[data-fb-edit]').forEach((b) => b.addEventListener('click', () => {
      const found = fabrics.find((x) => Number(x.id) === Number(b.dataset.fbEdit));
      if (found) openFabricModal(found);
    }));
    container.querySelectorAll('[data-fb-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this fabric record?'))) return;
      await api.del('api/fabrics.php?id=' + b.dataset.fbDel);
      toast('Fabric deleted.');
      load();
    }));
  }

  function openFabricModal(f = null) {
    openModal({
      title: f ? 'Edit Fabric Specification' : 'Add Custom Fabric',
      wide: true,
      html: `<form id="fb-form" class="vstack gap-3">
        <div class="row g-3">
          <div class="col-md-6"><label class="form-label" for="ff-name">Fabric Name *</label><input class="form-control" id="ff-name" name="name" required value="${esc(f?.name || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="ff-cat">Category</label><select class="form-select" id="ff-cat" name="category">${FABRIC_TYPES.filter((x) => x !== 'All').map((t) => `<option value="${t}" ${t === f?.category ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
          <div class="col-md-3"><label class="form-label" for="ff-hex">Swatch Colour</label><input type="color" class="form-control form-control-color w-100" id="ff-hex" name="swatch_hex" value="${esc(f?.swatch_hex || '#E8DCC8')}"></div>
        </div>
        <div class="row g-3">
          <div class="col-md-6"><label class="form-label" for="ff-comp">Composition</label><input class="form-control" id="ff-comp" name="composition" value="${esc(f?.composition || '100% Cotton')}"></div>
          <div class="col-md-3"><label class="form-label" for="ff-width">Width (cm)</label><input type="number" step="0.1" class="form-control" id="ff-width" name="width_cm" value="${esc(f?.width_cm || 112)}"></div>
          <div class="col-md-3"><label class="form-label" for="ff-gsm">Weight (GSM)</label><input type="number" class="form-control" id="ff-gsm" name="gsm_weight" value="${esc(f?.gsm_weight || 140)}"></div>
        </div>
        <div class="row g-3">
          <div class="col-md-3"><label class="form-label" for="ff-price">Price / Metre (INR)</label><input type="number" step="0.01" class="form-control" id="ff-price" name="price_per_meter" value="${esc(f?.price_per_meter || 0)}"></div>
          <div class="col-md-3"><label class="form-label" for="ff-stock">Stock (Metres)</label><input type="number" step="0.1" class="form-control" id="ff-stock" name="stock_meters" value="${esc(f?.stock_meters || 0)}"></div>
          <div class="col-md-3"><label class="form-label" for="ff-sup">Supplier</label><input class="form-control" id="ff-sup" name="supplier_name" value="${esc(f?.supplier_name || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="ff-supc">Supplier Contact</label><input class="form-control" id="ff-supc" name="supplier_contact" value="${esc(f?.supplier_contact || '')}"></div>
        </div>
        <div>
          <label class="form-label" for="ff-img">Upload Fabric Texture / Swatch Image</label>
          <input type="file" class="form-control" id="ff-img" accept="image/*">
        </div>
        <div><label class="form-label" for="ff-notes">Personal Notes</label><textarea class="form-control" id="ff-notes" name="notes" rows="2">${esc(f?.notes || '')}</textarea></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="ff-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Fabric</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelector('#ff-cancel').addEventListener('click', closeModal);
        body.querySelector('#fb-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          payload.image_path = f?.image_path || '';
          const fileInput = body.querySelector('#ff-img');
          try {
            if (fileInput.files?.[0]) {
              const up = await api.upload(fileInput.files[0], 'fabrics');
              payload.image_path = up.path;
            }
            if (f) {
              payload.id = f.id;
              await api.put('api/fabrics.php', payload);
              toast('Fabric updated.');
            } else {
              await api.post('api/fabrics.php', payload);
              toast('Fabric added to library.');
            }
            closeModal();
            load();
          } catch (err) {
            toast(err.message, 'error');
          }
        });
      },
    });
  }

  await load();
}
