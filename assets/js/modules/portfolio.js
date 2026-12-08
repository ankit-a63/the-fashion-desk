import { api, confirmDelete, esc, renderIcons, toast } from '../core/api.js';
import { exportLookbookPDF } from '../core/pdf-export.js';
import { renderGarmentFlatSVG, svgMarkupToPngDataUrl } from './garment-studio.js';
import { renderJewellerySVG } from './jewellery-studio.js';

async function imageUrlToDataUrl(url) {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || 600;
      c.height = img.naturalHeight || 800;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FAF7F2';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => resolve('');
    img.src = url;
  });
}

export async function render(container) {
  let lookbooks = [];
  let illustrations = [];
  let designs = [];
  let jewellery = [];
  let profile = {};
  let activePages = [];
  let editingId = null;

  async function load() {
    const [lbRes, illRes, dRes, jRes, pRes] = await Promise.all([
      api.get('api/portfolio.php'),
      api.get('api/illustrations.php'),
      api.get('api/garments.php'),
      api.get('api/jewellery.php'),
      api.get('api/profile.php'),
    ]);
    lookbooks = lbRes.lookbooks || [];
    illustrations = illRes.illustrations || [];
    designs = dRes.designs || [];
    jewellery = jRes.jewellery || [];
    profile = pRes.profile || {};
    draw();
  }

  function draw() {
    container.innerHTML = `
      <div class="fv-page-head">
        <div>
          <div class="fv-eyebrow">Editorial Presentation &amp; Academic Portfolio</div>
          <h1 class="fv-page-title">Portfolio &amp; Lookbook Builder</h1>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="fv-btn-rose fv-btn-sm" id="lb-export-pdf"><i data-lucide="file-down"></i><span>Export Lookbook PDF</span></button>
          <button type="button" class="fv-btn-primary fv-btn-sm" id="lb-save-btn"><i data-lucide="save"></i><span>Save Lookbook</span></button>
        </div>
      </div>

      <div class="row g-4">
        <!-- Left: Lookbook Config & Available Studio Works -->
        <div class="col-lg-5 vstack gap-3">
          <section class="fv-card">
            <div class="fv-card-header py-2"><strong class="small text-uppercase">Lookbook Cover &amp; Designer Credit</strong></div>
            <div class="fv-card-body vstack gap-2">
              <input class="form-control form-control-sm" id="lb-title" placeholder="Lookbook Title" value="Deepanshi — Studio Portfolio 2026">
              <div class="row g-2">
                <div class="col-6"><input class="form-control form-control-sm" id="lb-season" placeholder="Season" value="Academic Showcase 2026"></div>
                <div class="col-6"><input class="form-control form-control-sm" id="lb-subtitle" placeholder="Subtitle" value="Design Beyond Imagination"></div>
              </div>
              <textarea class="form-control form-control-sm" id="lb-intro" rows="2" placeholder="Editorial introduction or concept note..."></textarea>
              <div class="form-check">
                <input class="form-check-input" type="checkbox" id="lb-inc-profile" checked>
                <label class="form-check-label small" for="lb-inc-profile">Include Designer Profile (${esc(profile.full_name || 'Deepanshi')} · ${esc(profile.institution || 'Government Polytechnic Bansdeeh Ballia')})</label>
              </div>
            </div>
          </section>

          <section class="fv-card">
            <div class="fv-card-header py-2"><strong class="small text-uppercase">Add Works to Lookbook</strong></div>
            <div class="fv-card-body vstack gap-2" style="max-height:360px; overflow-y:auto;">
              <div class="fv-eyebrow">Fashion Illustrations (${illustrations.length})</div>
              ${illustrations.map((i) => `
                <div class="d-flex align-items-center justify-content-between border p-2 rounded-1 small">
                  <span class="text-truncate">${esc(i.title)} (${esc(i.category)})</span>
                  <button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-add-ill="${i.id}">+ Add</button>
                </div>
              `).join('') || '<div class="small fv-muted">No saved illustrations yet.</div>'}

              <div class="fv-eyebrow mt-2">Garment Designs (${designs.length})</div>
              ${designs.map((d) => `
                <div class="d-flex align-items-center justify-content-between border p-2 rounded-1 small">
                  <span class="text-truncate">${esc(d.style_code)} · ${esc(d.title)}</span>
                  <button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-add-des="${d.id}">+ Add</button>
                </div>
              `).join('') || '<div class="small fv-muted">No saved garment designs yet.</div>'}

              <div class="fv-eyebrow mt-2">Jewellery Designs (${jewellery.length})</div>
              ${jewellery.map((j) => `
                <div class="d-flex align-items-center justify-content-between border p-2 rounded-1 small">
                  <span class="text-truncate">${esc(j.style_code)} · ${esc(j.title)}</span>
                  <button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-add-jw="${j.id}">+ Add</button>
                </div>
              `).join('') || '<div class="small fv-muted">No saved jewellery designs yet.</div>'}
            </div>
          </section>

          <section class="fv-card">
            <div class="fv-card-header py-2"><strong class="small text-uppercase">Saved Lookbooks (${lookbooks.length})</strong></div>
            <div class="fv-card-body vstack gap-2">
              ${lookbooks.map((l) => `
                <div class="d-flex justify-content-between align-items-center border p-2 rounded-1 small">
                  <div>
                    <strong>${esc(l.title)}</strong>
                    <div class="fv-muted" style="font-size:0.74rem;">${(l.pages || []).length} pages · ${esc(l.season)}</div>
                  </div>
                  <div class="d-flex gap-1">
                    <button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-load-lb="${l.id}">Open</button>
                    <button type="button" class="btn btn-sm btn-outline-danger py-0" data-del-lb="${l.id}">×</button>
                  </div>
                </div>
              `).join('') || '<div class="small fv-muted">No saved lookbooks yet.</div>'}
            </div>
          </section>
        </div>

        <!-- Right: Live Lookbook Spread Preview & Image Page Exporter -->
        <div class="col-lg-7">
          <section class="fv-card">
            <div class="fv-card-header">
              <h2 class="fv-serif h4 mb-0">Lookbook Pages (${activePages.length})</h2>
              <span class="small fv-muted">Reorder, annotate, or export individual pages as PNG</span>
            </div>
            <div class="fv-card-body vstack gap-3" id="lb-pages-preview">
              ${activePages.length ? activePages.map((p, idx) => `
                <div class="border p-3 rounded-1" style="background:var(--fv-surface-alt);">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong>Page ${idx + 1}: ${esc(p.title)}</strong>
                    <div class="d-flex gap-1">
                      <button type="button" class="fv-btn-secondary fv-btn-sm py-0" data-pg-img="${idx}">Export PNG</button>
                      <button type="button" class="btn btn-sm btn-outline-danger py-0" data-pg-del="${idx}">Remove</button>
                    </div>
                  </div>
                  <div class="row g-3 align-items-center">
                    <div class="col-sm-4 text-center border p-2 rounded-1" style="background:#FAF7F2;">
                      ${p.previewHtml || (p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}" style="max-height:150px; max-width:100%;">` : '<span class="fv-muted small">Preview</span>')}
                    </div>
                    <div class="col-sm-8 vstack gap-2">
                      <input class="form-control form-control-sm" data-pg-title="${idx}" value="${esc(p.title)}" placeholder="Page heading">
                      <input class="form-control form-control-sm" data-pg-sub="${idx}" value="${esc(p.subtitle || '')}" placeholder="Collection / Style subtitle">
                      <textarea class="form-control form-control-sm" data-pg-desc="${idx}" rows="2" placeholder="Editorial description for this look...">${esc(p.description || '')}</textarea>
                    </div>
                  </div>
                </div>
              `).join('') : '<div class="p-5 text-center fv-muted">Select illustrations or garment designs from the left panel to compose your lookbook pages.</div>'}
            </div>
          </section>
        </div>
      </div>
    `;
    renderIcons(container);

    container.querySelectorAll('[data-add-ill]').forEach((b) => b.addEventListener('click', () => {
      const ill = illustrations.find((x) => Number(x.id) === Number(b.dataset.addIll));
      if (!ill) return;
      activePages.push({
        kind: 'illustration',
        refId: ill.id,
        title: ill.title,
        subtitle: ill.category + ' Illustration',
        description: ill.notes || '',
        image: ill.thumbnail_path || '',
      });
      draw();
    }));

    container.querySelectorAll('[data-add-des]').forEach((b) => b.addEventListener('click', () => {
      const d = designs.find((x) => Number(x.id) === Number(b.dataset.addDes));
      if (!d) return;
      const svg = renderGarmentFlatSVG(d, 'front');
      activePages.push({
        kind: 'garment',
        refId: d.id,
        title: d.title,
        subtitle: `${d.style_code} · ${d.category}`,
        description: d.design_notes || '',
        svg,
        previewHtml: svg,
      });
      draw();
    }));

    container.querySelectorAll('[data-add-jw]').forEach((b) => b.addEventListener('click', () => {
      const j = jewellery.find((x) => Number(x.id) === Number(b.dataset.addJw));
      if (!j) return;
      const svg = renderJewellerySVG(j);
      activePages.push({
        kind: 'jewellery',
        refId: j.id,
        title: j.title,
        subtitle: `${j.style_code} · ${j.category} (${j.body_part})`,
        description: j.design_notes || '',
        svg,
        previewHtml: svg,
      });
      draw();
    }));

    container.querySelectorAll('[data-pg-title]').forEach((i) => i.addEventListener('input', (e) => { activePages[Number(i.dataset.pgTitle)].title = e.target.value; }));
    container.querySelectorAll('[data-pg-sub]').forEach((i) => i.addEventListener('input', (e) => { activePages[Number(i.dataset.pgSub)].subtitle = e.target.value; }));
    container.querySelectorAll('[data-pg-desc]').forEach((i) => i.addEventListener('input', (e) => { activePages[Number(i.dataset.pgDesc)].description = e.target.value; }));
    container.querySelectorAll('[data-pg-del]').forEach((b) => b.addEventListener('click', () => { activePages.splice(Number(b.dataset.pgDel), 1); draw(); }));

    container.querySelectorAll('[data-pg-img]').forEach((b) => b.addEventListener('click', async () => {
      const p = activePages[Number(b.dataset.pgImg)];
      if (!p) return;
      const artUrl = p.svg ? await svgMarkupToPngDataUrl(p.svg) : await imageUrlToDataUrl(p.image);
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FAF7F2';
      ctx.fillRect(0, 0, 900, 1200);
      ctx.strokeStyle = '#B69158';
      ctx.lineWidth = 3;
      ctx.strokeRect(32, 32, 836, 1136);
      ctx.fillStyle = '#1E1D1B';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(p.title || 'Look', 64, 96);
      ctx.fillStyle = '#6B655D';
      ctx.font = '18px sans-serif';
      ctx.fillText(`${p.subtitle || ''}  ·  The Fashion Desk (${profile.full_name || 'Deepanshi'})`, 64, 130);
      if (artUrl) {
        await new Promise((res) => {
          const im = new Image();
          im.onload = () => {
            const ratio = Math.min(760 / im.width, 820 / im.height);
            const w = im.width * ratio;
            const h = im.height * ratio;
            ctx.drawImage(im, (900 - w) / 2, 175, w, h);
            res();
          };
          im.onerror = res;
          im.src = artUrl;
        });
      }
      ctx.fillStyle = '#3A3631';
      ctx.font = '18px sans-serif';
      ctx.fillText((p.description || '').slice(0, 95), 64, 1085);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${(p.title || 'portfolio_page').replace(/[^a-z0-9-_]+/gi, '_')}.png`;
      a.click();
    }));

    document.getElementById('lb-save-btn')?.addEventListener('click', async () => {
      const payload = {
        id: editingId,
        title: document.getElementById('lb-title').value.trim() || 'Studio Lookbook',
        season: document.getElementById('lb-season').value,
        subtitle: document.getElementById('lb-subtitle').value,
        intro_notes: document.getElementById('lb-intro').value,
        include_profile: document.getElementById('lb-inc-profile').checked ? 1 : 0,
        pages: activePages.map(({ previewHtml, ...rest }) => rest),
      };
      if (editingId) { await api.put('api/portfolio.php', payload); toast('Lookbook updated.'); }
      else { const r = await api.post('api/portfolio.php', payload); editingId = r.id; toast('Lookbook saved.'); }
      load();
    });

    document.getElementById('lb-export-pdf')?.addEventListener('click', async () => {
      const lb = {
        title: document.getElementById('lb-title').value,
        season: document.getElementById('lb-season').value,
        subtitle: document.getElementById('lb-subtitle').value,
        intro_notes: document.getElementById('lb-intro').value,
        include_profile: document.getElementById('lb-inc-profile').checked,
      };
      const resolvedPages = [];
      for (const p of activePages) {
        const dataUrl = p.svg ? await svgMarkupToPngDataUrl(p.svg) : await imageUrlToDataUrl(p.image);
        resolvedPages.push({ ...p, dataUrl });
      }
      await exportLookbookPDF(lb, resolvedPages, profile);
      toast('Lookbook PDF exported.');
    });

    container.querySelectorAll('[data-load-lb]').forEach((b) => b.addEventListener('click', () => {
      const lb = lookbooks.find((x) => Number(x.id) === Number(b.dataset.loadLb));
      if (!lb) return;
      editingId = lb.id;
      activePages = (lb.pages || []).map((p) => ({ ...p, previewHtml: p.svg || '' }));
      draw();
      document.getElementById('lb-title').value = lb.title;
      document.getElementById('lb-season').value = lb.season;
      document.getElementById('lb-subtitle').value = lb.subtitle || '';
      document.getElementById('lb-intro').value = lb.intro_notes || '';
      document.getElementById('lb-inc-profile').checked = !!Number(lb.include_profile);
    }));

    container.querySelectorAll('[data-del-lb]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmDelete('Delete this saved lookbook?'))) return;
      await api.del('api/portfolio.php?id=' + b.dataset.delLb);
      if (Number(editingId) === Number(b.dataset.delLb)) editingId = null;
      load();
    }));
  }

  await load();
}
