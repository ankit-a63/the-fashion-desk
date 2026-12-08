import { api, confirmDelete, esc, openModal, closeModal, renderIcons, toast } from '../core/api.js';
import { navigate, refreshNotifications } from '../core/router.js';

export async function render(container) {
  let data = null;
  try {
    data = await api.get('api/dashboard.php');
  } catch (err) {
    container.innerHTML = `<div class="fv-card p-4 border-danger">
      <h1 class="fv-serif h3">Dashboard Unavailable</h1>
      <p class="mb-2">${esc(err.message)}</p>
      <a href="setup.php" class="fv-btn-secondary fv-btn-sm">Check Database Setup</a>
    </div>`;
    return;
  }

  const profile = data.profile || { full_name: 'Deepanshi', profession: 'Fashion Designing Student', institution: 'Government Polytechnic Bansdeeh Ballia', batch: '2024–2027' };
  const c = data.counts || {};
  const tasks = data.tasks || [];
  const collections = data.collections || [];
  const designs = data.designs || [];
  const illustrations = data.illustrations || [];
  const activity = data.activity || [];

  container.innerHTML = `
    <!-- Personalized Welcome Banner -->
    <section class="fv-card p-4 mb-4" style="border-left: 3px solid var(--fv-gold-bright);">
      <div class="row align-items-center g-3">
        <div class="col-lg-8">
          <div class="fv-eyebrow">Atelier Overview · ${esc(profile.institution)} · Batch ${esc(profile.batch)}</div>
          <h1 class="fv-page-title mt-1">Welcome back, ${esc(profile.full_name)}</h1>
          <p class="fv-muted mb-1 mt-1">Your personal digital fashion studio. Track collections, sketch on croquis, build garment &amp; jewellery designs, and manage production records from one workspace.</p>
          <div class="small fst-italic" style="color:var(--fv-rose); font-family:var(--fv-font-serif); font-size:0.98rem;">
            Bespoke studio crafted specially for ${esc(profile.full_name)} — a truly special designer · Designed &amp; Developed by AD
          </div>
        </div>
        <div class="col-lg-4 d-flex flex-wrap justify-content-lg-end gap-2">
          <button type="button" class="fv-btn-primary fv-btn-sm" data-dash-go="illustrations"><i data-lucide="pen-tool"></i><span>New Illustration</span></button>
          <button type="button" class="fv-btn-secondary fv-btn-sm" data-dash-go="garments"><i data-lucide="shirt"></i><span>New Garment</span></button>
          <button type="button" class="fv-btn-secondary fv-btn-sm" data-dash-go="jewellery"><i data-lucide="gem"></i><span>New Jewellery</span></button>
          <button type="button" class="fv-btn-secondary fv-btn-sm" id="dash-add-task-btn"><i data-lucide="plus"></i><span>Add Task</span></button>
        </div>
      </div>
    </section>

    <!-- Real Database Summary Tiles -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-4 col-xl-2">
        <div class="fv-stat-tile"><div><div class="fv-stat-num">${c.collections ?? 0}</div><div class="fv-stat-label">Collections</div></div><i data-lucide="folder-kanban" class="fv-muted"></i></div>
      </div>
      <div class="col-6 col-md-4 col-xl-2">
        <div class="fv-stat-tile"><div><div class="fv-stat-num">${c.designs ?? 0}</div><div class="fv-stat-label">Garment Flats</div></div><i data-lucide="shirt" class="fv-muted"></i></div>
      </div>
      <div class="col-6 col-md-4 col-xl-2">
        <div class="fv-stat-tile"><div><div class="fv-stat-num">${c.illustrations ?? 0}</div><div class="fv-stat-label">Illustrations</div></div><i data-lucide="pen-tool" class="fv-muted"></i></div>
      </div>
      <div class="col-6 col-md-4 col-xl-2">
        <div class="fv-stat-tile"><div><div class="fv-stat-num">${c.fabrics ?? 0}</div><div class="fv-stat-label">Fabrics</div></div><i data-lucide="layers" class="fv-muted"></i></div>
      </div>
      <div class="col-6 col-md-4 col-xl-2">
        <div class="fv-stat-tile"><div><div class="fv-stat-num">${c.jewellery ?? 0}</div><div class="fv-stat-label">Jewellery</div></div><i data-lucide="gem" class="fv-muted"></i></div>
      </div>
      <div class="col-6 col-md-4 col-xl-2">
        <div class="fv-stat-tile"><div><div class="fv-stat-num">${c.pending_tasks ?? 0}</div><div class="fv-stat-label">Open Tasks</div></div><i data-lucide="check-square" class="fv-muted"></i></div>
      </div>
    </div>

    <div class="row g-4">
      <!-- Left Column: Recent Design Projects & Active Collections -->
      <div class="col-lg-7 vstack gap-4">
        <section class="fv-card">
          <div class="fv-card-header">
            <h2 class="fv-serif h4 mb-0">Recent Garment Design Projects</h2>
            <button type="button" class="fv-btn-secondary fv-btn-sm" data-dash-go="garments">Open Studio</button>
          </div>
          <div class="fv-card-body p-0">
            ${designs.length ? `
              <div class="table-responsive">
                <table class="fv-table">
                  <thead><tr><th>Style</th><th>Title</th><th>Category</th><th>Status</th></tr></thead>
                  <tbody>
                    ${designs.map((d) => `
                      <tr>
                        <td><span class="fw-semibold">${esc(d.style_code)}</span></td>
                        <td>
                          <span class="fv-swatch me-2" style="width:12px;height:12px;background:${esc(d.primary_color)};vertical-align:middle;"></span>
                          ${esc(d.title)}
                          ${Number(d.is_sample) ? '<span class="fv-badge fv-badge-sample ms-1">Sample</span>' : ''}
                        </td>
                        <td>${esc(d.category)}</td>
                        <td><span class="fv-badge ${d.status === 'Finalized' ? 'fv-badge-success' : 'fv-badge-gold'}">${esc(d.status)}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<div class="p-4 fv-muted small">No garment designs yet.</div>'}
          </div>
        </section>

        <section class="fv-card">
          <div class="fv-card-header">
            <h2 class="fv-serif h4 mb-0">Active Collections</h2>
            <button type="button" class="fv-btn-secondary fv-btn-sm" data-dash-go="collections">Manage All</button>
          </div>
          <div class="fv-card-body">
            <div class="row g-3">
              ${collections.map((col) => `
                <div class="col-md-6">
                  <div class="p-3 border rounded-1 h-100" style="background:var(--fv-surface-alt);">
                    <div class="d-flex justify-content-between align-items-start gap-2">
                      <strong class="small">${esc(col.title)}</strong>
                      <span class="fv-badge fv-badge-rose">${esc(col.status)}</span>
                    </div>
                    <div class="fv-muted mt-1" style="font-size:0.78rem;">${esc(col.season)} ${esc(col.year)} · ${esc(col.category)}</div>
                  </div>
                </div>
              `).join('') || '<div class="col-12 fv-muted small">No collections created yet.</div>'}
            </div>
          </div>
        </section>

        <section class="fv-card">
          <div class="fv-card-header">
            <h2 class="fv-serif h4 mb-0">Recently Edited Illustrations</h2>
            <button type="button" class="fv-btn-secondary fv-btn-sm" data-dash-go="illustrations">Open Canvas</button>
          </div>
          <div class="fv-card-body">
            ${illustrations.length ? `
              <div class="row g-3">
                ${illustrations.map((ill) => `
                  <div class="col-sm-4">
                    <div class="border rounded-1 p-2 text-center" style="background:var(--fv-surface-alt);">
                      ${ill.thumbnail_path ? `<img src="${esc(ill.thumbnail_path)}" alt="${esc(ill.title)}" style="height:110px;object-fit:contain;max-width:100%;">` : '<div class="py-4 fv-muted small">Sketch Saved</div>'}
                      <div class="small fw-semibold text-truncate mt-2">${esc(ill.title)}</div>
                      <div class="fv-muted" style="font-size:0.72rem;">${esc(ill.category)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : '<div class="fv-muted small">No saved illustrations yet. Open Fashion Illustration Studio to create your first croquis sketch.</div>'}
          </div>
        </section>
      </div>

      <!-- Right Column: Pending Tasks, Deadlines & Recent Activity -->
      <div class="col-lg-5 vstack gap-4">
        <section class="fv-card">
          <div class="fv-card-header">
            <h2 class="fv-serif h4 mb-0">Pending Tasks &amp; Deadlines</h2>
            <button type="button" class="fv-btn-primary fv-btn-sm" id="dash-add-task-btn-2">+ Add</button>
          </div>
          <div class="fv-card-body p-0">
            <div class="list-group list-group-flush" id="dash-task-list">
              ${tasks.length ? tasks.map((t) => `
                <div class="list-group-item d-flex align-items-start justify-content-between gap-2">
                  <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="task-${t.id}" data-toggle-task="${t.id}" ${t.status === 'Completed' ? 'checked' : ''}>
                    <label class="form-check-label small ${t.status === 'Completed' ? 'text-decoration-line-through fv-muted' : 'fw-semibold'}" for="task-${t.id}">
                      ${esc(t.title)}
                    </label>
                    <div class="fv-muted" style="font-size:0.74rem;">
                      <span class="fv-badge ${t.task_type === 'deadline' ? 'fv-badge-rose' : ''}">${esc(t.task_type)}</span>
                      ${t.due_date ? ' · Due ' + esc(t.due_date) : ''} · ${esc(t.priority)}
                    </div>
                  </div>
                  <button type="button" class="btn btn-sm text-danger p-1" data-del-task="${t.id}" aria-label="Delete task">×</button>
                </div>
              `).join('') : '<div class="p-3 small fv-muted">No pending tasks or deadlines.</div>'}
            </div>
          </div>
        </section>

        <section class="fv-card">
          <div class="fv-card-header">
            <h2 class="fv-serif h4 mb-0">Recent Studio Activity</h2>
          </div>
          <div class="fv-card-body p-0">
            <ul class="list-group list-group-flush small">
              ${activity.map((a) => `
                <li class="list-group-item">
                  <div class="d-flex justify-content-between">
                    <strong>${esc(a.title)}</strong>
                    <span class="fv-badge">${esc(a.module)}</span>
                  </div>
                  ${a.details ? `<div class="fv-muted" style="font-size:0.76rem;">${esc(a.details)}</div>` : ''}
                </li>
              `).join('') || '<li class="list-group-item fv-muted">No activity recorded yet.</li>'}
            </ul>
          </div>
        </section>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-dash-go]').forEach((b) => {
    b.addEventListener('click', () => navigate(b.dataset.dashGo));
  });

  const openTaskModal = () => {
    openModal({
      title: 'Add Studio Task or Deadline',
      html: `<form id="dash-task-form" class="vstack gap-3">
        <div><label class="form-label" for="dt-title">Title *</label><input class="form-control" id="dt-title" name="title" required></div>
        <div class="row g-2">
          <div class="col-4"><label class="form-label" for="dt-type">Type</label><select class="form-select" id="dt-type" name="task_type"><option value="task">Task</option><option value="deadline">Deadline</option></select></div>
          <div class="col-4"><label class="form-label" for="dt-pri">Priority</label><select class="form-select" id="dt-pri" name="priority"><option value="High">High</option><option value="Medium" selected>Medium</option><option value="Low">Low</option></select></div>
          <div class="col-4"><label class="form-label" for="dt-due">Due Date</label><input type="date" class="form-control" id="dt-due" name="due_date"></div>
        </div>
        <div><label class="form-label" for="dt-mod">Module</label><input class="form-control" id="dt-mod" name="module" value="Studio"></div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="fv-btn-secondary" id="dt-cancel">Cancel</button>
          <button type="submit" class="fv-btn-primary">Save</button>
        </div>
      </form>`,
      onMount: (body) => {
        body.querySelector('#dt-cancel').addEventListener('click', closeModal);
        body.querySelector('#dash-task-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          await api.post('api/dashboard.php', Object.fromEntries(new FormData(e.target).entries()));
          closeModal();
          toast('Task added.');
          refreshNotifications();
          render(container);
        });
      },
    });
  };

  document.getElementById('dash-add-task-btn')?.addEventListener('click', openTaskModal);
  document.getElementById('dash-add-task-btn-2')?.addEventListener('click', openTaskModal);

  container.querySelectorAll('[data-toggle-task]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      const status = cb.checked ? 'Completed' : 'Pending';
      await api.put('api/dashboard.php', { id: Number(cb.dataset.toggleTask), status });
      refreshNotifications();
      render(container);
    });
  });

  container.querySelectorAll('[data-del-task]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this task?'))) return;
      await api.del('api/dashboard.php?id=' + btn.dataset.delTask);
      refreshNotifications();
      render(container);
    });
  });
}
