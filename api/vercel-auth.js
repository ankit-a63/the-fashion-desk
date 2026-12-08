import crypto from 'node:crypto';

const DEFAULT_HASH =
  process.env.STUDIO_PASSCODE_HASH ||
  'tfd_atelier_2026:b23aa80302c27117307e9b0e78c3e0000366457353945ad6a28c69bf86aa0912';
const SIGNING_KEY =
  process.env.STUDIO_SESSION_SECRET ||
  'tfd_vercel_hmac_key_2026_deepanshi_atelier';
const COOKIE_NAME = 'tfd_session';

function verifyPasscode(plain, stored) {
  const [salt, expectedHex] = String(stored).split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(String(plain), salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(expMs) {
  const payload = `unlocked.${expMs}`;
  const sig = crypto.createHmac('sha256', SIGNING_KEY).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyCookie(cookieHeader) {
  if (!cookieHeader) return false;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  if (!match) return false;
  const parts = decodeURIComponent(match[1]).split('.');
  if (parts.length !== 3) return false;
  const [status, expStr, sig] = parts;
  if (status !== 'unlocked') return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expectedSig = crypto.createHmac('sha256', SIGNING_KEY).update(`${status}.${expStr}`).digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function makeCookieHeader(value, maxAgeSec) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (process.env.VERCEL === '1') parts.push('Secure');
  return parts.join('; ');
}

export async function GET(request) {
  try {
    const authenticated = verifyCookie(request.headers.get('cookie') || '');
    return Response.json({
      ok: true,
      authenticated,
      platform_name: 'The Fashion Desk',
      full_name: 'Deepanshi',
    });
  } catch (err) {
    console.error('vercel-auth GET error:', err);
    return Response.json({ ok: false, error: 'Authentication check failed.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || 'login');

    if (action === 'logout') {
      return Response.json(
        { ok: true, authenticated: false },
        { headers: { 'Set-Cookie': makeCookieHeader('', 0) } }
      );
    }

    if (action === 'login') {
      const password = String(body.password || '');
      if (!password) {
        return Response.json({ ok: false, error: 'Please enter the studio passcode.' }, { status: 400 });
      }
      if (!verifyPasscode(password, DEFAULT_HASH)) {
        return Response.json({ ok: false, error: 'Incorrect passcode. Please try again.' }, { status: 401 });
      }
      const exp = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
      const token = signToken(exp);
      return Response.json(
        { ok: true, authenticated: true },
        { headers: { 'Set-Cookie': makeCookieHeader(token, 43200) } }
      );
    }

    return Response.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    console.error('vercel-auth POST error:', err);
    return Response.json({ ok: false, error: 'Authentication request failed.' }, { status: 500 });
  }
}
