import { startRouter } from './router.js';
import { store, sync } from './store.js';

const $ = s => document.querySelector(s);
const root = document.documentElement;

function setTheme(t) {
  root.dataset.theme = t;
  $('#theme').textContent = t === 'dark' ? 'Light theme' : 'Dark theme';
}
setTheme(store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next); store.set('theme', next);
};

startRouter($('#view'), $('nav'));

// Sync first so server progress is not overwritten, then count today
sync().then(() => {
  store.set('days', JSON.stringify([...new Set([...store.json('days', []), new Date().toDateString()])]));
  dispatchEvent(new Event('hashchange'));
});

let dispose, done = false;
function enter() {
  if (done) return;
  done = true;
  $('#shell').hidden = false;
  $('#splash').classList.add('out');
  setTimeout(() => { dispose?.(); $('#splash').remove(); }, 500);
}
$('#skip').onclick = enter;
setTimeout(enter, 4500);

// Dynamic import: the app still opens if WebGL or Three.js fails.
import('./splash3d.js')
  .then(m => { if (!done) dispose = m.createSplash($('#stage')); })
  .catch(err => {
    console.warn('3D unavailable', err);
    $('#stage').innerHTML = '<svg viewBox="0 0 24 24" aria-label="Leaf"><path d="M4 20C3 9 10 4 21 3c1 11-6 18-15 16z"/></svg>';
  });

if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
