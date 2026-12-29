import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const db = new DatabaseSync(process.env.DB_PATH || 'greenmind.db');
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL);`);
const derive = promisify(scrypt);
const sha = t => createHash('sha256').update(t).digest('hex');
const tries = new Map();

function session(userId) {
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(sha(token), userId, Date.now() + 30 * 864e5);
  return token;
}

async function credentials(req, res) {
  const now = Date.now(), recent = (tries.get(req.ip) || []).filter(t => now - t < 600000);
  if (recent.length >= 10) return void res.status(429).json({ error: 'Too many attempts. Wait 10 minutes.' });
  tries.set(req.ip, [...recent, now]);
  const email = String(req.body?.email || '').trim().toLowerCase(), password = String(req.body?.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 || password.length < 8 || password.length > 200)
    return void res.status(400).json({ error: 'Enter a valid email and a password of 8 or more characters.' });
  return { email, password };
}

export async function register(req, res) {
  const c = await credentials(req, res);
  if (!c) return;
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(c.password, salt, 64)).toString('hex');
  try {
    const { lastInsertRowid } = db.prepare('INSERT INTO users(email,salt,hash) VALUES (?,?,?)').run(c.email, salt, hash);
    res.json({ token: session(Number(lastInsertRowid)) });
  } catch { res.status(409).json({ error: 'Could not create the account. Try signing in.' }); }
}

export async function login(req, res) {
  const c = await credentials(req, res);
  if (!c) return;
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(c.email);
  const hash = await derive(c.password, user?.salt || 'none', 64);
  if (!user || !timingSafeEqual(hash, Buffer.from(user.hash, 'hex'))) return res.status(401).json({ error: 'Email or password is wrong.' });
  res.json({ token: session(user.id) });
}

export function requireUser(req, res, next) {
  const token = sha((req.headers.authorization || '').replace('Bearer ', ''));
  const row = db.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?').get(token, Date.now());
  if (!row) return res.status(401).json({ error: 'Sign in from the Profile tab first.' });
  req.userId = row.user_id; req.token = token;
  next();
}

export const getData = (req, res) => res.json({ data: JSON.parse(db.prepare('SELECT data FROM users WHERE id=?').get(req.userId).data) });
export function putData(req, res) {
  const data = req.body?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.values(data).every(v => typeof v === 'string'))
    return res.status(400).json({ error: 'Progress data is invalid.' });
  db.prepare('UPDATE users SET data=? WHERE id=?').run(JSON.stringify(data), req.userId);
  res.json({ ok: true });
}
export function logout(req, res) {
  db.prepare('DELETE FROM sessions WHERE token=?').run(req.token);
  res.json({ ok: true });
}
export function deleteAccount(req, res) {
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(req.userId);
  db.prepare('DELETE FROM users WHERE id=?').run(req.userId);
  res.json({ ok: true });
}
