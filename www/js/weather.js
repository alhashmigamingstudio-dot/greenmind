import { store } from './store.js';

const get = async url => { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(); return r.json(); };
const sky = c => c === 0 ? '☀️ Clear' : c <= 3 ? '⛅ Cloudy' : c <= 48 ? '🌫️ Fog' : c <= 67 || (c >= 80 && c <= 82) ? '🌧️ Rain' : c <= 86 ? '❄️ Snow' : '⛈️ Storm';

export function weather(box) {
  box.innerHTML = `<h3>Today's weather</h3><div class="w" role="status"></div>
    <form><label>Your city<input maxlength="60" autocomplete="address-level2"></label><button>Show weather</button></form>
    <p><small>Weather data: Open-Meteo.com</small></p>`;
  const out = box.querySelector('.w'), input = box.querySelector('input');
  async function show(city) {
    out.textContent = 'Loading…';
    try {
      const place = (await get(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`)).results?.[0];
      if (!place) { out.textContent = 'City not found. Check the spelling.'; return; }
      const d = await get(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&timezone=auto&forecast_days=3&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`);
      const c = d.current, day = d.daily;
      const tip = day.precipitation_probability_max[0] > 50 ? 'Rain is likely: skip watering plants today.'
        : c.temperature_2m > 32 ? 'Hot day: close curtains, use fans first and drink water.'
        : c.temperature_2m < 12 ? 'Cool day: wear a layer before using a heater.'
        : 'Mild day: a good time to walk or cycle.';
      out.innerHTML = `<p class="big">${Math.round(c.temperature_2m)}°C</p><p class="place"></p>
        <p>${sky(c.weather_code)} · Humidity ${c.relative_humidity_2m}% · Wind ${Math.round(c.wind_speed_10m)} km/h</p>
        <div class="days">${day.time.map((t, i) => `<div>${i ? new Date(t + 'T12:00').toLocaleDateString('en', { weekday: 'short' }) : 'Today'}<br>${sky(day.weather_code[i]).split(' ')[0]}<br>${Math.round(day.temperature_2m_max[i])}° / ${Math.round(day.temperature_2m_min[i])}°</div>`).join('')}</div>
        <p>🌱 ${tip}</p>`;
      out.querySelector('.place').textContent = place.name;
      store.set('city', city);
    } catch { out.textContent = 'Weather is unavailable. Check your internet.'; }
  }
  box.querySelector('form').onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (v) show(v); };
  const saved = store.get('city');
  if (saved) { input.value = saved; show(saved); } else out.textContent = 'Type your city to see the weather.';
}
