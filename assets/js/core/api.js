// The Fashion Desk Core API, Accessible Modals, Toasts & Form Validation Utilities
import { handleVercelRequest } from './vercel-store.js';

export function isVercelRuntime() {
  return document.querySelector('meta[name="fv-runtime"]')?.getAttribute('content') === 'vercel';
}

export function getCsrfToken() {
  return document.querySelector('meta[name="fv-csrf"]')?.getAttribute('content') || '';
}

export function esc(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function request(url, options = {}) {
  if (isVercelRuntime()) {
    return handleVercelRequest(url, options.method || 'GET', options.body || null, options.body instanceof FormData);
  }
  const headers = {
    'X-CSRF-Token': getCsrfToken(),
    ...(options.headers || {}),
  };
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...options, headers });
  let payload;
  try {
    payload = await res.json();
  } catch {
    throw new Error('Server returned an unexpected response (' + res.status + ').');
  }
  if (!res.ok || payload.ok === false) {
    throw new Error(payload.error || 'Request failed (' + res.status + ')');
  }
  return payload;
}

export const api = {
  get: (url) => request(url, { method: 'GET' }),
  post: (url, data) => request(url, { method: 'POST', body: JSON.stringify(data) }),
  put: (url, data) => request(url, { method: 'PUT', body: JSON.stringify(data) }),
  del: (url, data) => request(url, { method: 'DELETE', body: data ? JSON.stringify(data) : undefined }),
  upload: (fileOrDataUrl, folder = 'trends', isDataUrl = false) => {
    const fd = new FormData();
    fd.append('folder', folder);
    fd.append('csrf_token', getCsrfToken());
    if (isDataUrl) {
      fd.append('data_url', fileOrDataUrl);
    } else {
      fd.append('file', fileOrDataUrl);
    }
    return request('api/upload.php', { method: 'POST', body: fd });
  },
};

// Accessible Popover-based Toast Notification
export function toast(message, type = 'info') {
  const region = document.getElementById('fv-toast-region');
  const announcer = document.getElementById('fv-live-announcer');
  if (announcer) {
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = message; }, 60);
  }
  if (!region) return;

  const el = document.createElement('div');
  el.className = 'fv-toast' + (type === 'error' ? ' fv-toast-error' : '');
  el.setAttribute('popover', 'manual');

  const span = document.createElement('span');
  span.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn-close btn-close-white btn-sm';
  closeBtn.setAttribute('aria-label', 'Dismiss notification');

  el.append(span, closeBtn);
  region.appendChild(el);

  try {
    if (typeof el.showPopover === 'function') el.showPopover();
  } catch { /* Graceful inline fallback */ }

  let timer = setTimeout(dismiss, 4200);
  function dismiss() {
    clearTimeout(timer);
    try {
      if (typeof el.hidePopover === 'function') el.hidePopover();
    } catch { /* ignore */ }
    el.remove();
  }
  closeBtn.addEventListener('click', dismiss);
  el.addEventListener('focusin', () => clearTimeout(timer));
  el.addEventListener('focusout', () => { timer = setTimeout(dismiss, 3000); });
}

// Native Modal Dialog Helpers
const modalDialog = document.getElementById('fv-modal-dialog');
const modalTitle = document.getElementById('fv-modal-title');
const modalBody = document.getElementById('fv-modal-body');
const modalCloseBtn = document.getElementById('fv-modal-close-btn');

if (modalDialog) {
  modalCloseBtn?.addEventListener('click', () => modalDialog.close('close'));
  modalDialog.addEventListener('close', () => {
    modalDialog.returnValue = '';
    modalBody.innerHTML = '';
  });

  // Fallback light-dismiss when closedby="any" is unsupported
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = modalDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOut = false;
    modalDialog.addEventListener('pointerdown', (e) => { pressedOut = outside(e); });
    modalDialog.addEventListener('pointerup', (e) => { if (pressedOut && outside(e)) modalDialog.close('backdrop'); });
  }
}

export function openModal({ title, html, wide = false, onMount = null }) {
  if (!modalDialog) return;
  modalDialog.classList.toggle('fv-dialog-lg', !!wide);
  modalTitle.textContent = title || 'Studio Dialog';
  modalBody.innerHTML = html;
  modalDialog.showModal();
  if (window.lucide) window.lucide.createIcons({ root: modalBody });
  if (typeof onMount === 'function') onMount(modalBody, modalDialog);
}

export function closeModal() {
  if (modalDialog?.open) modalDialog.close('programmatic');
}

// Destructive Confirmation Dialog
const confirmDialog = document.getElementById('fv-confirm-dialog');
const confirmMessage = document.getElementById('fv-confirm-message');

export function confirmDelete(message = 'Are you sure you want to delete this item? This action cannot be undone.') {
  if (!confirmDialog) return Promise.resolve(window.confirm(message));
  confirmMessage.textContent = message;
  return new Promise((resolve) => {
    const onClose = () => {
      const result = confirmDialog.returnValue === 'confirm';
      confirmDialog.returnValue = '';
      confirmDialog.removeEventListener('close', onClose);
      resolve(result);
    };
    confirmDialog.addEventListener('close', onClose);
    confirmDialog.showModal();
  });
}

// Refresh Icons Helper
export function renderIcons(root = document) {
  if (window.lucide) {
    window.lucide.createIcons({ root });
  }
}
