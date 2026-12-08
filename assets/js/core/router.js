// FASHIONVERSE SPA Router, Global Search, Quick Create & Live Notifications

import { api, esc, openModal, closeModal, renderIcons, toast } from './api.js';

const ROUTES = {
  dashboard: { title: 'Dashboard', loader: () => import('../modules/dashboard.js') },
  trends: { title: 'Trend Research', loader: () => import('../modules/trends.js') },
  illustrations: { title: 'Fashion Illustration Studio', loader: () => import('../modules/illustration-studio.js') },
  garments: { title: 'Garment Design Studio', loader: () => import('../modules/garment-studio.js') },
  jewellery: { title: 'Jewellery Design Studio', loader: () => import('../modules/jewellery-studio.js') },
  fabrics: { title: 'Fabric Library', loader: () => import('../modules/fabric-library.js') },
  colors: { title: 'Colour & Pattern Studio', loader: () => import('../modules/color-pattern-studio.js') },
  measurements: { title: 'Measurements', loader: () => import('../modules/measurements.js') },
  patterns: { title: 'Pattern Making', loader: () => import('../modules/pattern-making.js') },
  techpacks: { title: 'Technical Pack Generator', loader: () => import('../modules/tech-pack.js') },
  collections: { title: 'Collection Manager', loader: () => import('../modules/collections.js') },
  costing: { title: 'Costing & Budget', loader: () => import('../modules/costing.js') },
  production: { title: 'Sampling & Production', loader: () => import('../modules/production.js') },
  clients: { title: 'Client & Orders', loader: () => import('../modules/clients-orders.js') },
  portfolio: { title: 'Portfolio & Lookbook', loader: () => import('../modules/portfolio.js') },
  settings: { title: 'Settings', loader: () => import('../modules/settings.js') },
};

let currentModuleCleanup = null;
let currentRoute = 'dashboard';

export function navigate(route, params = {}) {
  const cleanRoute = ROUTES[route] ? route : 'dashboard';
  if (window.location.hash !== '#' + cleanRoute) {
    window._fvRouteParams = params;
    window.location.hash = '#' + cleanRoute;
  } else {
    renderRoute(cleanRoute, params);
  }
}

async function renderRoute(route, params = {}) {
  if (window.__FV_AUTHENTICATED === false) return;
  const def = ROUTES[route] || ROUTES.dashboard;
  currentRoute = route;
  document.title = `${def.title} | The Fashion Desk`;

  document.querySelectorAll('.fv-nav-btn').forEach((btn) => {
    const active = btn.dataset.route === route;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  // Close mobile drawer
  closeMobileSidebar();

  const main = document.getElementById('fv-main');
  if (!main) return;

  if (typeof currentModuleCleanup === 'function') {
    try { currentModuleCleanup(); } catch { /* ignore */ }
    currentModuleCleanup = null;
  }

  main.innerHTML = '<div class="py-5 text-center fv-muted">Loading ' + esc(def.title) + '...</div>';

  try {
    const mod = await def.loader();
    const cleanup = await mod.render(main, params);
    if (typeof cleanup === 'function') currentModuleCleanup = cleanup;
    renderIcons(main);
  } catch (err) {
    main.innerHTML = `<div class="fv-card p-4 border-danger">
      <h1 class="fv-serif h3 text-danger">Unable to load ${esc(def.title)}</h1>
      <p class="mb-2">${esc(err.message)}</p>
      <button type="button" class="fv-btn-secondary fv-btn-sm" id="fv-retry-route">Retry</button>
    </div>`;
    document.getElementById('fv-retry-route')?.addEventListener('click', () => renderRoute(route, params));
  }
}

// Mobile Sidebar Drawer
const sidebar = document.getElementById('fv-sidebar');
const backdrop = document.getElementById('fv-sidebar-backdrop');
const mobileBtn = document.getElementById('fv-mobile-menu-btn');
const closeBtn = document.getElementById('fv-sidebar-close');

function openMobileSidebar() {
  sidebar?.classList.add('open');
  backdrop?.classList.add('open');
  mobileBtn?.setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar() {
  sidebar?.classList.remove('open');
  backdrop?.classList.remove('open');
  mobileBtn?.setAttribute('aria-expanded', 'false');
}

mobileBtn?.addEventListener('click', openMobileSidebar);
closeBtn?.addEventListener('click', closeMobileSidebar);
backdrop?.addEventListener('click', closeMobileSidebar);

// Navigation Button Listeners
document.querySelectorAll('.fv-nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => navigate(btn.dataset.route));
});

document.querySelectorAll('[data-route-jump]').forEach((btn) => {
  btn.addEventListener('click', () => navigate(btn.dataset.routeJump));
});

// Quick Create Actions
document.querySelectorAll('[data-quick]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.quick;
    if (target === 'task') {
      openQuickTaskModal();
    } else {
      navigate(target, { quickCreate: true });
    }
  });
});

function openQuickTaskModal() {
  openModal({
    title: 'New Studio Task / Deadline',
    html: `<form id="fv-quick-task-form" class="vstack gap-3">
      <div>
        <label class="form-label" for="qt-title">Title *</label>
        <input class="form-control" id="qt-title" name="title" required placeholder="e.g., Finalize bridal blouse sketch">
      </div>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label" for="qt-type">Type</label>
          <select class="form-select" id="qt-type" name="task_type">
            <option value="task">Task</option>
            <option value="deadline">Deadline</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label" for="qt-priority">Priority</label>
          <select class="form-select" id="qt-priority" name="priority">
            <option value="High">High</option>
            <option value="Medium" selected>Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label" for="qt-due">Due Date</label>
          <input type="date" class="form-control" id="qt-due" name="due_date">
        </div>
      </div>
      <div>
        <label class="form-label" for="qt-module">Related Studio Module</label>
        <input class="form-control" id="qt-module" name="module" value="General">
      </div>
      <div>
        <label class="form-label" for="qt-notes">Notes</label>
        <textarea class="form-control" id="qt-notes" name="notes" rows="2"></textarea>
      </div>
      <div class="d-flex justify-content-end gap-2 mt-2">
        <button type="button" class="fv-btn-secondary" id="qt-cancel">Cancel</button>
        <button type="submit" class="fv-btn-primary">Save Task</button>
      </div>
    </form>`,
    onMount: (body) => {
      body.querySelector('#qt-cancel').addEventListener('click', closeModal);
      body.querySelector('#fv-quick-task-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await api.post('api/dashboard.php', Object.fromEntries(fd.entries()));
          closeModal();
          toast('Task added to your studio workspace.');
          refreshNotifications();
          if (currentRoute === 'dashboard') renderRoute('dashboard');
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    },
  });
}

// Global Search
const searchInput = document.getElementById('fv-global-search');
const searchDropdown = document.getElementById('fv-search-results');
let searchTimer = null;

searchInput?.addEventListener('input', () => {
  clearTimeout(searchTimer);
  const q = searchInput.value.trim();
  if (!q) {
    searchDropdown?.classList.add('d-none');
    return;
  }
  searchTimer = setTimeout(async () => {
    try {
      const res = await api.get('api/search.php?q=' + encodeURIComponent(q));
      if (!res.results.length) {
        searchDropdown.innerHTML = '<div class="p-3 small fv-muted">No matching studio records found.</div>';
      } else {
        searchDropdown.innerHTML = res.results.map((r) => `
          <button type="button" class="dropdown-item py-2 px-3 border-bottom text-wrap" data-jump="${esc(r.route)}">
            <div class="d-flex justify-content-between align-items-center">
              <strong class="small">${esc(r.title)}</strong>
              <span class="fv-badge">${esc(r.type)}</span>
            </div>
            <div class="fv-muted" style="font-size:0.75rem;">${esc(r.subtitle)}</div>
          </button>
        `).join('');
        searchDropdown.querySelectorAll('[data-jump]').forEach((el) => {
          el.addEventListener('click', () => {
            searchDropdown.classList.add('d-none');
            searchInput.value = '';
            navigate(el.dataset.jump);
          });
        });
      }
      searchDropdown.classList.remove('d-none');
    } catch {
      searchDropdown?.classList.add('d-none');
    }
  }, 240);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.fv-search-wrap')) {
    searchDropdown?.classList.add('d-none');
  }
});

// Notifications Refresh
export async function refreshNotifications() {
  const countEl = document.getElementById('fv-notif-count');
  const listEl = document.getElementById('fv-notif-list');
  if (!listEl) return;
  try {
    const res = await api.get('api/dashboard.php');
    const items = res.notifications || [];
    if (countEl) countEl.textContent = String(items.length);
    if (!items.length) {
      listEl.innerHTML = '<div class="p-3 fv-muted">All caught up. No upcoming alerts.</div>';
    } else {
      listEl.innerHTML = items.map((n) => `
        <button type="button" class="list-group-item list-group-item-action" data-notif-route="${esc(n.route)}">
          <div class="d-flex justify-content-between">
            <span class="fv-badge fv-badge-gold">${esc(n.type)}</span>
          </div>
          <div class="fw-semibold mt-1">${esc(n.title)}</div>
          <div class="fv-muted" style="font-size:0.75rem;">${esc(n.meta)}</div>
        </button>
      `).join('');
      listEl.querySelectorAll('[data-notif-route]').forEach((btn) => {
        btn.addEventListener('click', () => navigate(btn.dataset.notifRoute));
      });
    }
  } catch {
    if (listEl) listEl.innerHTML = '<div class="p-3 fv-muted">Alerts unavailable (check database).</div>';
  }
}

export function syncDesignerNameUI(name) {
  const clean = name || 'Deepanshi';
  const s1 = document.getElementById('fv-sidebar-designer-name');
  const s2 = document.getElementById('fv-topbar-designer-name');
  if (s1) s1.textContent = clean;
  if (s2) s2.textContent = clean;
}

window.addEventListener('hashchange', () => {
  const hash = (window.location.hash || '#dashboard').replace('#', '');
  const params = window._fvRouteParams || {};
  window._fvRouteParams = {};
  renderRoute(ROUTES[hash] ? hash : 'dashboard', params);
});

function bootWorkspace() {
  if (window.__FV_AUTHENTICATED === false) return;
  const initial = (window.location.hash || '#dashboard').replace('#', '');
  renderRoute(ROUTES[initial] ? initial : 'dashboard');
  refreshNotifications();
}

window.addEventListener('fv:unlocked', bootWorkspace);

document.addEventListener('DOMContentLoaded', () => {
  renderIcons(document);
  bootWorkspace();
});
