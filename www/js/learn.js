import { store } from './store.js';

const courses = [
  ['climate', 'Climate basics', 'Greenhouse gases such as carbon dioxide and methane trap heat. Burning fossil fuels is the largest source of the extra carbon dioxide.',
    [['Which is a greenhouse gas?', ['Methane', 'Argon', 'Helium'], 0], ['The largest source of extra CO₂ is', ['Volcanoes', 'Fossil fuels', 'Breathing'], 1]]],
  ['waste', 'Less waste', 'Refuse and reduce come first, then reuse, then recycle. Clean, separated material is far easier to recycle.',
    [['What comes first?', ['Recycle', 'Burn', 'Reduce'], 2], ['Old batteries belong in', ['Special collection', 'Paper recycling', 'Compost'], 0]]],
  ['energy', 'Clean energy', 'Solar and wind make electricity without burning fuel. Saving energy lowers bills and the size of system you need.',
    [['Which is renewable?', ['Coal', 'Wind', 'Diesel'], 1], ['An efficient light is', ['LED', 'Incandescent', 'Halogen'], 0]]],
  ['ai', 'AI and sustainability', 'AI can forecast energy demand and help sort waste. It also uses electricity and water, and can be wrong, so check its advice.',
    [['AI can help', ['Create energy', 'Forecast demand', 'Remove all waste'], 1], ['AI advice should be', ['Checked', 'Always trusted', 'Ignored'], 0]]]
];
export const challenges = ['Carry a reusable bottle', 'Switch off unused lights and fans', 'Walk or cycle one short trip', 'Eat one plant-based meal', 'Separate your waste today', 'Take a shorter shower', 'Refuse one single-use bag'];
const progress = () => ({ lessons: [], quizzes: {}, done: {}, ...store.json('progress', {}) });

export function stats() {
  const p = progress();
  const tasks = Object.values(p.done).flat().length;
  const correct = Object.values(p.quizzes).reduce((a, b) => a + b, 0);
  const badges = [
    ['First lesson', p.lessons.length >= 1], ['Scholar', p.lessons.length === courses.length],
    ['Quiz ace', correct === courses.length * 2], ['Eco starter', tasks >= 1], ['Eco hero', tasks >= 10]
  ];
  return { points: p.lessons.length * 10 + correct * 5 + tasks * 15, lessons: p.lessons.length, total: courses.length, tasks, badges };
}

export function learn(view) {
  let scene, gone = false, selected = 0;
  function draw() {
    const p = progress(), s = stats(), today = new Date().toDateString(), day = Math.floor(Date.now() / 864e5);
    const daily = [0, 1, 2].map(i => (day + i) % challenges.length);
    view.querySelector('#body').innerHTML = `
      <section class="panel"><h2>${s.points} points</h2><p>${s.lessons} of ${s.total} lessons complete</p><progress max="${s.total}" value="${s.lessons}"></progress></section>
      <section class="panel"><h3>Today's challenges</h3>${daily.map(i => `<label class="check"><input type="checkbox" data-c="${i}" ${p.done[today]?.includes(i) ? 'checked disabled' : ''}>${challenges[i]}</label>`).join('')}</section>
      ${courses.map(([id, title, text, qs]) => `<details class="panel" data-id="${id}"><summary>${title}${p.lessons.includes(id) ? ' ✓' : ''}</summary><p>${text}</p>
        <form data-id="${id}">${qs.map(([q, opts], n) => `<fieldset><legend>${q}</legend>${opts.map((o, i) => `<label class="check"><input type="radio" name="q${n}" value="${i}" required>${o}</label>`).join('')}</fieldset>`).join('')}
        <button>Check answers</button><p role="status">${id in p.quizzes ? `Best score: ${p.quizzes[id]} of 2` : ''}</p></form></details>`).join('')}
      <h3>Badges</h3><div class="chips">${s.badges.map(([n, got], i) => `<button data-b="${i}" aria-pressed="${i === selected}">${n}${got ? ' ✓' : ' (locked)'}</button>`).join('')}</div>`;
    scene?.set(s.badges[selected][1]);
    view.querySelectorAll('[data-c]').forEach(box => box.onchange = () => {
      const q = progress(), i = Number(box.dataset.c);
      q.done[today] = [...new Set([...(q.done[today] || []), i])];
      store.set('progress', JSON.stringify(q)); store.log('Challenge', challenges[i]); draw();
    });
    view.querySelectorAll('form').forEach(form => form.onsubmit = e => {
      e.preventDefault();
      const q = progress(), id = form.dataset.id, qs = courses.find(c => c[0] === id)[3];
      const score = qs.filter(([, , a], n) => Number(new FormData(form).get('q' + n)) === a).length;
      q.quizzes[id] = Math.max(score, q.quizzes[id] || 0);
      if (score === qs.length && !q.lessons.includes(id)) q.lessons.push(id);
      store.set('progress', JSON.stringify(q)); store.log('Quiz', `${id}: ${score} of ${qs.length}`); draw();
      const open = view.querySelector(`details[data-id="${id}"]`);
      open.open = true;
      open.querySelector('[role=status]').textContent = `You scored ${score} of ${qs.length}.`;
    });
    view.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { selected = Number(b.dataset.b); draw(); });
  }
  view.innerHTML = '<div id="body"></div><div id="scene" role="img" aria-label="3D trophy. Gold when the selected badge is earned."></div>';
  draw();
  import('./scene3d.js').then(m => {
    if (gone) return;
    scene = m.createScene(view.querySelector('#scene'), 'trophy');
    scene.set(stats().badges[selected][1]);
  }).catch(() => { view.querySelector('#scene').textContent = '3D trophy is not available.'; });
  return () => { gone = true; scene?.dispose(); };
}
