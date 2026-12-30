import { store } from './store.js';

const courses = [
  ['climate', 'Climate basics', 'Greenhouse gases such as carbon dioxide and methane trap heat. Burning fossil fuels is the largest source of the extra carbon dioxide.',
    [['Which is a greenhouse gas?', ['Methane', 'Argon', 'Helium'], 0], ['The largest source of extra CO₂ is', ['Volcanoes', 'Fossil fuels', 'Breathing'], 1]]],
  ['waste', 'Less waste', 'Refuse and reduce come first, then reuse, then recycle. Clean, separated material is far easier to recycle.',
    [['What comes first?', ['Recycle', 'Burn', 'Reduce'], 2], ['Old batteries belong in', ['Special collection', 'Paper recycling', 'Compost'], 0]]],
  ['energy', 'Clean energy', 'Solar and wind make electricity without burning fuel. Saving energy lowers bills and the size of system you need.',
    [['Which is renewable?', ['Coal', 'Wind', 'Diesel'], 1], ['An efficient light is', ['LED', 'Incandescent', 'Halogen'], 0]]],
  ['ai', 'AI and sustainability', 'AI can forecast energy demand and help sort waste. It also uses electricity and water, and can be wrong, so check its advice.',
    [['AI can help', ['Create energy', 'Forecast demand', 'Remove all waste'], 1], ['AI advice should be', ['Checked', 'Always trusted', 'Ignored'], 0]]],
  ['water', 'Saving water', 'Fresh water is limited. Fixing leaks and taking shorter showers saves a lot.', [['What saves water?', ['Fixing leaks', 'Longer showers', 'Running taps'], 0]]],
  ['trees', 'Trees and forests', 'Trees store carbon, cool streets and shelter wildlife.', [['Trees store', ['Plastic', 'Carbon', 'Glass'], 1]]],
  ['air', 'Clean air', 'Smoke from burning waste and fuel harms lungs. Never burn rubbish.', [['Burning rubbish', ['Cleans the air', 'Saves water', 'Pollutes the air'], 2]]],
  ['compost', 'Composting', 'Mix green scraps with dry brown material, keep it moist and turn it.', [['A brown material is', ['Dry leaves', 'Fruit peel', 'Glass'], 0]]],
  ['plastic', 'Plastic pollution', 'Plastic breaks into tiny pieces that stay for a very long time.', [['Best first step?', ['Burn it', 'Use less plastic', 'Bury it'], 1]]],
  ['food', 'Food waste', 'Plan meals, store food well and use leftovers.', [['To cut food waste', ['Buy extra', 'Skip storage', 'Plan meals'], 2]]],
  ['transport', 'Green travel', 'Walking, cycling and shared transport cut emissions per person.', [['Lowest emission trip', ['Cycling', 'Car alone', 'Flying'], 0]]],
  ['solar', 'Solar power', 'Solar panels make electricity from sunlight and work best without shade.', [['Panels work best', ['Indoors', 'Unshaded', 'Under trees'], 1]]],
  ['wind', 'Wind power', 'Turbines turn moving air into electricity.', [['Turbines need', ['Coal', 'Petrol', 'Wind'], 2]]],
  ['ewaste', 'E-waste', 'Old electronics contain valuable and harmful materials. Repair or recycle them.', [['An old phone should go to', ['E-waste collector', 'Kitchen bin', 'A drain'], 0]]],
  ['reuse', 'Reuse and repair', 'Repairing things saves materials and money.', [['Repairing', ['Creates more waste', 'Saves materials', 'Uses new items'], 1]]],
  ['ocean', 'Healthy oceans', 'Litter travels through drains and rivers to the sea.', [['Sea litter often arrives by', ['Clouds', 'Wires', 'Rivers'], 2]]],
  ['soil', 'Living soil', 'Healthy soil grows food and holds water. Compost helps it.', [['What helps soil?', ['Compost', 'Oil', 'Plastic'], 0]]],
  ['bio', 'Biodiversity', 'Many kinds of life keep nature stable. Native plants support local wildlife.', [['Good for local wildlife', ['Bare concrete', 'Native plants', 'Litter'], 1]]],
  ['home', 'Efficient home', 'Shade, airflow and sealed gaps reduce the need for cooling and heating.', [['Lower cooling need with', ['Open fridge', 'Extra heaters', 'Shade'], 2]]],
  ['shopping', 'Smart shopping', 'Buy what you need, choose durable items and carry a bag.', [['A greener choice', ['Durable items', 'Single use items', 'Impulse buys'], 0]]],
  ['health', 'Heat safety', 'In hot weather drink water, seek shade and check on others.', [['In extreme heat', ['Run at noon', 'Seek shade', 'Skip water'], 1]]],
  ['paper', 'Paper wisely', 'Use both sides and keep recyclable paper dry.', [['Recycling paper should be', ['Oily', 'Wet', 'Dry'], 2]]],
  ['water2', 'Rainwater', 'Collected rain can water plants. Cover containers to stop mosquitoes.', [['Rain containers should be', ['Covered', 'Open', 'Dirty'], 0]]],
  ['jobs', 'Green skills', 'Solar installation, repair, recycling and energy auditing are green skills.', [['A green skill is', ['Coal burning', 'Solar installation', 'Littering'], 1]]],
  ['footprint', 'Your footprint', 'A footprint estimates emissions from your choices. Start with the largest source.', [['Start with', ['The smallest source', 'No source', 'The largest source'], 2]]],
  ['methane', 'Methane', 'Rotting food in landfills releases methane, a strong greenhouse gas.', [['Landfill food releases', ['Methane', 'Helium', 'Argon'], 0]]],
  ['ac', 'Cooling wisely', 'A clean filter and a moderate setting reduce air conditioner power use.', [['Help your AC with', ['Open windows', 'A clean filter', 'Lowest setting'], 1]]],
  ['bulbs', 'Lighting', 'LEDs last longer and use less power. Use daylight where possible.', [['Uses least power', ['Halogen lamp', 'Old bulb', 'Daylight'], 2]]],
  ['battery', 'Batteries', 'Rechargeable batteries reduce waste. Never burn batteries.', [['Used batteries go to', ['Special collection', 'Fire', 'River'], 0]]],
  ['community', 'Community action', 'Clean-ups and tree care work better together.', [['Good group action', ['Burning leaves', 'A clean-up', 'Dumping'], 1]]]
];
export const challenges = ['Carry a reusable bottle', 'Switch off unused lights and fans', 'Walk or cycle one short trip', 'Eat one plant-based meal', 'Separate your waste today', 'Take a shorter shower', 'Refuse one single-use bag',
  'Unplug chargers after use', 'Turn the tap off while brushing', 'Pick up three pieces of litter', 'Use both sides of a sheet of paper', 'Water a plant or tree', 'Plan one meal using leftovers', 'Repair or reuse one item', 'Open a window instead of using a fan when cool', 'Use daylight instead of a lamp', 'Share one green tip with a friend', 'Say no to a plastic straw', 'Check one tap for leaks', 'Collect used batteries safely', 'Drink from a refillable glass', 'Donate something you no longer use', 'Delete old files and emails', 'Carry a cloth bag', 'Finish all the food on your plate', 'Take the stairs', 'Wash clothes in a full load', 'Dry clothes in the sun', 'Spend ten minutes outdoors in nature', 'Learn the name of a local plant'];
const progress = () => ({ lessons: [], quizzes: {}, done: {}, ...store.json('progress', {}) });

export function stats() {
  const p = progress();
  const tasks = Object.values(p.done).flat().length;
  const correct = Object.values(p.quizzes).reduce((a, b) => a + b, 0);
  const badges = [
    ['First lesson', p.lessons.length >= 1], ['Scholar', p.lessons.length === courses.length],
    ['Quiz ace', correct === courses.reduce((n, c) => n + c[3].length, 0)], ['Eco starter', tasks >= 1], ['Eco hero', tasks >= 10]
  ];
  return { points: p.lessons.length * 10 + correct * 5 + tasks * 15, lessons: p.lessons.length, total: courses.length, tasks, badges };
}

export function learn(view) {
  let scene, gone = false, selected = 0;
  function draw() {
    const p = progress(), s = stats(), today = new Date().toDateString(), day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    const order = courses.map((_, i) => courses[(day + i) % courses.length]);
    const daily = [0, 1, 2].map(i => (day * 3 + i) % challenges.length);
    view.querySelector('#body').innerHTML = `
      <section class="panel"><h2>${s.points} points</h2><p>${s.lessons} of ${s.total} lessons complete</p><progress max="${s.total}" value="${s.lessons}"></progress></section>
      <section class="panel"><h3>Today's challenges</h3>${daily.map(i => `<label class="check"><input type="checkbox" data-c="${i}" ${p.done[today]?.includes(i) ? 'checked disabled' : ''}>${challenges[i]}</label>`).join('')}</section>
      <h3>Today's lesson first</h3>${order.map(([id, title, text, qs]) => `<details class="panel" data-id="${id}"><summary>${title}${p.lessons.includes(id) ? ' ✓' : ''}</summary><p>${text}</p>
        <form data-id="${id}">${qs.map(([q, opts], n) => `<fieldset><legend>${q}</legend>${opts.map((o, i) => `<label class="check"><input type="radio" name="q${n}" value="${i}" required>${o}</label>`).join('')}</fieldset>`).join('')}
        <button>Check answers</button><p role="status">${id in p.quizzes ? `Best score: ${p.quizzes[id]} of ${qs.length}` : ''}</p></form></details>`).join('')}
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
