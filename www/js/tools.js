import { store } from './store.js';

// Rough planning factors, not audited data
const carbonFields = [
  ['kwh', 'Electricity (kWh per month)', .45], ['car', 'Car (km per month)', .18],
  ['bike', 'Motorbike (km per month)', .07], ['bus', 'Bus or train (km per month)', .08],
  ['fly', 'Flights (hours per year)', 90 / 12]
];
const diets = { 'Plant-based': 115, 'Mixed': 170, 'Meat-heavy': 225 };
const waste = [
  ['Plastic', 'Rinse, dry and flatten bottles. Check which plastics your local collector takes.'],
  ['Paper', 'Keep it clean and dry. Greasy or food-soiled paper does not belong in recycling.'],
  ['Glass', 'Rinse and keep separate. Wrap broken glass and label it.'],
  ['Metal', 'Rinse cans. Scrap dealers often buy aluminium and steel.'],
  ['Organic', 'Compost fruit and vegetable scraps and garden waste.'],
  ['E-waste', 'Never bin phones or chargers. Take them to an e-waste collector or repair shop.'],
  ['Hazardous', 'Batteries, paint and medicines need special collection. Do not burn or pour away.']
];
const appliances = [['Fans', 75], ['LED bulbs', 10], ['Air conditioner', 1500], ['Fridge (average draw)', 60], ['TV', 100], ['Iron', 1000]];

const num = i => Math.min(Math.max(Number(i.value) || 0, 0), 100000);
const bars = rows => {
  const max = Math.max(...rows.map(r => r[1]), 1);
  return rows.map(([n, v]) => `<div class="bar"><span>${n}: ${v.toFixed(0)}</span><i style="width:${v / max * 100}%"></i></div>`).join('');
};
export function tools(view) {
  view.innerHTML = `<div class="tabs">${['carbon', 'waste', 'energy'].map(t => `<button data-t="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <div id="scene" role="img"></div><div id="body"></div>`;
  const $ = s => view.querySelector(s);
  let scene, run = 0;

  async function show(tab) {
    const mine = ++run;
    scene?.dispose(); scene = undefined;
    view.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab));
    $('#scene').setAttribute('aria-label', `3D ${tab} illustration`);
    ({ carbon, waste: wasteUI, energy })[tab]();
    try {
      const { createScene } = await import('./scene3d.js');
      if (mine === run) scene = createScene($('#scene'), { carbon: 'earth', waste: 'recycle', energy: 'energy' }[tab]);
    } catch { $('#scene').textContent = '3D view is not available on this device.'; }
  }

  function carbon() {
    $('#body').innerHTML = `<form class="panel">${carbonFields.map(([id, label]) => `<label>${label}<input type="number" min="0" id="${id}" inputmode="decimal" value="0"></label>`).join('')}
      <label>Diet<select id="diet">${Object.keys(diets).map(d => `<option>${d}</option>`).join('')}</select></label>
      <button>Calculate footprint</button></form><section class="panel" id="out" hidden></section>`;
    $('form').onsubmit = e => {
      e.preventDefault();
      const rows = carbonFields.map(([id, label, f]) => [label.split(' (')[0], num($('#' + id)) * f]);
      rows.push(['Diet', diets[$('#diet').value]]);
      const total = rows.reduce((s, r) => s + r[1], 0);
      const top = rows.reduce((a, b) => b[1] > a[1] ? b : a)[0];
      const advice = { Electricity: 'Cut cooling and standby use first.', Car: 'Share rides or combine trips.', Motorbike: 'Combine errands and keep tyres inflated.', 'Bus or train': 'Walk short legs where safe.', Flights: 'Fly less often where you can.', Diet: 'Try more plant-based meals.' };
      $('#out').hidden = false;
      $('#out').innerHTML = `<p class="big">${total.toFixed(0)}</p><p>kg CO₂ per month (rough estimate)</p>${bars(rows)}<p>Biggest source: ${top}. ${advice[top]}</p>`;
      scene?.set(Math.min(total / 800, 1));
      store.log('Carbon', `${total.toFixed(0)} kg CO₂ per month`);
    };
  }

  function wasteUI() {
    $('#body').innerHTML = `<div class="chips">${waste.map((w, i) => `<button data-i="${i}">${w[0]}</button>`).join('')}</div>
      <section class="panel" id="out"><p>Choose a waste type.</p></section>
      <a class="panel" href="#assistant">Not sure? Send a photo to the Assistant</a>`;
    view.querySelectorAll('.chips button').forEach(b => b.onclick = () => {
      const [name, how] = waste[b.dataset.i];
      $('#out').innerHTML = `<h3>${name}</h3><p>${how}</p>`;
    });
  }

  function energy() {
    $('#body').innerHTML = `<form class="panel">${appliances.map(([n, w], i) => `<fieldset><legend>${n} (${w} W)</legend>
      <label>How many<input type="number" min="0" class="q" value="0"></label><label>Hours a day<input type="number" min="0" max="24" class="h" value="0"></label></fieldset>`).join('')}
      <button>Estimate usage</button></form><section class="panel" id="out" hidden></section>
      <section class="panel"><h3>Renewable energy</h3><p>Solar panels turn sunlight into electricity and work best unshaded. Wind turbines need steady, open wind. Cutting waste first means a smaller, cheaper system.</p></section>`;
    $('form').onsubmit = e => {
      e.preventDefault();
      const qs = view.querySelectorAll('.q'), hs = view.querySelectorAll('.h');
      const rows = appliances.map(([n, w], i) => [n, num(qs[i]) * w * Math.min(num(hs[i]), 24) * 30 / 1000]);
      const total = rows.reduce((s, r) => s + r[1], 0);
      const top = rows.reduce((a, b) => b[1] > a[1] ? b : a)[0];
      $('#out').hidden = false;
      $('#out').innerHTML = total ? `<p class="big">${total.toFixed(0)}</p><p>kWh per month (estimate)</p>${bars(rows)}<p>Start with ${top}: using it one hour less a day makes the biggest difference to check first.</p>` : '<p>Enter a quantity and hours first.</p>';
      if (total) store.log('Energy', `${total.toFixed(0)} kWh per month`);
    };
  }

  view.querySelectorAll('.tabs button').forEach(b => b.onclick = () => show(b.dataset.t));
  show('carbon');
  return () => { run++; scene?.dispose(); };
}
