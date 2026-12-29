import { API_BASE } from './config.js';

const SYNCED = ['name', 'days', 'activity', 'chat', 'progress', 'saved'];
let timer;
const raw = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del: k => { try { localStorage.removeItem(k); } catch { /* ignore */ } }
};

export const store = {
  get: raw.get,
  set(k, v) {
    const ok = raw.set(k, v);
    if (SYNCED.includes(k) && raw.get('token')) {
      raw.set('dirty', String(Date.now()));
      clearTimeout(timer);
      timer = setTimeout(push, 800);
    }
    return ok;
  },
  json(k, fallback) { try { return JSON.parse(raw.get(k)) ?? fallback; } catch { return fallback; } },
  log(type, summary) {
    this.set('activity', JSON.stringify([{ type, summary, at: Date.now() }, ...this.json('activity', [])].slice(0, 50)));
  }
};

export async function api(path, method = 'GET', body) {
  let res, data;
  try {
    const token = raw.get('token');
    res = await fetch(API_BASE + '/api/' + path, { method, signal: AbortSignal.timeout(50000),
      headers: { 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body) });
    data = await res.json();
  } catch { throw new Error('No connection to the server. Try again.'); }
  if (res.status === 401 && path !== 'login') raw.del('token');
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export async function push() {
  const stamp = raw.get('dirty');
  const data = Object.fromEntries(SYNCED.map(k => [k, raw.get(k)]).filter(([, v]) => v !== null));
  try {
    await api('data', 'PUT', { data });
    if (raw.get('dirty') === stamp) raw.del('dirty');
    return true;
  } catch { return false; } // stays dirty and retries on next start
}
export async function pull() {
  const { data } = await api('data');
  if (raw.get('dirty')) return;
  SYNCED.forEach(k => typeof data[k] === 'string' ? raw.set(k, data[k]) : raw.del(k));
}
export async function sync() {
  if (!raw.get('token')) return;
  try { raw.get('dirty') ? await push() : await pull(); } catch { /* offline */ }
}
export async function signIn(mode, email, password) {
  const { token } = await api(mode, 'POST', { email, password });
  raw.set('token', token);
  if (mode === 'register') await push(); // keep this device's progress
  else { raw.del('dirty'); await pull(); }
}
export async function signOut() {
  clearTimeout(timer);
  if (raw.get('dirty') && !(await push())) {
    if (raw.get('token')) throw new Error('Unsaved progress. Reconnect, then sign out.');
    return; // session expired: keep unsynced progress on this device
  }
  await api('logout', 'POST').catch(() => {});
  [...SYNCED, 'token', 'dirty'].forEach(raw.del);
}
export async function deleteAccount() {
  await api('account', 'DELETE');
  clearTimeout(timer);
  [...SYNCED, 'token', 'dirty'].forEach(raw.del);
}
