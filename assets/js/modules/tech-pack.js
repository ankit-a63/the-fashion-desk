import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';
import { exportTechPackPDF } from '../core/pdf-export.js';
import { renderGarmentFlatSVG, svgMarkupToPngDataUrl } from './garment-studio.js';

export async function render(container) {
  let packs = [];
  let designs = [];
  let collections = [];
  let measurements = [];
  let profile = {};

  async function load() {
    const [tpRes, dRes, cRes, mRes, pRes] = await Promise.all([
      api.get('api/techpacks.php'),
      api.get('api/garments.php'),
      api.get('api/collections.php'),
      api.get('api/measurements.php'),
      api.get('api/profile.php'),
    ]);
    packs = tpRes.tech_packs || [];
    designs = dRes.designs || [];
    collections = cRes.collections || [];
    measurements = mRes.measurements || [];
    profile = pRes.profile || {};
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Production Specifications, BOM &amp; Size Charts</div>
          <h1 class="fv-page-title">Technical Pack Generator</h1>
        </div>
        <button type="button" class="fv-btn-primary fv-btn-sm" id="tp-new-btn"><i data-lucide="plus"></i><span>New Tech Pack</span></button>
      </div>

      <div class="row g-4">
        ${packs.length ? packs.map((tp) => `
          <div class="col-lg-6">
            <article class="fv-card h-100 d-flex flex-column">
              <div class="fv-card-header">
                <div>
                  <span class="fv-badge fv-badge-gold">${esc(tp.style_number)}</span>
                  <h2 class="fv-serif h4 mb-0 mt-1">${esc(tp.garment_name)}</h2>
                  <div class="small fv-muted">${esc(tp.season)} ${tp.collection_title ? '· ' + esc(tp.collection_title) : ''}</div>
                </div>
                <div class="d-flex gap-1">
                  <button type="button" class="fv-btn-rose fv-btn-sm" data-tp-pdf="${tp.id}"><i data-lucide="file-down"></i><span>PDF</span></button>
                  <button type="button" class="fv-btn-secondary fv-btn-sm" data-tp-edit="${tp.id}">Edit</button>
                  <button type="button" class="btn btn-sm btn-outline-danger" data-tp-del="${tp.id}">×</button>
                </div>
              </div>
              <div class="fv-card-body small vstack gap-2">
                <div class="row g-2 text-center">
                  <div class="col-6 border p-2 rounded-1" style="background:#FAF7F2; color:#1E1D1B;">
                    ${tp.front_image ? `<img src="${esc(tp.front_image)}" alt="Front View" style="max-height:130px; max-width:100%;">` : '<span class="small opacity-75">No front view</span>'}
                  </div>
                  <div class="col-6 border p-2 rounded-1" style="background:#FAF7F2; color:#1E1D1B;">
                    ${tp.back_image ? `<img src="${esc(tp.back_image)}" alt="Back View" style="max-height:130px; max-width:100%;">` : '<span class="small opacity-75">No back view</span>'}
                  </div>
                </div>
                <div><strong>Fabric:</strong> ${esc(tp.fabric_details || '—')}</div>
                <div><strong>Colourways:</strong> ${esc(tp.color_details || '—')}</div>
                <div><strong>Stitching:</strong> ${esc(tp.stitching_details || '—')}</div>
                <div><strong>BOM Items:</strong> ${(tp.bom || []).length} · <strong>Size Specs:</strong> ${(tp.size_specs || []).length} POMs</div>
              </div>
            </article>
          </div>
        `).join('') : '<div class="col-12"><div class="fv-card p-5 text-center fv-muted">No technical packs created yet. Create one here or click "Create Tech Pack" from Garment Design Studio.</div></div>'}
      </div>
    `;
    renderIcons(container);

    document.getElementById('tp-new-btn')?.addEventListener('click', () => openTechPackModal());
    container.querySelectorAll('[data-tp-edit]').forEach((b) => b.addEventListener('click', () => {
      const tp = packs.find((x) => Number(x.id) === Number(b.dataset.tpEdit));
      if (tp) openTechPackModal(tp);
    }));
    container.querySelectorAll('[data-tp-pdf]').forEach((b) => b.addEventListener('click', () => {
      const tp = packs.find((x) => Number(x.id) === Number(b.dataset.tpPdf));
      if (tp) exportTechPackPDF(tp, profile);
    }));
    container.querySelectorAll('[data-tp-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this technical pack?'))) return;
      await api.del('api/techpacks.php?id=' + b.dataset.tpDel);
      toast('Tech pack deleted.');
      load();
    }));
  }

  function openTechPackModal(tp = null) {
    const bom = Array.isArray(tp?.bom) && tp.bom.length ? JSON.parse(JSON.stringify(tp.bom)) : [
      { item: 'Main Fabric', material: 'Shell Fabric', placement: 'Body', qty: '2.5 m', cost: '0' },
    ];
    const specs = Array.isArray(tp?.size_specs) && tp.size_specs.length ? JSON.parse(JSON.stringify(tp.size_specs)) : [
      { pom: 'Bust / Chest', xs: '32', s: '34', m: '36', l: '38.5', xl: '41' },
      { pom: 'Waist', xs: '25', s: '27', m: '29', l: '31.5', xl: '34' },
      { pom: 'Garment Length', xs: '40', s: '41', m: '42', l: '43', xl: '44' },
    ];
    let frontImg = tp?.front_image || '';
    let backImg = tp?.back_image || '';

    openModal({
      title: tp ? `Edit Tech Pack · ${tp.style_number}` : 'New Technical Pack',
      wide: true,
      html: `<form id="tp-form" class="vstack gap-3">
        <div class="row g-2">
          <div class="col-md-3"><label class="form-label" for="tpf-style">Style Number *</label><input class="form-control" id="tpf-style" name="style_number" required value="${esc(tp?.style_number || 'FV-TP-001')}"></div>
          <div class="col-md-5"><label class="form-label" for="tpf-name">Garment Name *</label><input class="form-control" id="tpf-name" name="garment_name" required value="${esc(tp?.garment_name || '')}"></div>
          <div class="col-md-4"><label class="form-label" for="tpf-season">Season</label><input class="form-control" id="tpf-season" name="season" value="${esc(tp?.season || 'Festive 2026')}"></div>
        </div>

        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label" for="tpf-design">Pull Flats from Garment Studio</label>
            <select class="form-select" id="tpf-design" name="garment_design_id">
              <option value="">— Select Garment Design —</option>
              ${designs.map((d) => `<option value="${d.id}" ${Number(d.id) === Number(tp?.garment_design_id) ? 'selected' : ''}>${esc(d.style_code)} · ${esc(d.title)}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="tpf-col">Collection</label>
            <select class="form-select" id="tpf-col" name="collection_id">
              <option value="">— None —</option>
              ${collections.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(tp?.collection_id) ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="tpf-meas">Measurement Reference</label>
            <select class="form-select" id="tpf-meas" name="measurement_id">
              <option value="">— None —</option>
              ${measurements.map((m) => `<option value="${m.id}" ${Number(m.id) === Number(tp?.measurement_id) ? 'selected' : ''}>${esc(m.profile_name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="row g-2">
          <div class="col-md-6"><label class="form-label" for="tpf-fab">Fabric Details</label><input class="form-control" id="tpf-fab" name="fabric_details" value="${esc(tp?.fabric_details || '')}"></div>
          <div class="col-md-6"><label class="form-label" for="tpf-clr">Colour Details</label><input class="form-control" id="tpf-clr" name="color_details" value="${esc(tp?.color_details || '')}"></div>
        </div>

        <div class="row g-2">
          <div class="col-md-6"><label class="form-label" for="tpf-con">Construction Notes</label><textarea class="form-control" id="tpf-con" name="construction_notes" rows="2">${esc(tp?.construction_notes || '')}</textarea></div>
          <div class="col-md-6"><label class="form-label" for="tpf-sti">Stitching &amp; Seam Details</label><textarea class="form-control" id="tpf-sti" name="stitching_details" rows="2">${esc(tp?.stitching_details || '12 SPI lockstitch, 4-thread overlock inside seams')}</textarea></div>
        </div>

        <!-- BOM Table -->
        <div class="border-top pt-2">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong class="small">Bill of Materials (BOM) &amp; Trims</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="tpf-add-bom">+ Add BOM Row</button>
          </div>
          <div id="tpf-bom-box" class="vstack gap-2"></div>
        </div>

        <!-- Size Specs -->
        <div class="border-top pt-2">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong class="small">Size Specifications (XS–XL)</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="tpf-add-spec">+ Add POM</button>
          </div>
          <div id="tpf-spec-box" class="vstack gap-2"></div>
        </div>

        <div class="d-flex justify-content-end gap-2 border-top pt-3">
          <button type="button" class="fv-btn-secondary" id="tpf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Technical Pack</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelector('#tpf-design').addEventListener('change', async (e) => {
          const d = designs.find((x) => Number(x.id) === Number(e.target.value));
          if (!d) return;
          body.querySelector('#tpf-name').value = d.title;
          body.querySelector('#tpf-style').value = d.style_code;
          body.querySelector('#tpf-clr').value = `Primary ${d.primary_color}, Trim ${d.secondary_color}`;
          frontImg = await svgMarkupToPngDataUrl(renderGarmentFlatSVG(d, 'front'));
          backImg = await svgMarkupToPngDataUrl(renderGarmentFlatSVG(d, 'back'));
          toast('Loaded front & back flats from Garment Studio.');
        });

        const bomBox = body.querySelector('#tpf-bom-box');
        const renderBom = () => {
          bomBox.innerHTML = bom.map((b, i) => `
            <div class="row g-1 align-items-center">
              <div class="col-3"><input class="form-control form-control-sm" data-bi="${i}" value="${esc(b.item)}" placeholder="Item"></div>
              <div class="col-3"><input class="form-control form-control-sm" data-bm="${i}" value="${esc(b.material)}" placeholder="Material"></div>
              <div class="col-2"><input class="form-control form-control-sm" data-bp="${i}" value="${esc(b.placement)}" placeholder="Placement"></div>
              <div class="col-2"><input class="form-control form-control-sm" data-bq="${i}" value="${esc(b.qty)}" placeholder="Qty"></div>
              <div class="col-1"><input class="form-control form-control-sm" data-bc="${i}" value="${esc(b.cost)}" placeholder="Cost"></div>
              <div class="col-1"><button type="button" class="btn btn-sm btn-outline-danger w-100" data-bd="${i}">×</button></div>
            </div>
          `).join('');
          bomBox.querySelectorAll('[data-bi]').forEach((x) => x.addEventListener('input', (e) => { bom[Number(x.dataset.bi)].item = e.target.value; }));
          bomBox.querySelectorAll('[data-bm]').forEach((x) => x.addEventListener('input', (e) => { bom[Number(x.dataset.bm)].material = e.target.value; }));
          bomBox.querySelectorAll('[data-bp]').forEach((x) => x.addEventListener('input', (e) => { bom[Number(x.dataset.bp)].placement = e.target.value; }));
          bomBox.querySelectorAll('[data-bq]').forEach((x) => x.addEventListener('input', (e) => { bom[Number(x.dataset.bq)].qty = e.target.value; }));
          bomBox.querySelectorAll('[data-bc]').forEach((x) => x.addEventListener('input', (e) => { bom[Number(x.dataset.bc)].cost = e.target.value; }));
          bomBox.querySelectorAll('[data-bd]').forEach((b) => b.addEventListener('click', () => { bom.splice(Number(b.dataset.bd), 1); renderBom(); }));
        };
        renderBom();

        const specBox = body.querySelector('#tpf-spec-box');
        const renderSpecs = () => {
          specBox.innerHTML = specs.map((s, i) => `
            <div class="row g-1 align-items-center">
              <div class="col-4"><input class="form-control form-control-sm" data-sp-p="${i}" value="${esc(s.pom)}" placeholder="Point of Measure"></div>
              <div class="col"><input class="form-control form-control-sm" data-sp-xs="${i}" value="${esc(s.xs)}" placeholder="XS"></div>
              <div class="col"><input class="form-control form-control-sm" data-sp-s="${i}" value="${esc(s.s)}" placeholder="S"></div>
              <div class="col"><input class="form-control form-control-sm" data-sp-m="${i}" value="${esc(s.m)}" placeholder="M"></div>
              <div class="col"><input class="form-control form-control-sm" data-sp-l="${i}" value="${esc(s.l)}" placeholder="L"></div>
              <div class="col"><input class="form-control form-control-sm" data-sp-xl="${i}" value="${esc(s.xl)}" placeholder="XL"></div>
              <div class="col-auto"><button type="button" class="btn btn-sm btn-outline-danger" data-sp-d="${i}">×</button></div>
            </div>
          `).join('');
          ['p:pom', 'xs:xs', 's:s', 'm:m', 'l:l', 'xl:xl'].forEach((pair) => {
            const [attr, key] = pair.split(':');
            specBox.querySelectorAll(`[data-sp-${attr}]`).forEach((x) => x.addEventListener('input', (e) => { specs[Number(x.dataset['sp' + attr.charAt(0).toUpperCase() + attr.slice(1)])][key] = e.target.value; }));
          });
          specBox.querySelectorAll('[data-sp-d]').forEach((b) => b.addEventListener('click', () => { specs.splice(Number(b.dataset.spD), 1); renderSpecs(); }));
        };
        renderSpecs();

        body.querySelector('#tpf-add-bom').addEventListener('click', () => { bom.push({ item: '', material: '', placement: '', qty: '', cost: '' }); renderBom(); });
        body.querySelector('#tpf-add-spec').addEventListener('click', () => { specs.push({ pom: '', xs: '', s: '', m: '', l: '', xl: '' }); renderSpecs(); });
        body.querySelector('#tpf-cancel').addEventListener('click', closeModal);

        body.querySelector('#tp-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          payload.bom = bom.filter((b) => b.item.trim() !== '');
          payload.size_specs = specs.filter((s) => s.pom.trim() !== '');
          payload.front_image = frontImg;
          payload.back_image = backImg;
          if (tp) {
            payload.id = tp.id;
            await api.put('api/techpacks.php', payload);
            toast('Tech pack updated.');
          } else {
            await api.post('api/techpacks.php', payload);
            toast('Tech pack created.');
          }
          closeModal();
          load();
        });
      },
    });
  }

  await load();
}
