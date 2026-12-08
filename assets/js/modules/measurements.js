import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';

export async function render(container) {
  let list = [];
  let displayUnit = 'in';

  async function load() {
    const res = await api.get('api/measurements.php');
    list = res.measurements || [];
    draw();
  }

  const fmtVal = (val, rowUnit) => {
    const num = Number(val || 0);
    if (rowUnit === displayUnit) return num.toFixed(1);
    return displayUnit === 'cm' ? (num * 2.54).toFixed(1) : (num / 2.54).toFixed(1);
  };

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Body Charts, Size Standards &amp; Custom Profiles</div>
          <h1 class="fv-page-title">Measurements</h1>
        </div>
        <div class="d-flex gap-2 align-items-center">
          <div class="btn-group btn-group-sm" role="group" aria-label="Unit toggle">
            <button type="button" class="${displayUnit === 'in' ? 'fv-btn-primary' : 'fv-btn-secondary'} fv-btn-sm" id="ms-unit-in">Inches (in)</button>
            <button type="button" class="${displayUnit === 'cm' ? 'fv-btn-primary' : 'fv-btn-secondary'} fv-btn-sm" id="ms-unit-cm">Centimetres (cm)</button>
          </div>
          <button type="button" class="fv-btn-primary fv-btn-sm" id="ms-add-btn"><i data-lucide="plus"></i><span>New Measurement Profile</span></button>
        </div>
      </div>

      <div class="fv-card">
        <div class="table-responsive">
          <table class="fv-table">
            <thead>
              <tr>
                <th>Profile</th>
                <th>Size</th>
                <th>Chest / Bust (${displayUnit})</th>
                <th>Waist (${displayUnit})</th>
                <th>Hip (${displayUnit})</th>
                <th>Shoulder</th>
                <th>Sleeve</th>
                <th>Length</th>
                <th>Neck</th>
                <th>Custom Fields</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((m) => `
                <tr>
                  <td>
                    <div class="fw-semibold">${esc(m.profile_name)}</div>
                    ${Number(m.is_sample) ? '<span class="fv-badge fv-badge-sample">Sample</span>' : ''}
                  </td>
                  <td><span class="fv-badge fv-badge-gold">${esc(m.size_label)}</span></td>
                  <td>${fmtVal(m.bust, m.unit)}</td>
                  <td>${fmtVal(m.waist, m.unit)}</td>
                  <td>${fmtVal(m.hip, m.unit)}</td>
                  <td>${fmtVal(m.shoulder, m.unit)}</td>
                  <td>${fmtVal(m.sleeve_length, m.unit)}</td>
                  <td>${fmtVal(m.garment_length, m.unit)}</td>
                  <td>${fmtVal(m.neck, m.unit)}</td>
                  <td class="small fv-muted">
                    ${(m.custom_fields || []).map((cf) => `${esc(cf.label)}: ${esc(cf.value)}`).join(', ') || '—'}
                  </td>
                  <td class="text-end text-nowrap">
                    <button type="button" class="fv-btn-secondary fv-btn-sm" data-ms-edit="${m.id}">Edit</button>
                    <button type="button" class="btn btn-sm btn-outline-danger" data-ms-del="${m.id}">Delete</button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="11" class="text-center py-4 fv-muted">No measurement profiles saved.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
    renderIcons(container);

    document.getElementById('ms-unit-in')?.addEventListener('click', () => { displayUnit = 'in'; draw(); });
    document.getElementById('ms-unit-cm')?.addEventListener('click', () => { displayUnit = 'cm'; draw(); });
    document.getElementById('ms-add-btn')?.addEventListener('click', () => openMeasureModal());
    container.querySelectorAll('[data-ms-edit]').forEach((b) => b.addEventListener('click', () => {
      const m = list.find((x) => Number(x.id) === Number(b.dataset.msEdit));
      if (m) openMeasureModal(m);
    }));
    container.querySelectorAll('[data-ms-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this measurement profile?'))) return;
      await api.del('api/measurements.php?id=' + b.dataset.msDel);
      toast('Measurement profile deleted.');
      load();
    }));
  }

  function openMeasureModal(m = null) {
    const customFields = Array.isArray(m?.custom_fields) ? [...m.custom_fields] : [];
    openModal({
      title: m ? 'Edit Measurement Profile' : 'New Measurement Profile',
      wide: true,
      html: `<form id="ms-form" class="vstack gap-3">
        <div class="row g-3">
          <div class="col-md-6"><label class="form-label" for="mf-name">Profile / Client Name *</label><input class="form-control" id="mf-name" name="profile_name" required value="${esc(m?.profile_name || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="mf-size">Size Label</label><select class="form-select" id="mf-size" name="size_label">${['XS','S','M','L','XL','XXL','Custom'].map((s) => `<option value="${s}" ${s === m?.size_label ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="col-md-3"><label class="form-label" for="mf-unit">Stored Unit</label><select class="form-select" id="mf-unit" name="unit"><option value="in" ${m?.unit !== 'cm' ? 'selected' : ''}>Inches (in)</option><option value="cm" ${m?.unit === 'cm' ? 'selected' : ''}>Centimetres (cm)</option></select></div>
        </div>
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-1 border-bottom">
          <span class="small fv-muted">Quick Size Presets (in):</span>
          <div class="d-flex flex-wrap gap-1">
            <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-ms-preset="womens">Women's M</button>
            <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-ms-preset="mens">Men's M (40)</button>
            <button type="button" class="fv-btn-secondary fv-btn-sm py-0 px-2" data-ms-preset="boys">Boyswear (32)</button>
          </div>
        </div>
        <div class="row g-2">
          <div class="col-4 col-md-3"><label class="form-label" for="mf-bust">Chest / Bust</label><input type="number" step="0.1" class="form-control" id="mf-bust" name="bust" value="${esc(m?.bust ?? 36)}"></div>
          <div class="col-4 col-md-3"><label class="form-label" for="mf-waist">Waist</label><input type="number" step="0.1" class="form-control" id="mf-waist" name="waist" value="${esc(m?.waist ?? 29)}"></div>
          <div class="col-4 col-md-3"><label class="form-label" for="mf-hip">Hip</label><input type="number" step="0.1" class="form-control" id="mf-hip" name="hip" value="${esc(m?.hip ?? 39)}"></div>
          <div class="col-4 col-md-3"><label class="form-label" for="mf-shoulder">Shoulder</label><input type="number" step="0.1" class="form-control" id="mf-shoulder" name="shoulder" value="${esc(m?.shoulder ?? 14.5)}"></div>
          <div class="col-4 col-md-3"><label class="form-label" for="mf-sleeve">Sleeve Length</label><input type="number" step="0.1" class="form-control" id="mf-sleeve" name="sleeve_length" value="${esc(m?.sleeve_length ?? 18)}"></div>
          <div class="col-4 col-md-3"><label class="form-label" for="mf-len">Garment Length</label><input type="number" step="0.1" class="form-control" id="mf-len" name="garment_length" value="${esc(m?.garment_length ?? 42)}"></div>
          <div class="col-4 col-md-3"><label class="form-label" for="mf-neck">Neck</label><input type="number" step="0.1" class="form-control" id="mf-neck" name="neck" value="${esc(m?.neck ?? 14)}"></div>
        </div>

        <div class="border-top pt-2">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong class="small">Custom Measurement Fields</strong>
            <button type="button" class="fv-btn-secondary fv-btn-sm" id="mf-add-custom">+ Add Custom Field</button>
          </div>
          <div id="mf-custom-rows" class="vstack gap-2"></div>
        </div>

        <div><label class="form-label" for="mf-notes">Fit &amp; Posture Notes</label><textarea class="form-control" id="mf-notes" name="notes" rows="2">${esc(m?.notes || '')}</textarea></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="mf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Measurement</button>
        </div>
      </form>`,
      onMount: (body) => {
        const customBox = body.querySelector('#mf-custom-rows');
        const renderCustom = () => {
          customBox.innerHTML = customFields.map((cf, i) => `
            <div class="row g-2 align-items-center">
              <div class="col-6"><input class="form-control form-control-sm" data-cf-lbl="${i}" value="${esc(cf.label)}" placeholder="e.g., Armhole / Dart Point"></div>
              <div class="col-4"><input class="form-control form-control-sm" data-cf-val="${i}" value="${esc(cf.value)}" placeholder="Value"></div>
              <div class="col-2"><button type="button" class="btn btn-sm btn-outline-danger w-100" data-cf-del="${i}">×</button></div>
            </div>
          `).join('');
          customBox.querySelectorAll('[data-cf-lbl]').forEach((inp) => inp.addEventListener('input', (e) => { customFields[Number(inp.dataset.cfLbl)].label = e.target.value; }));
          customBox.querySelectorAll('[data-cf-val]').forEach((inp) => inp.addEventListener('input', (e) => { customFields[Number(inp.dataset.cfVal)].value = e.target.value; }));
          customBox.querySelectorAll('[data-cf-del]').forEach((b) => b.addEventListener('click', () => { customFields.splice(Number(b.dataset.cfDel), 1); renderCustom(); }));
        };
        renderCustom();

        const presets = {
          womens: { bust: 36, waist: 29, hip: 39, shoulder: 14.5, sleeve: 18, len: 42, neck: 14 },
          mens:   { bust: 40, waist: 34, hip: 40, shoulder: 18, sleeve: 24.5, len: 30, neck: 15.5 },
          boys:   { bust: 32, waist: 27, hip: 33, shoulder: 14.5, sleeve: 20, len: 24, neck: 13.5 },
        };
        body.querySelectorAll('[data-ms-preset]').forEach((btn) => btn.addEventListener('click', () => {
          const p = presets[btn.dataset.msPreset];
          if (!p) return;
          body.querySelector('#mf-unit').value = 'in';
          body.querySelector('#mf-bust').value = p.bust;
          body.querySelector('#mf-waist').value = p.waist;
          body.querySelector('#mf-hip').value = p.hip;
          body.querySelector('#mf-shoulder').value = p.shoulder;
          body.querySelector('#mf-sleeve').value = p.sleeve;
          body.querySelector('#mf-len').value = p.len;
          body.querySelector('#mf-neck').value = p.neck;
        }));

        body.querySelector('#mf-add-custom').addEventListener('click', () => {
          customFields.push({ label: '', value: '' });
          renderCustom();
        });
        body.querySelector('#mf-cancel').addEventListener('click', closeModal);
        body.querySelector('#ms-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          payload.custom_fields = customFields.filter((c) => c.label.trim() !== '');
          if (m) {
            payload.id = m.id;
            await api.put('api/measurements.php', payload);
            toast('Measurement updated.');
          } else {
            await api.post('api/measurements.php', payload);
            toast('Measurement saved.');
          }
          closeModal();
          load();
        });
      },
    });
  }

  await load();
}
