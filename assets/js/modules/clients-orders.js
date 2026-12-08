import { api, confirmDelete, esc, formatCurrency, openModal, closeModal, renderIcons, toast } from '../core/api.js';
import { exportInvoicePDF } from '../core/pdf-export.js';

export async function render(container) {
  let clients = [];
  let orders = [];
  let measurements = [];
  let profile = {};

  async function load() {
    const [cRes, mRes, pRes] = await Promise.all([
      api.get('api/clients.php'),
      api.get('api/measurements.php'),
      api.get('api/profile.php'),
    ]);
    clients = cRes.clients || [];
    orders = cRes.orders || [];
    measurements = mRes.measurements || [];
    profile = pRes.profile || {};
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Personal Atelier Client Profiles, Bespoke Orders &amp; Invoices</div>
          <h1 class="fv-page-title">Client &amp; Orders</h1>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="fv-btn-secondary fv-btn-sm" id="co-add-client"><i data-lucide="user-plus"></i><span>Add Client</span></button>
          <button type="button" class="fv-btn-primary fv-btn-sm" id="co-add-order"><i data-lucide="plus"></i><span>Create Order</span></button>
        </div>
      </div>

      <div class="row g-4">
        <!-- Clients Directory -->
        <div class="col-lg-5">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Client Profiles (${clients.length})</h2></div>
            <div class="fv-card-body p-0">
              <div class="list-group list-group-flush">
                ${clients.length ? clients.map((cl) => {
                  const clOrders = orders.filter((o) => Number(o.client_id) === Number(cl.id));
                  return `
                    <div class="list-group-item">
                      <div class="d-flex justify-content-between align-items-start">
                        <div>
                          <div class="fw-semibold">${esc(cl.full_name)}</div>
                          <div class="small fv-muted">${esc(cl.phone || 'No phone')} ${cl.email ? '· ' + esc(cl.email) : ''}</div>
                          <div class="small fv-muted">Measurements: ${esc(cl.measurement_name || 'Not linked')} · Orders: ${clOrders.length}</div>
                        </div>
                        <div class="d-flex gap-1">
                          <button type="button" class="fv-btn-secondary fv-btn-sm" data-cl-edit="${cl.id}">Edit</button>
                          <button type="button" class="btn btn-sm btn-outline-danger" data-cl-del="${cl.id}">×</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('') : '<div class="p-4 small fv-muted">No client profiles added yet. Add a client to record custom measurements and orders.</div>'}
              </div>
            </div>
          </section>
        </div>

        <!-- Orders & Invoices -->
        <div class="col-lg-7">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Custom Orders &amp; Payments (${orders.length})</h2></div>
            <div class="fv-card-body p-0">
              <div class="table-responsive">
                <table class="fv-table">
                  <thead><tr><th>Order</th><th>Client</th><th>Status</th><th>Delivery</th><th>Payment</th><th class="text-end">Actions</th></tr></thead>
                  <tbody>
                    ${orders.length ? orders.map((o) => `
                      <tr>
                        <td>
                          <div class="fw-semibold small">${esc(o.order_number)}</div>
                          <div class="small">${esc(o.title)}</div>
                        </td>
                        <td class="small">${esc(o.client_name)}</td>
                        <td><span class="fv-badge fv-badge-gold">${esc(o.order_status)}</span></td>
                        <td class="small">${esc(o.delivery_date || 'TBD')}</td>
                        <td class="small">
                          <div>${formatCurrency(o.total_amount)}</div>
                          <span class="fv-badge ${o.payment_status === 'Paid' ? 'fv-badge-success' : 'fv-badge-rose'}">${esc(o.payment_status)} (Bal: ${formatCurrency(o.balance_due)})</span>
                        </td>
                        <td class="text-end text-nowrap">
                          <button type="button" class="fv-btn-rose fv-btn-sm" data-or-inv="${o.id}">Invoice PDF</button>
                          <button type="button" class="fv-btn-secondary fv-btn-sm" data-or-edit="${o.id}">Edit</button>
                          <button type="button" class="btn btn-sm btn-outline-danger" data-or-del="${o.id}">×</button>
                        </td>
                      </tr>
                    `).join('') : '<tr><td colspan="6" class="text-center py-4 fv-muted">No orders recorded yet.</td></tr>'}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
    renderIcons(container);

    document.getElementById('co-add-client')?.addEventListener('click', () => openClientModal());
    document.getElementById('co-add-order')?.addEventListener('click', () => {
      if (!clients.length) return toast('Please add a client profile first.', 'error');
      openOrderModal();
    });

    container.querySelectorAll('[data-cl-edit]').forEach((b) => b.addEventListener('click', () => {
      const c = clients.find((x) => Number(x.id) === Number(b.dataset.clEdit));
      if (c) openClientModal(c);
    }));
    container.querySelectorAll('[data-cl-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this client and their linked orders?'))) return;
      await api.del('api/clients.php?id=' + b.dataset.clDel);
      toast('Client deleted.');
      load();
    }));

    container.querySelectorAll('[data-or-edit]').forEach((b) => b.addEventListener('click', () => {
      const o = orders.find((x) => Number(x.id) === Number(b.dataset.orEdit));
      if (o) openOrderModal(o);
    }));
    container.querySelectorAll('[data-or-inv]').forEach((b) => b.addEventListener('click', () => {
      const o = orders.find((x) => Number(x.id) === Number(b.dataset.orInv));
      if (o) exportInvoicePDF(o, profile);
    }));
    container.querySelectorAll('[data-or-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this order?'))) return;
      await api.del('api/clients.php?entity=order&id=' + b.dataset.orDel);
      toast('Order deleted.');
      load();
    }));
  }

  function openClientModal(cl = null) {
    openModal({
      title: cl ? 'Edit Client Profile' : 'Add Client Profile',
      html: `<form id="cl-form" class="vstack gap-3">
        <div><label class="form-label" for="clf-name">Full Name *</label><input class="form-control" id="clf-name" name="full_name" required value="${esc(cl?.full_name || '')}"></div>
        <div class="row g-2">
          <div class="col-6"><label class="form-label" for="clf-phone">Phone</label><input class="form-control" id="clf-phone" name="phone" value="${esc(cl?.phone || '')}"></div>
          <div class="col-6"><label class="form-label" for="clf-email">Email</label><input type="email" class="form-control" id="clf-email" name="email" value="${esc(cl?.email || '')}"></div>
        </div>
        <div>
          <label class="form-label" for="clf-meas">Linked Measurement Profile</label>
          <select class="form-select" id="clf-meas" name="measurement_id">
            <option value="">— None —</option>
            ${measurements.map((m) => `<option value="${m.id}" ${Number(m.id) === Number(cl?.measurement_id) ? 'selected' : ''}>${esc(m.profile_name)} (${esc(m.size_label)})</option>`).join('')}
          </select>
        </div>
        <div><label class="form-label" for="clf-addr">Address</label><textarea class="form-control" id="clf-addr" name="address" rows="2">${esc(cl?.address || '')}</textarea></div>
        <div><label class="form-label" for="clf-notes">Preference &amp; Fit Notes</label><textarea class="form-control" id="clf-notes" name="notes" rows="2">${esc(cl?.notes || '')}</textarea></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="clf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Client</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelector('#clf-cancel').addEventListener('click', closeModal);
        body.querySelector('#cl-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          if (cl) { payload.id = cl.id; await api.put('api/clients.php', payload); toast('Client updated.'); }
          else { await api.post('api/clients.php', payload); toast('Client added.'); }
          closeModal();
          load();
        });
      },
    });
  }

  function openOrderModal(o = null) {
    openModal({
      title: o ? `Edit Order ${o.order_number}` : 'Create Custom Order',
      wide: true,
      html: `<form id="or-form" class="vstack gap-3">
        <div class="row g-2">
          <div class="col-md-5">
            <label class="form-label" for="orf-client">Client *</label>
            <select class="form-select" id="orf-client" name="client_id" required>
              ${clients.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(o?.client_id) ? 'selected' : ''}>${esc(c.full_name)}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-4"><label class="form-label" for="orf-title">Garment / Order Title *</label><input class="form-control" id="orf-title" name="title" required value="${esc(o?.title || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="orf-no">Order No.</label><input class="form-control" id="orf-no" name="order_number" value="${esc(o?.order_number || 'ORD-' + Date.now().toString().slice(-5))}"></div>
        </div>
        <div class="row g-2">
          <div class="col-md-3">
            <label class="form-label" for="orf-status">Order Status</label>
            <select class="form-select" id="orf-status" name="order_status">
              ${['Inquiry','Design Confirmed','In Sampling','In Stitching','Fitting','Ready','Delivered'].map((st) => `<option value="${st}" ${st === o?.order_status ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3"><label class="form-label" for="orf-due">Delivery Date</label><input type="date" class="form-control" id="orf-due" name="delivery_date" value="${esc(o?.delivery_date || '')}"></div>
          <div class="col-md-3"><label class="form-label" for="orf-tot">Total Amount (INR)</label><input type="number" step="0.01" class="form-control" id="orf-tot" name="total_amount" value="${esc(o?.total_amount ?? 0)}"></div>
          <div class="col-md-3"><label class="form-label" for="orf-adv">Advance Paid (INR)</label><input type="number" step="0.01" class="form-control" id="orf-adv" name="advance_paid" value="${esc(o?.advance_paid ?? 0)}"></div>
        </div>
        <div><label class="form-label" for="orf-req">Custom Design Request Details</label><textarea class="form-control" id="orf-req" name="custom_request" rows="2">${esc(o?.custom_request || '')}</textarea></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="orf-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save Order</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelector('#orf-cancel').addEventListener('click', closeModal);
        body.querySelector('#or-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          payload.entity = 'order';
          if (o) { payload.id = o.id; await api.put('api/clients.php', payload); toast('Order updated.'); }
          else { await api.post('api/clients.php', payload); toast('Order created.'); }
          closeModal();
          load();
        });
      },
    });
  }

  await load();
}
