import { api, confirmDelete, esc, formatCurrency, renderIcons, toast } from '../core/api.js';
import { exportCostingPDF } from '../core/pdf-export.js';

export async function render(container) {
  let sheets = [];
  let profile = {};
  let editingId = null;

  async function load() {
    const [cRes, pRes] = await Promise.all([api.get('api/costing.php'), api.get('api/profile.php')]);
    sheets = cRes.costings || [];
    profile = pRes.profile || {};
    draw();
  }

  function calcFromInputs() {
    const val = (id) => Math.max(0, Number(document.getElementById(id)?.value || 0));
    const meters = val('cs-meters');
    const rate = val('cs-rate');
    const fabricCost = meters * rate;
    const total = fabricCost + val('cs-stitch') + val('cs-emb') + val('cs-labour') + val('cs-acc') + val('cs-pack') + val('cs-over');
    const selling = val('cs-sell');
    const profit = selling - total;
    const margin = selling > 0 ? (profit / selling) * 100 : 0;

    document.getElementById('cs-fabric-calc').textContent = formatCurrency(fabricCost);
    document.getElementById('cs-total-calc').textContent = formatCurrency(total);
    document.getElementById('cs-profit-calc').textContent = formatCurrency(profit);
    document.getElementById('cs-margin-calc').textContent = margin.toFixed(2) + '%';
    return { fabricCost, total, profit, margin };
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Garment Cost Breakdown, Margin &amp; Pricing Calculator</div>
          <h1 class="fv-page-title">Costing &amp; Budget</h1>
        </div>
        <button type="button" class="fv-btn-secondary fv-btn-sm" id="cs-reset-btn">New Blank Sheet</button>
      </div>

      <div class="row g-4">
        <!-- Calculator Form -->
        <div class="col-lg-6">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">${editingId ? 'Edit Costing Sheet' : 'Garment Costing Calculator'}</h2></div>
            <div class="fv-card-body">
              <form id="cs-form" class="vstack gap-3">
                <div class="row g-2">
                  <div class="col-8"><label class="form-label mb-1" for="cs-title">Costing Title *</label><input class="form-control form-control-sm" id="cs-title" required placeholder="e.g., Festive Anarkali Costing"></div>
                  <div class="col-4"><label class="form-label mb-1" for="cs-style">Style No.</label><input class="form-control form-control-sm" id="cs-style" placeholder="FV-001"></div>
                </div>

                <div class="p-2 border rounded-1" style="background:var(--fv-surface-alt);">
                  <div class="row g-2 align-items-end">
                    <div class="col-4"><label class="form-label mb-1" for="cs-meters">Fabric (Metres)</label><input type="number" step="0.05" min="0" class="form-control form-control-sm cs-num" id="cs-meters" value="3.0"></div>
                    <div class="col-4"><label class="form-label mb-1" for="cs-rate">Rate / Metre (INR)</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-rate" value="450"></div>
                    <div class="col-4 text-end"><div class="small fv-muted">Fabric Cost</div><strong id="cs-fabric-calc">₹1,350.00</strong></div>
                  </div>
                </div>

                <div class="row g-2">
                  <div class="col-6 col-md-4"><label class="form-label mb-1" for="cs-stitch">Stitching Cost</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-stitch" value="550"></div>
                  <div class="col-6 col-md-4"><label class="form-label mb-1" for="cs-emb">Embroidery Cost</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-emb" value="400"></div>
                  <div class="col-6 col-md-4"><label class="form-label mb-1" for="cs-labour">Labour Cost</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-labour" value="250"></div>
                  <div class="col-6 col-md-4"><label class="form-label mb-1" for="cs-acc">Accessories / Trims</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-acc" value="180"></div>
                  <div class="col-6 col-md-4"><label class="form-label mb-1" for="cs-pack">Packaging</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-pack" value="80"></div>
                  <div class="col-6 col-md-4"><label class="form-label mb-1" for="cs-over">Overheads</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-over" value="100"></div>
                </div>

                <div class="row g-2 align-items-end border-top pt-2">
                  <div class="col-md-5"><label class="form-label mb-1" for="cs-sell">Proposed Selling Price (INR)</label><input type="number" step="1" min="0" class="form-control form-control-sm cs-num" id="cs-sell" value="4500"></div>
                  <div class="col-md-7">
                    <div class="d-flex justify-content-between small"><span>Total Production Cost:</span><strong id="cs-total-calc">₹0.00</strong></div>
                    <div class="d-flex justify-content-between small"><span>Net Profit:</span><strong id="cs-profit-calc" class="text-success">₹0.00</strong></div>
                    <div class="d-flex justify-content-between small"><span>Profit Margin:</span><strong id="cs-margin-calc">0.00%</strong></div>
                  </div>
                </div>

                <div><label class="form-label mb-1" for="cs-notes">Notes</label><textarea class="form-control form-control-sm" id="cs-notes" rows="2"></textarea></div>

                <div class="d-flex justify-content-end gap-2">
                  <button type="submit" class="fv-btn-primary fv-btn-sm"><i data-lucide="save"></i><span>${editingId ? 'Update Sheet' : 'Save Costing Sheet'}</span></button>
                </div>
              </form>
            </div>
          </section>
        </div>

        <!-- Saved Costings -->
        <div class="col-lg-6">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Saved Costing Sheets (${sheets.length})</h2></div>
            <div class="fv-card-body p-0">
              <div class="table-responsive">
                <table class="fv-table">
                  <thead><tr><th>Title</th><th>Total Cost</th><th>Selling</th><th>Margin</th><th class="text-end">Actions</th></tr></thead>
                  <tbody>
                    ${sheets.map((s) => `
                      <tr>
                        <td>
                          <div class="fw-semibold small">${esc(s.title)}</div>
                          <div class="fv-muted" style="font-size:0.74rem;">${esc(s.style_number || '—')} ${Number(s.is_sample) ? '· Sample' : ''}</div>
                        </td>
                        <td>${formatCurrency(s.total_cost)}</td>
                        <td>${formatCurrency(s.selling_price)}</td>
                        <td><span class="fv-badge fv-badge-gold">${Number(s.margin_percent).toFixed(1)}%</span></td>
                        <td class="text-end text-nowrap">
                          <button type="button" class="fv-btn-rose fv-btn-sm" data-cs-pdf="${s.id}">PDF</button>
                          <button type="button" class="fv-btn-secondary fv-btn-sm" data-cs-edit="${s.id}">Load</button>
                          <button type="button" class="btn btn-sm btn-outline-danger" data-cs-del="${s.id}">×</button>
                        </td>
                      </tr>
                    `).join('') || '<tr><td colspan="5" class="text-center py-4 fv-muted">No saved costing sheets.</td></tr>'}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
    renderIcons(container);
    calcFromInputs();

    container.querySelectorAll('.cs-num').forEach((inp) => inp.addEventListener('input', calcFromInputs));

    document.getElementById('cs-reset-btn')?.addEventListener('click', () => {
      editingId = null;
      draw();
    });

    document.getElementById('cs-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        id: editingId,
        title: document.getElementById('cs-title').value,
        style_number: document.getElementById('cs-style').value,
        fabric_meters: document.getElementById('cs-meters').value,
        fabric_rate: document.getElementById('cs-rate').value,
        stitching_cost: document.getElementById('cs-stitch').value,
        embroidery_cost: document.getElementById('cs-emb').value,
        labour_cost: document.getElementById('cs-labour').value,
        accessories_cost: document.getElementById('cs-acc').value,
        packaging_cost: document.getElementById('cs-pack').value,
        overhead_cost: document.getElementById('cs-over').value,
        selling_price: document.getElementById('cs-sell').value,
        notes: document.getElementById('cs-notes').value,
      };
      if (editingId) {
        await api.put('api/costing.php', payload);
        toast('Costing sheet updated.');
      } else {
        await api.post('api/costing.php', payload);
        toast('Costing sheet saved.');
      }
      editingId = null;
      load();
    });

    container.querySelectorAll('[data-cs-edit]').forEach((b) => b.addEventListener('click', () => {
      const s = sheets.find((x) => Number(x.id) === Number(b.dataset.csEdit));
      if (!s) return;
      editingId = s.id;
      draw();
      document.getElementById('cs-title').value = s.title;
      document.getElementById('cs-style').value = s.style_number || '';
      document.getElementById('cs-meters').value = s.fabric_meters;
      document.getElementById('cs-rate').value = s.fabric_rate;
      document.getElementById('cs-stitch').value = s.stitching_cost;
      document.getElementById('cs-emb').value = s.embroidery_cost;
      document.getElementById('cs-labour').value = s.labour_cost;
      document.getElementById('cs-acc').value = s.accessories_cost;
      document.getElementById('cs-pack').value = s.packaging_cost;
      document.getElementById('cs-over').value = s.overhead_cost;
      document.getElementById('cs-sell').value = s.selling_price;
      document.getElementById('cs-notes').value = s.notes || '';
      calcFromInputs();
    }));

    container.querySelectorAll('[data-cs-pdf]').forEach((b) => b.addEventListener('click', () => {
      const s = sheets.find((x) => Number(x.id) === Number(b.dataset.csPdf));
      if (s) exportCostingPDF(s, profile);
    }));

    container.querySelectorAll('[data-cs-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this costing sheet?'))) return;
      await api.del('api/costing.php?id=' + b.dataset.csDel);
      toast('Costing sheet deleted.');
      load();
    }));
  }

  await load();
}
