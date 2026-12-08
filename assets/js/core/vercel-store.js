// The Fashion Desk — Supabase Cloud Database Client (used when hosted on Vercel)
// Connects to the secured Supabase Edge Function + PostgreSQL + Cloud Storage.

const SUPABASE_EDGE_URL = 'https://uegqroezotpmrseoksft.supabase.co/functions/v1/fashion-desk-api';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_JK0rQg536v8ZDV-yQyN-CA_bGTaBAXe';
const TOKEN_KEY = 'tfd_cloud_studio_token';

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

function setToken(tok) {
  if (tok) sessionStorage.setItem(TOKEN_KEY, tok);
  else sessionStorage.removeItem(TOKEN_KEY);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function handleVercelRequest(url, method = 'GET', body = null, isFormData = false) {
  const [pathPart, queryPart] = url.split('?');
  const ep = pathPart.replace(/^api\//, '');
  const qs = new URLSearchParams(queryPart || '');
  qs.set('ep', ep);

  let payload = body;
  if (isFormData && body instanceof FormData) {
    const folder = String(body.get('folder') || 'trends');
    let dataUrl = body.get('data_url') ? String(body.get('data_url')) : '';
    if (!dataUrl) {
      const file = body.get('file');
      if (file instanceof File) {
        if (file.size > 4 * 1024 * 1024) throw new Error('Image exceeds 4 MB limit.');
        dataUrl = await fileToDataUrl(file);
      }
    }
    payload = JSON.stringify({ folder, data_url: dataUrl });
  }

  const headers = {
    'Authorization': 'Bearer ' + SUPABASE_PUBLISHABLE_KEY,
    'apikey': SUPABASE_PUBLISHABLE_KEY,
    'X-Studio-Token': getToken(),
  };
  if (payload && method !== 'GET') {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${SUPABASE_EDGE_URL}?${qs.toString()}`, {
    method,
    headers,
    body: method === 'GET' ? undefined : payload,
  });

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Cloud database returned an unexpected response (' + res.status + ').');
  }

  if (ep === 'auth.php' && method === 'POST') {
    if (data?.ok && data?.token) {
      setToken(data.token);
    }
    const parsedReq = typeof payload === 'string' ? JSON.parse(payload || '{}') : {};
    if (parsedReq.action === 'logout') {
      setToken('');
    }
  }

  if (!res.ok || data?.ok === false) {
    if (res.status === 401 && data?.locked) {
      setToken('');
    }
    throw new Error(data?.error || 'Cloud request failed (' + res.status + ')');
  }

  return data;
}
