import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT || 10000);
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
const SESSION_SECRET = process.env.SESSION_SECRET || '';
if (!/^[a-f0-9]{64}$/i.test(SESSION_SECRET)) throw new Error('SESSION_SECRET must be 32 random bytes encoded as 64 hexadecimal characters.');
const KEY = Buffer.from(SESSION_SECRET, 'hex');
const COOKIE = 'worldserva_session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const buckets = new Map();

function seal(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
}
function unseal(value) {
  try {
    const raw = Buffer.from(value, 'base64url');
    if (raw.length < 29) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8'));
  } catch { return null; }
}
function cookieHeader(value, maxAge = SESSION_SECONDS) {
  return COOKIE + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge;
}
function clearCookie() {
  return COOKIE + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
}
function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}
function send(res, status, data, headers = {}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': typeof data === 'string' ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store, max-age=0',
    'Pragma': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; font-src 'self' data:; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    ...headers
  });
  res.end(body);
}
function authReady() { return Boolean(SUPABASE_URL && SUPABASE_KEY); }
async function supa(endpoint, method = 'GET', body, accessToken) {
  if (!authReady()) throw new Error('Authentication service is not configured.');
  const response = await fetch(SUPABASE_URL + endpoint, {
    method,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: 'Bearer ' + (accessToken || SUPABASE_KEY),
      'Content-Type': 'application/json'
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}
function rateLimit(req, key, max = 8, windowMs = 10 * 60 * 1000) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
  const id = ip + ':' + key;
  const now = Date.now();
  const recent = (buckets.get(id) || []).filter(t => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  buckets.set(id, recent);
  if (buckets.size > 5000) {
    for (const [k, values] of buckets) if (!values.length || now - values[values.length - 1] > windowMs) buckets.delete(k);
  }
  return true;
}
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  try { const u = new URL(origin); return u.host === host && u.protocol === proto + ':'; } catch { return false; }
}
async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 12000) throw new Error('Request too large.');
  }
  return raw ? JSON.parse(raw) : {};
}
function saveSession(res, session) {
  const value = seal({ access_token: session.access_token, refresh_token: session.refresh_token });
  res.setHeader('Set-Cookie', cookieHeader(value));
}
async function getUser(req, res) {
  const value = parseCookies(req.headers.cookie || '')[COOKIE];
  const session = value && unseal(value);
  if (!session || !session.access_token || !session.refresh_token) return null;
  let result = await supa('/auth/v1/user', 'GET', undefined, session.access_token);
  if (result.ok && result.data && result.data.id && result.data.email_confirmed_at) return result.data;
  if (result.ok && result.data && result.data.id && !result.data.email_confirmed_at) { res.setHeader('Set-Cookie', clearCookie()); return null; }
  const refreshed = await supa('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: session.refresh_token });
  if (!refreshed.ok || !refreshed.data.access_token || !refreshed.data.refresh_token) {
    res.setHeader('Set-Cookie', clearCookie());
    return null;
  }
  saveSession(res, refreshed.data);
  result = await supa('/auth/v1/user', 'GET', undefined, refreshed.data.access_token);
  if (result.ok && result.data && result.data.id && result.data.email_confirmed_at) return result.data;
  res.setHeader('Set-Cookie', clearCookie());
  return null;
}
function authPage(res) {
  try { send(res, 200, fs.readFileSync(path.join(ROOT, 'auth.html'), 'utf8')); }
  catch { send(res, 500, '<!doctype html><title>WORLDSERVA</title><p>Authentication page unavailable.</p>'); }
}
function baseUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  return proto + '://' + host;
}
async function handle(req, res) {
  const url = new URL(req.url, 'https://worldserva.invalid');
  const route = url.pathname;
  if (route === '/healthz') return send(res, 200, { ok: true, service: 'worldserva-auth-gateway' });
  if (route.startsWith('/api/')) {
    if (req.method !== 'POST' && !(req.method === 'GET' && route === '/api/session')) {
      res.setHeader('Allow', 'GET, POST'); return send(res, 405, { error: 'Method not allowed.' });
    }
    if (req.method === 'POST' && !sameOrigin(req)) return send(res, 403, { error: 'Request origin rejected.' });
    if (route === '/api/session' && req.method === 'GET') {
      if (!authReady()) return send(res, 503, { error: 'Authentication setup is still being completed.' });
      const user = await getUser(req, res);
      return send(res, 200, { authenticated: Boolean(user), email: user?.email || null });
    }
    if (!rateLimit(req, route, route === '/api/signup' ? 5 : 8)) return send(res, 429, { error: 'Too many attempts. Please wait and try again.' });
    if (!authReady()) return send(res, 503, { error: 'Authentication setup is still being completed.' });
    let input;
    try { input = await readJson(req); } catch { return send(res, 400, { error: 'Invalid request.' }); }
    const email = String(input.email || '').trim().toLowerCase();
    const password = String(input.password || '');
    if (route === '/api/signup') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email address.' });
      if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
        return send(res, 400, { error: 'Use at least 12 characters with uppercase, lowercase, a number and a symbol.' });
      }
      const target = '/auth/v1/signup?redirect_to=' + encodeURIComponent(baseUrl(req) + '/auth/confirm');
      const result = await supa(target, 'POST', { email, password, data: { display_name: String(input.name || '').trim().slice(0, 80) } });
      if (!result.ok) return send(res, result.status === 429 ? 429 : 400, { error: result.data.msg || result.data.message || result.data.error_description || 'We could not create the account. Check the details and try again.' });
      if (result.data.access_token && result.data.refresh_token) {
        const createdUser = await supa('/auth/v1/user', 'GET', undefined, result.data.access_token);
        if (createdUser.ok && createdUser.data?.id && createdUser.data.email_confirmed_at) {
          saveSession(res, result.data);
          return send(res, 200, { ok: true, authenticated: true, message: 'Account created.' });
        }
        res.setHeader('Set-Cookie', clearCookie());
      }
      return send(res, 200, { ok: true, confirmationRequired: true, message: 'Enter the verification code sent to your email address.' });
    }
    if (route === '/api/login') {
      if (!email || !password) return send(res, 400, { error: 'Enter your email and password.' });
      const result = await supa('/auth/v1/token?grant_type=password', 'POST', { email, password });
      if (!result.ok || !result.data.access_token) return send(res, 401, { error: 'Sign-in failed. Check your email and password.' });
      if (!result.data.user?.email_confirmed_at) return send(res, 403, { error: 'Confirm your email address before signing in. Enter the code sent to your inbox.' });
      saveSession(res, result.data);
      return send(res, 200, { ok: true, message: 'Signed in.' });
    }
    if (route === '/api/resend-otp') {
      if (!email) return send(res, 400, { error: 'Enter your email address first.' });
      const result = await supa('/auth/v1/resend', 'POST', { type: 'signup', email });
      if (!result.ok) return send(res, result.status === 429 ? 429 : 400, { error: result.data.msg || result.data.message || 'Could not send a new code. Wait before trying again.' });
      return send(res, 200, { ok: true, message: 'A new verification code has been sent.' });
    }
    if (route === '/api/verify-otp') {
      const token = String(input.token || '').replace(/\s/g, '');
      if (!email || !/^\d{6,8}$/.test(token)) return send(res, 400, { error: 'Enter the verification code from your email.' });
      const result = await supa('/auth/v1/verify', 'POST', { email, token, type: 'signup' });
      if (!result.ok || !result.data.access_token || !result.data.refresh_token) return send(res, 400, { error: result.data.msg || result.data.message || 'That code is invalid or expired. Request a new code.' });
      const verified = await supa('/auth/v1/user', 'GET', undefined, result.data.access_token);
      if (!verified.ok || !verified.data.id || !verified.data.email_confirmed_at) return send(res, 403, { error: 'Email verification could not be confirmed. Request a new code.' });
      saveSession(res, result.data);
      return send(res, 200, { ok: true, authenticated: true, message: 'Email verified.' });
    }
    if (route === '/api/verify-email') {
      const tokenHash = String(input.token_hash || '');
      const type = String(input.type || 'signup');
      if (!tokenHash || !['signup', 'email', 'magiclink'].includes(type)) return send(res, 400, { error: 'This confirmation link is invalid or expired.' });
      const result = await supa('/auth/v1/verify', 'POST', { token_hash: tokenHash, type });
      if (!result.ok || !result.data.access_token) return send(res, 400, { error: 'This confirmation link is invalid or expired. Request a new one.' });
      const verified = await supa('/auth/v1/user', 'GET', undefined, result.data.access_token);
      if (!verified.ok || !verified.data?.id || !verified.data.email_confirmed_at) return send(res, 403, { error: 'Email confirmation has not been completed.' });
      saveSession(res, result.data);
      return send(res, 200, { ok: true, message: 'Email confirmed.' });
    }
    if (route === '/api/establish-session') {
      const accessToken = String(input.access_token || '');
      const refreshToken = String(input.refresh_token || '');
      if (!accessToken || !refreshToken || accessToken.length > 12000 || refreshToken.length > 12000) {
        return send(res, 400, { error: 'The confirmation session is incomplete. Request a new confirmation email.' });
      }
      const refreshed = await supa('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: refreshToken });
      if (!refreshed.ok || !refreshed.data.access_token || !refreshed.data.refresh_token) {
        return send(res, 401, { error: 'This confirmation session has expired. Request a new confirmation email.' });
      }
      const verified = await supa('/auth/v1/user', 'GET', undefined, refreshed.data.access_token);
      if (!verified.ok || !verified.data.id || !verified.data.email_confirmed_at) {
        return send(res, 403, { error: 'Confirm your email address before entering WORLDSERVA.' });
      }
      saveSession(res, refreshed.data);
      return send(res, 200, { ok: true, authenticated: true, message: 'Email confirmed.' });
    }
    if (route === '/api/logout') {
      const value = parseCookies(req.headers.cookie || '')[COOKIE];
      const session = value && unseal(value);
      if (session?.access_token) await supa('/auth/v1/logout', 'POST', {}, session.access_token).catch(() => {});
      res.setHeader('Set-Cookie', clearCookie());
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'Not found.' });
  }

  if (route === '/auth/confirm') {
    const user = authReady() ? await getUser(req, res) : null;
    if (user) { res.writeHead(302, { Location: '/' }); return res.end(); }
    return authPage(res);
  }

  if (route === '/worldserva-logo.svg' || route === '/worldserva-globe.svg') {
    try {
      const asset = route === '/worldserva-logo.svg' ? 'worldserva-logo.svg' : 'worldserva-globe.svg';
      const logo = fs.readFileSync(path.join(ROOT, asset));
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
      return res.end(logo);
    } catch { return send(res, 404, 'Not found.'); }
  }
  if (!authReady()) return authPage(res);
  const user = await getUser(req, res);
  if (!user) return authPage(res);
  if (route === '/login' || route === '/signup') { res.writeHead(302, { Location: '/' }); return res.end(); }

  const file = route === '/' || route === '/index.html' ? 'Index.html' : path.basename(route);
  const allowed = new Set(['Index.html', 'worldserva-ai-icon.svg', 'worldserva-globe.svg', 'worldserva-logo.svg']);
  if (!allowed.has(file)) return send(res, 404, '<!doctype html><title>Not found</title>');
  const full = path.join(ROOT, file);
  try {
    const body = fs.readFileSync(full);
    const type = file.endsWith('.svg') ? 'image/svg+xml' : 'text/html; charset=utf-8';
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': "default-src 'self' data: blob: https:; img-src 'self' data: blob: https:; media-src 'self' blob: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' https:; connect-src 'self' https: wss:; font-src 'self' data: https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self'",
    });
    res.end(body);
  } catch { send(res, 500, '<!doctype html><title>WORLDSERVA</title><p>Website file unavailable.</p>'); }
}
const server = http.createServer((req, res) => {
  handle(req, res).catch(err => {
    console.error('Request failed:', err.message);
    if (!res.headersSent) send(res, 500, { error: 'A server error occurred. Please try again.' });
    else res.end();
  });
});
server.listen(PORT, '0.0.0.0', () => console.log('WORLDSERVA secure gateway listening on ' + PORT));
