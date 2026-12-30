import { store, api } from './store.js';

function shrink(file) {
  return createImageBitmap(file).then(img => {
    const k = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .8).split(',')[1];
  });
}

export function assistant(view) {
  let history = [];
  try { history = JSON.parse(store.get('chat')) || []; } catch { /* reset */ }
  view.innerHTML = `<div id="orb" role="img" aria-label="3D assistant avatar"></div><h2>AI Green Assistant</h2><div id="log" aria-live="polite"></div>
    <div class="chips"><button type="button">Give me 3 ways to cut my carbon footprint</button><button type="button">How do I start composting?</button></div>
    <form><label>Message<input id="q" maxlength="4000" autocomplete="off"></label>
    <label>Waste photo (optional)<input id="photo" type="file" accept="image/*"></label><button>Send</button></form>
    <p id="status" role="status"></p><button id="clear" type="button">Clear chat</button>`;
  const $ = s => view.querySelector(s);
  const add = m => {
    const p = Object.assign(document.createElement('p'), { className: 'msg ' + m.role, textContent: m.content.replace(/\*\*/g, '') });
    $('#log').append(p); p.scrollIntoView({ block: 'nearest' });
    if (m.role !== 'assistant') return;
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: 'Save' });
    b.onclick = () => {
      store.set('saved', JSON.stringify([...new Set([m.content, ...store.json('saved', [])])].slice(0, 20)));
      b.textContent = 'Saved';
    };
    $('#log').append(b);
  };
  history.forEach(add);
  let busy = false, avatar, gone = false;
  import('./scene3d.js')
    .then(m => { if (!gone) { avatar = m.createScene($('#orb'), 'bot'); avatar.set(busy); } })
    .catch(() => { $('#orb').textContent = '3D avatar is not available.'; });
  async function send(text) {
    const file = $('#photo').files[0];
    text = text.trim() || (file ? 'What is this and how should I dispose of it?' : '');
    if (!text || busy) return;
    busy = true; avatar?.set(true); $('#status').textContent = 'Thinking…';
    try {
      const image = file ? await shrink(file) : undefined;
      const user = { role: 'user', content: text };
      const data = await api('chat', 'POST', { messages: [...history.slice(-18), user], image });
      const reply = { role: 'assistant', content: data.reply.slice(0, 4000) };
      history = [...history, user, reply].slice(-18);
      store.set('chat', JSON.stringify(history));
      add(user); add(reply);
      $('#q').value = ''; $('#photo').value = ''; $('#status').textContent = '';
    } catch (err) {
      $('#status').textContent = err.message;
    } finally { busy = false; avatar?.set(false); }
  }
  $('form').onsubmit = e => { e.preventDefault(); send($('#q').value); };
  view.querySelectorAll('.chips button').forEach(b => b.onclick = () => send(b.textContent));
  $('#clear').onclick = () => { if (busy) return; history = []; store.set('chat', '[]'); $('#log').textContent = ''; };
  return () => { gone = true; avatar?.dispose(); };
}
