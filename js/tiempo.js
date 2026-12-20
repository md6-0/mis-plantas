"use strict";
/* Temperatura, humedad y lluvia de cada día: Open-Meteo (gratis y sin clave), con los últimos 60 días y los 16 siguientes.
   Se guarda en el dispositivo. Los días sin dato usan la media del mes en Alicante. */
const MEDIAS = [11.7, 12.3, 14.2, 16.1, 19.1, 22.9, 25.5, 26, 23.5, 19.7, 15.4, 12.6], HUMEDAD = 67;
const LUGAR = { nombre: "Alicante", lat: 38.3452, lon: -0.481 };
let TIEMPO = { lugar: LUGAR, dias: {}, fecha: null, red: null };

function cargarTiempo() { try { const t = JSON.parse(localStorage.getItem("regadera-tiempo")); if (t && t.lugar && t.dias) TIEMPO = { ...TIEMPO, ...t, red: null }; } catch {}
  if (!TIEMPO.fecha && window.PREVISION_GUARDADA && TIEMPO.lugar.nombre === "Alicante") Object.assign(TIEMPO, window.PREVISION_GUARDADA); }
const tiempoDe = iso => { const w = { t: MEDIAS[Number(iso.slice(5, 7)) - 1], h: HUMEDAD, mm: 0, ...TIEMPO.dias[iso], casa: AJUSTES.casa }; w.eto = etoDe(iso, TIEMPO.lugar.lat, w.t, w.min, w.max); w.cae = iso === isoDe(new Date()) ? caida(w) : w.mm; return w; };
/** Lluvia de hoy hasta ahora. Cada hora trae lo caído en la anterior. */
const caida = w => w.horas ? w.horas.slice(0, new Date().getHours() + 1).reduce((a, b) => a + b, 0) : w.mm;
/** Lluvia que se dibuja hoy: la que ya ha caído o la que está cayendo en esta hora. */
const llueveHoy = () => { const w = tiempoDe(isoDe(new Date())); return w.cae + (w.horas && w.horas[new Date().getHours() + 1] || 0); };
async function pedir(url) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } }

async function actualizarTiempo(lugar = TIEMPO.lugar) {
  try {
    const d = (await pedir(`https://api.open-meteo.com/v1/forecast?latitude=${lugar.lat}&longitude=${lugar.lon}&hourly=temperature_2m,relative_humidity_2m,precipitation&past_days=60&forecast_days=16&timezone=auto`)).hourly, suma = {};
    const dias = lugar.nombre === TIEMPO.lugar.nombre ? { ...TIEMPO.dias } : {};
    d.time.forEach((x, i) => { const t = d.temperature_2m[i], h = d.relative_humidity_2m[i]; if (t == null || h == null) return; const s = suma[x.slice(0, 10)] ||= { n: 0, t: 0, h: 0, mm: 0, min: t, max: t, horas: [] }; s.n++; s.min = Math.min(s.min, t); s.max = Math.max(s.max, t); s.t += t; s.h += h; s.mm += d.precipitation[i] || 0; s.horas.push(d.precipitation[i] || 0); });
    for (const k in suma) { const s = suma[k]; if (s.n >= 12) dias[k] = { t: s.t / s.n, h: s.h / s.n, mm: s.mm, min: s.min, max: s.max, ...(k >= isoDe(new Date()) && s.horas.length === 24 ? { horas: s.horas } : {}) }; }
    const viejo = masDias(isoDe(new Date()), -150); for (const k in dias) if (k < viejo) delete dias[k];
    TIEMPO = { lugar, dias, fecha: isoDe(new Date()), hora: Date.now(), red: true };
    try { localStorage.setItem("regadera-tiempo", JSON.stringify(TIEMPO)); } catch {}
  } catch { TIEMPO.red = false; return false; }
  return true;
}
async function buscarLugar(q) { const r = await pedir("https://geocoding-api.open-meteo.com/v1/search?count=5&language=es&name=" + encodeURIComponent(q)); return (r.results || []).map(x => ({ nombre: x.name, zona: [x.admin1, x.country].filter(Boolean).join(", "), lat: x.latitude, lon: x.longitude })); }
