import { api, confirmDelete, esc, renderIcons, toast } from '../core/api.js';
import { syncDesignerNameUI } from '../core/router.js';

export async function render(container) {
  let profile = {};
  let files = [];

  async function load() {
    const [pRes, fRes] = await Promise.all([api.get('api/profile.php'), api.get('api/backup.php?action=files')]);
    profile = pRes.profile || {};
    files = fRes.files || [];
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Designer Profile, Workspace Backup &amp; File Management</div>
          <h1 class="fv-page-title">Settings &amp; Data Management</h1>
        </div>
      </div>

      <div class="row g-4">
        <!-- Editable Designer Profile -->
        <div class="col-lg-6">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Designer Profile (Editable)</h2></div>
            <div class="fv-card-body">
              <form id="st-profile-form" class="vstack gap-3">
                <div class="d-flex align-items-center gap-3">
                  <div class="border d-flex align-items-center justify-content-center" style="width:76px;height:76px;background:var(--fv-surface-alt);overflow:hidden;">
                    ${profile.avatar_path ? `<img src="${esc(profile.avatar_path)}" alt="Designer photo" style="width:100%;height:100%;object-fit:cover;">` : '<span class="small fv-muted">No Photo</span>'}
                  </div>
                  <div class="flex-grow-1">
                    <label class="form-label mb-1" for="st-avatar">Upload Profile Photo (Optional)</label>
                    <input type="file" class="form-control form-control-sm" id="st-avatar" accept="image/*">
                  </div>
                </div>

                <div class="row g-2">
                  <div class="col-md-6"><label class="form-label mb-1" for="st-name">Designer Name *</label><input class="form-control form-control-sm" id="st-name" name="full_name" required value="${esc(profile.full_name || 'Deepanshi')}"></div>
                  <div class="col-md-6"><label class="form-label mb-1" for="st-prof">Profession</label><input class="form-control form-control-sm" id="st-prof" name="profession" value="${esc(profile.profession || 'Fashion Designing Student')}"></div>
                </div>
                <div class="row g-2">
                  <div class="col-md-8"><label class="form-label mb-1" for="st-inst">Institution</label><input class="form-control form-control-sm" id="st-inst" name="institution" value="${esc(profile.institution || 'Government Polytechnic Bansdeeh Ballia')}"></div>
                  <div class="col-md-4"><label class="form-label mb-1" for="st-batch">Batch</label><input class="form-control form-control-sm" id="st-batch" name="batch" value="${esc(profile.batch || '2024–2027')}"></div>
                </div>
                <div class="row g-2">
                  <div class="col-md-6"><label class="form-label mb-1" for="st-email">Email (Optional)</label><input type="email" class="form-control form-control-sm" id="st-email" name="email" value="${esc(profile.email || '')}" placeholder="Enter your email"></div>
                  <div class="col-md-6"><label class="form-label mb-1" for="st-phone">Contact Number (Optional)</label><input class="form-control form-control-sm" id="st-phone" name="phone" value="${esc(profile.phone || '')}" placeholder="Enter contact"></div>
                </div>
                <div class="row g-2">
                  <div class="col-md-6"><label class="form-label mb-1" for="st-loc">City / Location</label><input class="form-control form-control-sm" id="st-loc" name="location" value="${esc(profile.location || '')}"></div>
                  <div class="col-md-6"><label class="form-label mb-1" for="st-spec">Design Specialization</label><input class="form-control form-control-sm" id="st-spec" name="specialization" value="${esc(profile.specialization || '')}" placeholder="e.g., Ethnic Couture, Pattern Drafting"></div>
                </div>
                <div><label class="form-label mb-1" for="st-bio">Personal Biography (Optional)</label><textarea class="form-control form-control-sm" id="st-bio" name="bio" rows="2" placeholder="Write your own artist statement...">${esc(profile.bio || '')}</textarea></div>
                <div><label class="form-label mb-1" for="st-awards">Achievements &amp; Exhibitions (Optional)</label><textarea class="form-control form-control-sm" id="st-awards" name="awards" rows="2" placeholder="Add your real academic milestones or awards...">${esc(profile.awards || '')}</textarea></div>

                <div class="d-flex justify-content-end">
                  <button type="submit" class="fv-btn-primary fv-btn-sm"><i data-lucide="save"></i><span>Save Profile</span></button>
                </div>
              </form>
            </div>
          </section>
        </div>

        <!-- Backup, Passcode, Import & File Manager -->
        <div class="col-lg-6 vstack gap-4">
          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Studio Security &amp; Passcode</h2></div>
            <div class="fv-card-body">
              <form id="st-pass-form" class="vstack gap-2">
                <div class="row g-2">
                  <div class="col-md-4"><label class="form-label mb-1" for="sp-cur">Current Passcode</label><input type="password" class="form-control form-control-sm" id="sp-cur" required></div>
                  <div class="col-md-4"><label class="form-label mb-1" for="sp-new">New Passcode</label><input type="password" class="form-control form-control-sm" id="sp-new" minlength="4" required></div>
                  <div class="col-md-4"><label class="form-label mb-1" for="sp-cfm">Confirm New</label><input type="password" class="form-control form-control-sm" id="sp-cfm" minlength="4" required></div>
                </div>
                <div class="d-flex justify-content-end mt-1">
                  <button type="submit" class="fv-btn-secondary fv-btn-sm"><i data-lucide="key-round"></i><span>Update Passcode</span></button>
                </div>
              </form>
            </div>
          </section>

          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Backup &amp; Data Recovery</h2></div>
            <div class="fv-card-body vstack gap-3 small">
              <div>
                <strong>1. Full Workspace JSON Export &amp; Import</strong>
                <p class="fv-muted mb-2">Download all database records (designs, fabrics, collections, measurements, clients, costing, tech packs) as a single JSON archive, or restore from an earlier backup.</p>
                <div class="d-flex flex-wrap gap-2">
                  <button type="button" class="fv-btn-primary fv-btn-sm" id="st-export-json"><i data-lucide="download"></i><span>Download Workspace Backup (.json)</span></button>
                  <label class="fv-btn-secondary fv-btn-sm mb-0" style="cursor:pointer;">
                    <i data-lucide="upload"></i><span>Import Backup JSON</span>
                    <input type="file" id="st-import-json" accept="application/json" class="visually-hidden">
                  </label>
                </div>
              </div>

              <div class="border-top pt-3">
                <strong>2. XAMPP MySQL Database Backup &amp; Recovery Instructions</strong>
                <ul class="mb-0 mt-1 ps-3 fv-muted">
                  <li><strong>phpMyAdmin Export:</strong> Open <code>http://localhost/phpmyadmin</code> → select <code>fashionverse_db</code> → click <strong>Export</strong> → Quick / SQL → Go.</li>
                  <li><strong>Command Line Backup:</strong> Run <code>C:\\xampp\\mysql\\bin\\mysqldump.exe -u root fashionverse_db &gt; E:\\AD\\backup_fashionverse.sql</code>.</li>
                  <li><strong>Media Recovery:</strong> Always copy <code>E:\\AD\\uploads\\</code> alongside your SQL dump so uploaded fabric swatches, moodboard images, and illustration thumbnails stay intact.</li>
                </ul>
              </div>
            </div>
          </section>

          <section class="fv-card">
            <div class="fv-card-header"><h2 class="fv-serif h4 mb-0">Uploaded Studio Files (${files.length})</h2></div>
            <div class="fv-card-body p-0" style="max-height:280px; overflow-y:auto;">
              <table class="fv-table">
                <thead><tr><th>Folder</th><th>Filename</th><th>Size</th><th class="text-end">Action</th></tr></thead>
                <tbody>
                  ${files.map((f) => `
                    <tr>
                      <td><span class="fv-badge">${esc(f.folder)}</span></td>
                      <td class="small"><a href="${esc(f.path)}" target="_blank" rel="noopener noreferrer">${esc(f.name)}</a></td>
                      <td class="small fv-muted">${Math.round(f.size / 1024)} KB</td>
                      <td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger py-0" data-del-file="${esc(f.path)}">Delete</button></td>
                    </tr>
                  `).join('') || '<tr><td colspan="4" class="text-center py-3 fv-muted">No uploaded files yet.</td></tr>'}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    `;
    renderIcons(container);

    document.getElementById('st-profile-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      payload.avatar_path = profile.avatar_path || '';
      const avFile = document.getElementById('st-avatar').files?.[0];
      try {
        if (avFile) {
          const up = await api.upload(avFile, 'profile');
          payload.avatar_path = up.path;
        }
        const res = await api.put('api/profile.php', payload);
        syncDesignerNameUI(res.profile?.full_name);
        toast('Profile saved.');
        load();
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    document.getElementById('st-export-json')?.addEventListener('click', async () => {
      const res = await api.get('api/backup.php?action=export');
      const blob = new Blob([JSON.stringify(res.backup, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `TheFashionDesk_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast('Workspace backup downloaded.');
    });

    document.getElementById('st-pass-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cur = document.getElementById('sp-cur').value;
      const next = document.getElementById('sp-new').value;
      const cfm = document.getElementById('sp-cfm').value;
      if (next !== cfm) return toast('New passcode and confirmation do not match.', 'error');
      try {
        await api.post('api/auth.php', { action: 'change_password', current_password: cur, new_password: next });
        e.target.reset();
        toast('Studio passcode updated.');
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    document.getElementById('st-import-json')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!(await confirmDelete('Importing a backup will replace current database tables with the backup contents. Continue?'))) {
        e.target.value = '';
        return;
      }
      try {
        const text = await file.text();
        const backup = JSON.parse(text);
        await api.post('api/backup.php', { backup });
        toast('Workspace restored from backup.');
        load();
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-del-file]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this uploaded file from disk?'))) return;
      await api.del('api/backup.php', { path: b.dataset.delFile });
      toast('File removed.');
      load();
    }));
  }

  await load();
}
