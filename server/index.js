import express from 'express';
import { fileURLToPath } from 'node:url';
import { chat } from './chat.js';

try { process.loadEnvFile(); } catch { /* no .env file */ }

const app = express();
const www = fileURLToPath(new URL('../www', import.meta.url));
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
// The Android app calls from https://localhost
app.use('/api', (req, res, next) => {
  if (req.headers.origin === 'https://localhost') res.set({ 'Access-Control-Allow-Origin': 'https://localhost',
    'Access-Control-Allow-Headers': 'content-type, authorization', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE' });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.static(www));
app.get('/api/health', (_req, res) => res.json({ ok: true }));
// API keys stay on the server
// Imported after .env is loaded so DB_PATH applies
const auth = await import('./auth.js');
const json = express.json({ limit: '2mb' });
const safe = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
app.post('/api/register', json, safe(auth.register));
app.post('/api/login', json, safe(auth.login));
app.post('/api/logout', auth.requireUser, auth.logout);
app.get('/api/data', auth.requireUser, auth.getData);
app.put('/api/data', auth.requireUser, json, auth.putData);
app.delete('/api/account', auth.requireUser, auth.deleteAccount);
app.post('/api/chat', auth.requireUser, json, safe(chat));
app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: 'The request could not be processed.' });
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`GreenMind: http://localhost:${port}`));
