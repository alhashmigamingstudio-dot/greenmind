import { home, profile } from './views.js';

import { tools } from './tools.js';
import { assistant } from './assistant.js';

import { learn } from './learn.js';

import { more } from './extras.js';

function gamesRoute(view) {
  let stop, gone = false;
  import('./games.js').then(m => { if (!gone) stop = m.games(view); })
    .catch(() => { view.textContent = 'Games could not load.'; });
  return () => { gone = true; stop?.(); };
}

// Route table: later phases replace `text` with a render function per module.
export const routes = {
  home:      { label:'Home', icon:'M3 11l9-8 9 8M5 10v10h14V10', render:home },
  assistant: { label:'Assistant', icon:'M4 5h16v11H9l-5 4z', render:assistant },
  tools:     { label:'Tools', icon:'M5 19C5 9 11 5 20 4c0 10-5 15-12 14M5 20l8-9', render:tools },
  learn:     { label:'Learn', icon:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', render:learn },
  more: { hidden:true, render:more },
  games: { hidden:true, render:gamesRoute },
  profile:   { label:'Profile', icon:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0', render:profile }
};

export function startRouter(view, nav) {
  nav.innerHTML = Object.entries(routes).filter(([, r]) => !r.hidden).map(([id, r]) =>
    `<a href="#${id}" data-id="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r.icon}"/></svg>${r.label}</a>`).join('');
  let cleanup;
  const show = () => {
    const key = location.hash.slice(1);
    const id = Object.hasOwn(routes, key) ? key : 'home';
    cleanup?.();
    cleanup = undefined;
    const route = routes[id];
    if (route.render) cleanup = route.render(view);
    else view.innerHTML = `<section class="panel"><h2>${route.title}</h2><p>${route.text}</p></section>`;
    view.scrollTop = 0;
    view.animate?.(matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : [{opacity:0},{opacity:1}], 250);
    nav.querySelectorAll('a').forEach(a =>
      a.dataset.id === id ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  };
  addEventListener('hashchange', show);
  show();
}
