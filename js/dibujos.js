"use strict";
/* Dibujo de cada planta en su maceta de cristal. La maceta es el medidor: el agua llega hasta el nivel que queda.
   La planta también informa: cuanto más seca, más se vencen los tallos y más amarillean las hojas. */

/** Azar repetible a partir del id, para que cada planta tenga siempre la misma forma. */
function azar(txt) { let s = 7; for (const c of txt) s = (s * 31 + c.charCodeAt(0)) % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function mezcla(a, b, k) { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); }

function dibujoPlanta(e, id, nivel) {
  const r = azar(id), seca = 1 - nivel, v = seca * seca;   // v: cuánto se vence (0 a 1)
  const X = 80, Y = 154, n = x => x.toFixed(1), rad = a => a * Math.PI / 180;
  const c1 = mezcla(e.hoja, "#c2a552", v * 0.62), c2 = mezcla(c1, "#0e2d1d", 0.22), c3 = mezcla(c1, "#ffffff", 0.2), tallo = mezcla(c1, "#4b3a20", 0.35);
  const tono = () => [c1, c1, c2, c3][Math.floor(r() * 4)];
  const hoja = (x, y, a, l, w, c) => `<path d="M0 0C${n(w)} ${n(-l * .3)} ${n(w * .8)} ${n(-l * .8)} 0 ${n(-l)}C${n(-w * .8)} ${n(-l * .8)} ${n(-w)} ${n(-l * .3)} 0 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" fill="${c || tono()}"/>`;
  const cae = a => a + Math.sign(a || 1) * v * 42;
  /* Tallo curvo: devuelve su trazo y cómo hallar un punto (t de 0 a 1) */
  const rama = (a, l, g = 3, x0 = X, y0 = Y) => { const b = cae(a), x2 = x0 + Math.sin(rad(b)) * l, y2 = y0 - Math.cos(rad(b)) * l, cx = x0 + Math.sin(rad(a * .4)) * l * .55, cy = y0 - l * .62;
    return { svg: `<path d="M${n(x0)} ${n(y0)}Q${n(cx)} ${n(cy)} ${n(x2)} ${n(y2)}" fill="none" stroke="${tallo}" stroke-width="${g}" stroke-linecap="round"/>`, x: x2, y: y2, a: b, en: t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y2] }; };
  const abanico = (k, ang, f) => Array.from({ length: k }, (_, i) => f(k > 1 ? -ang + 2 * ang * i / (k - 1) : 0, i)).join("");
  const F = {
    espada: () => abanico(8, 25, a => hoja(X + a * .9, Y + 4, a * (1 + v * .7), 88 + r() * 48, 9)),
    aloe: () => abanico(10, 78, a => hoja(X + a * .25, Y + 2, a * (1 + v * .25), 48 + (80 - Math.abs(a)) * .45 + r() * 10, 10)),
    cebra: () => [[-33, .6, 7], [34, .64, 7], [0, 1, 9]].map(([dx, g, k]) => abanico(k, 80, (a, i) => { const z = Math.abs(a), l = (46 + (84 - z) * .34 + (i % 2) * 9 + r() * 6) * g, w = (11.5 - 3.5 * v) * g, c = [c1, c2, mezcla(c1, "#ffffff", .1)][i % 3]; let h = hoja(0, 0, 0, l, w, c);
      for (let t = .14 + (i * .37 % 1) * .11; t < .84; t += .115 / g) { const q = w * .62 * Math.sqrt(1 - t); h += `<path d="M${n(-q * .72)} ${n(-l * t)}H${n(q * .72)}" stroke="${mezcla("#f4f7ea", c, v * .45)}" stroke-width="${n(1.9 * g)}" stroke-dasharray="${n(1.6 * g)} ${n(2.4 * g)}" stroke-linecap="round"/>`; }
      return `<g transform="translate(${n(X + dx + a * .06)} ${Y + 3}) rotate(${n(a * (1 - v * .28))})">${h}</g>`; })).join(""),
    cactus: () => { const w = 40 - 10 * v, b = (x, y, an, al) => `<rect x="${n(x - an / 2)}" y="${n(y - al)}" width="${n(an)}" height="${n(al)}" rx="${n(an / 2)}" fill="${c1}"/><path d="M${n(x)} ${n(y - al + 12)}V${n(y - 6)}M${n(x - an * .25)} ${n(y - al + 16)}V${n(y - 6)}M${n(x + an * .25)} ${n(y - al + 16)}V${n(y - 6)}" stroke="${c3}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>`;
      return `<path d="M${X - 12} 112H44V84M${X + 12} 98H118V66" fill="none" stroke="${c2}" stroke-width="${n(20 - 5 * v)}" stroke-linecap="round" stroke-linejoin="round"/>` + b(X, Y + 1, w, 108) + `<circle cx="${X}" cy="44" r="9" fill="#ef5d8f"/>`; },
    colgante: () => abanico(7, 62, a => { const t = rama(a, 46 + r() * 34, 2.5); let h = t.svg; for (let k = 1; k <= 4; k++) { const [x, y] = t.en(k / 4); h += hoja(x, y, t.a + (k % 2 ? 62 : -48) + v * 40, 24, 12); } return h; })
      + [-1, 1].map(s => { let h = `<path d="M${X + s * 30} 152Q${X + s * 58} 146 ${X + s * 57} 208" fill="none" stroke="${tallo}" stroke-width="2.5"/>`; for (let k = 0; k < 4; k++) h += hoja(X + s * (54 + k % 2 * 5), 160 + k * 14, s * (k % 2 ? 110 : 190) + r() * 20, 22, 11); return h; }).join(""),
    monstera: () => abanico(7, 46, (a, i) => { const t = rama(a, 50 + (i % 2 ? 30 : 2) + r() * 10, 3.5), c = tono(), g = 1.05 - Math.abs(a) * .003, k = t.a * .9 + v * Math.sign(a || 1) * 40; let h = "";
      for (const s of [-1, 1]) for (const [y, an, l] of [[4, 128, 20], [0, 98, 27], [-9, 72, 28], [-18, 48, 26], [-26, 26, 21]]) h += hoja(0, y, s * an, l, 8.6, c);
      return t.svg + `<g transform="translate(${n(t.x)} ${n(t.y)}) rotate(${n(k)}) scale(${n(g)})">${hoja(0, 10, 0, 56, 17, c)}${h}<path d="M0 4V-40" stroke="${c3}" stroke-width="1.5"/></g>`; }),
    helecho: () => abanico(11, 86, a => { const l = 84 - Math.abs(a) * .12 + r() * 14, t = rama(a, l, 2), c = tono(); let h = t.svg; for (let k = 2; k <= 11; k++) { const [x, y] = t.en(k / 11), L = 15 - k; h += hoja(x, y, t.a * k / 11 + 72, L + 2, 3.4, c) + hoja(x, y, t.a * k / 11 - 72, L + 2, 3.4, c); } return h; }),
    espata: () => abanico(11, 62, a => { const t = rama(a, 40 + r() * 26, 2.5); return t.svg + hoja(t.x, t.y, t.a, 44, 12); }) + [-13, 9, 30].map(a => { const t = rama(a, 112 + r() * 10, 2.5); return t.svg + hoja(t.x, t.y + 4, t.a + 14, 34, 13, mezcla(e.flor || "#ffffff", "#c9b98a", v * .7)) + hoja(t.x, t.y, t.a, 16, 2.5, "#e9c53d"); }).join(""),
    orquidea: () => [-78, -50, 52, 80].map(a => hoja(X, Y + 2, cae(a), 52, 12)).join("") + [[-6, 118], [20, 96]].map(([a, l]) => { const t = rama(a, l, 2.5); let h = t.svg; for (let k = 0; k < 4; k++) { const [x, y] = t.en(1 - k * .17), p = mezcla("#e0479e", "#b98a6a", v * .6); h += `<g transform="translate(${n(x + (k % 2 ? 7 : -7))} ${n(y)})">${[0, 72, 144, 216, 288].map(z => hoja(0, 0, z, 13, 6, p)).join("")}<circle r="3.4" fill="#ffe08a"/></g>`; } return h; }).join(""),
    mata: () => abanico(11, 56, a => { const t = rama(a, 48 + r() * 42, 2.5); let h = t.svg; for (let k = 2; k <= 4; k++) { const [x, y] = t.en(k / 4); h += hoja(x, y, t.a + 58 + v * 40, 21, 9) + hoja(x, y, t.a - 58 + v * 40, 21, 9); } return h + hoja(t.x, t.y, t.a, 20, 9); }),
    flores: () => F.mata() + [-34, -10, 16, 40].map(a => { const t = rama(a, 106 - Math.abs(a) * .5 + r() * 8, 2.5), p = mezcla(e.flor, "#8a6a4a", v * .6), q = e.bola || 1; return t.svg + [[0, 0], [-9, 4], [9, 4], [-5, -8], [6, -7]].map(([x, y], i) => `<circle cx="${n(t.x + x * q)}" cy="${n(t.y + y * q)}" r="${n(7.5 * q)}" fill="${i % 2 ? mezcla(p, "#ffffff", .22) : p}"/>`).join(""); }).join(""),
    espigas: () => abanico(17, 46, a => { const l = 82 + r() * 40, t = rama(a, l, 2), p = mezcla(e.flor, "#8a7a5a", v * .6); let h = t.svg; for (let k = 2; k <= 7; k++) { const [x, y] = t.en(k / 13); h += hoja(x, y, t.a + (k % 2 ? 40 : -40), 13, 2.6); } for (let k = 0; k < 5; k++) { const [x, y] = t.en(1 - k * .065); h += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${3.2 + k * .4}" ry="3.6" fill="${k % 2 ? p : mezcla(p, "#ffffff", .25)}"/>`; } return h; }),
    tronco: () => [[-19, 92], [19, 62], [1, 30]].map(([dx, alto]) => { const x = X + dx, y = Y - alto; let h = `<path d="M${x} ${Y + 4}V${y}" stroke="${mezcla("#a98255", "#6d5136", v * .4)}" stroke-width="12"/><path d="M${x - 5} ${Y - 12}h10M${x - 5} ${Y - 28}h10${alto > 50 ? `M${x - 5} ${Y - 46}h10` : ""}" stroke="#6d5136" stroke-width="1.5"/>`;
      return h + abanico(9, 88, a => { const l = 31 + (90 - Math.abs(a)) * .1 + r() * 6, b = a + Math.sign(a || 1) * v * 30, q = Math.sin(rad(b)), k = -Math.cos(rad(b)), c = tono(); return `<path d="M${n(x)} ${n(y + 3)}Q${n(x + q * l * .55)} ${n(y + k * l * .9 - 7)} ${n(x + q * l)} ${n(y + k * l * .85 + 3 + v * 14)}" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/><path d="M${n(x)} ${n(y + 3)}Q${n(x + q * l * .55)} ${n(y + k * l * .9 - 7)} ${n(x + q * l)} ${n(y + k * l * .85 + 3 + v * 14)}" fill="none" stroke="${mezcla(c, "#f0e68c", .45)}" stroke-width="1.6" stroke-linecap="round"/>`; }); }).join(""),
    palma: () => abanico(9, 62, a => { const t = rama(a, 128 - Math.abs(a) * .5 + r() * 8, 2.6), c = tono(); let h = t.svg; for (let k = 4; k <= 12; k++) { const [x, y] = t.en(k / 12), L = 32 - Math.abs(k - 7) * 2.4, b = t.a * k / 12; h += hoja(x, y, b + 46 + v * 30, L, 3.6, c) + hoja(x, y, b - 46 - v * 30, L, 3.6, c); } return h; }),
    cinta: () => abanico(17, 84, a => { const b = a + Math.sign(a) * v * 22, l = 70 + r() * 34, q = Math.sin(rad(b)), k = Math.cos(rad(b)), c = tono(), p = `M${n(X + a * .12)} ${Y + 2}Q${n(X + q * l * .5)} ${n(Y - l * (.55 + .5 * k))} ${n(X + q * l * .85)} ${n(Y - l * k * .85 + Math.abs(q) * (16 + 22 * v))}`;
      return `<path d="${p}" fill="none" stroke="${c}" stroke-width="7.5" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${mezcla(e.raya, c, v * .5)}" stroke-width="2.4" stroke-linecap="round"/>`; }),
    roseta: () => [[9, 88, 56, 17, .0], [8, 72, 46, 16, .14], [7, 56, 36, 14, .28], [5, 34, 26, 11, .42]].map(([k, ang, l, w, luz]) => abanico(k, ang, a => { const b = a * (1 + v * .12), L = l * (1 - .12 * v); return hoja(X + a * .1, Y + 3, b, L, w * (1 - .3 * v), mezcla(c1, "#ffffff", luz)) + hoja(X + a * .1 + Math.sin(rad(b)) * L * .8, Y + 3 - Math.cos(rad(b)) * L * .8, b, L * .2, 2.6, mezcla("#d9748c", c1, v * .5)); })).join(""),
    zami: () => abanico(7, 50, (a, i) => { const t = rama(a, 84 + (i % 2) * 26 + r() * 10, 4.5), c = i % 2 ? c2 : c1; let h = t.svg; for (let k = 3; k <= 10; k++) { const [x, y] = t.en(k / 10), b = t.a * k / 10; h += hoja(x, y, b + 54 + v * 30, 21, 7, c) + hoja(x, y, b - 54 - v * 30, 21, 7, i % 2 ? c1 : c3); } return h + hoja(t.x, t.y, t.a, 19, 6, c); }),
    paleta: () => abanico(9, 54, (a, i) => { const t = rama(a, 42 + (i % 2 ? 40 : 8) + r() * 10, 3), c = tono(), y = mezcla(e.raya || mezcla(c, "#ffffff", .3), c, v * .5); let h = hoja(0, 0, 0, 54, 18, c) + `<path d="M0 0V-48" stroke="${y}" stroke-width="2"/>`;
      if (e.raya) for (let k = 1; k <= 5; k++) { const z = -5 - k * 7, q = [0, 8, 10.5, 10.5, 8.5, 5][k]; h += `<path d="M0 ${z + 4}L${q} ${z - 2}M0 ${z + 4}L${-q} ${z - 2}" stroke="${y}" stroke-width="2.6" stroke-linecap="round"/>`; }
      return t.svg + `<g transform="translate(${n(t.x)} ${n(t.y + 4)}) rotate(${n(t.a + v * Math.sign(a || 1) * 40)})">${h}</g>`; }),
    pilea: () => abanico(15, 76, (a, i) => { const t = rama(a, 38 + (i % 3) * 22 + r() * 10, 2), c = tono(), q = 12.5 - 2.5 * v; return t.svg + `<ellipse cx="${n(t.x)}" cy="${n(t.y)}" rx="${n(q)}" ry="${n(q * (1 - .3 * v))}" fill="${c}"/><circle cx="${n(t.x - 1)}" cy="${n(t.y - 2)}" r="2" fill="${mezcla(c, "#ffffff", .55)}"/>`; }),
    pascua: () => F.mata() + [[-50, 74], [48, 76], [-24, 98], [24, 96], [0, 78]].map(([a, l]) => { const t = rama(a, l, 2.5), p = mezcla(e.flor, "#8a5a3a", v * .6); return t.svg + `<g transform="translate(${n(t.x)} ${n(t.y)})">${[0, 51, 103, 154, 206, 257, 309].map((z, i) => hoja(0, 0, z, 24, 7.5, i % 2 ? p : mezcla(p, "#5a0a14", .18))).join("")}${[[-3, 0], [3, 0], [0, 3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#f4cf3a"/>`).join("")}</g>`; }).join(""),
    arbol: () => { let h = `<path d="M${X} ${Y + 4}C${X - 4} 130 ${X + 5} 116 ${X} 92M${X} 118L${X - 22} 88M${X + 1} 110L${X + 24} 80" fill="none" stroke="${mezcla("#8a6238", "#5b4630", r())}" stroke-width="6" stroke-linecap="round"/>`, f = "";
      for (let i = 0; i < 78; i++) { const a = r() * 360, d = Math.sqrt(r()), x = X + Math.sin(rad(a)) * d * 46, y = 68 - Math.cos(rad(a)) * d * 40 + v * 16 * d; h += hoja(x, y, a + (180 - a) * v * .6 + r() * 60 - 30, e.ancha ? 17 : 19, e.ancha || 6.2); if (e.flor && i % 4 === 1) { const p = mezcla(e.flor, "#b98a6a", v * .6); f += `<g transform="translate(${n(x)} ${n(y)})">${[0, 72, 144, 216, 288].map(z => hoja(0, 0, z, 8.5, 4.5, p)).join("")}<circle r="2" fill="${mezcla(p, "#ffe08a", .7)}"/></g>`; } if (e.fruto && i % 13 === 6) f += `<circle cx="${n(x)}" cy="${n(y + 5)}" r="7" fill="${e.fruto}"/>`; } return h + f; }
  };
  return F[e.forma]();
}

/** Contorno de una maceta de alto h (75 = tan alta como ancha) y ancho w (1 = normal), apoyada en la balda. */
const maceta = (h, w) => { const x = d => (80 + d * w).toFixed(1); return `M${x(-44)} ${(227 - h).toFixed(1)}H${x(44)}L${x(34)} 221Q${x(33)} 227 ${x(27)} 227H${x(-27)}Q${x(-33)} 227 ${x(-34)} 221Z`; };
const MACETA = maceta(75, 1);
/** SVG completo: foto o dibujo, y la maceta con el agua que queda. */
/** Maceta sola, para elegir el material. */
const svgMaceta = barro => `<svg viewBox="26 143 108 90" aria-hidden="true"><path class="cristal" d="${MACETA}"/><path class="borde${barro ? " barro" : ""}" d="${MACETA}"/>${barro ? '<path class="labio" d="M33 148H127V156H33Z"/>' : '<path class="tierra" d="M37 153H123L121 163H39Z"/>'}</svg>`;
/** Hueco en la balda: una maceta vacía para añadir otra planta. */
const svgHueco = () => `<svg viewBox="0 0 160 228" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="vacia" d="${MACETA}"/><path class="mas" d="M80 174V206M64 190H96"/></svg>`;
/** Gotas que caen sobre la planta: más cuanto más ha llovido. Las del centro acaban en la tierra y las de los lados, en la balda. */
function gotas(mm, dy = 0, w = 1) {
  const c = mm < 2 ? 9 : mm < 10 ? 16 : 26;
  return `<g class="gotas">${Array.from({ length: c }, (_, i) => { const x = 4 + (i * 61.8 + 23) % 152, dentro = Math.abs(x - 80) < 44 * w, fin = dentro ? 146 + dy : 216, y = (i * 97 + 31) % fin; return `<path d="M${x.toFixed(1)} ${y}v${mm < 2 ? 8 : 13}" style="--a:${-y - 20}px;--b:${fin - y - 8}px;animation-duration:${dentro ? .8 : 1.15}s;animation-delay:-${(i * .37 % 1.15).toFixed(2)}s"/>`; }).join("")}</g>`;
}
/** Al lado de la maceta: sube en verde si ha ganado agua desde ayer y baja en rojo si la ha perdido; un igual, si no ha cambiado. */
const flecha = (t, g, h = 75, w = 1) => t == null ? "" : `<path class="${t > 0 ? "gana" : t < 0 ? "pierde" : "igual"}" transform="translate(${(80 + 46 * g * w + 13).toFixed(1)} ${(226 - Math.max(18, h * g / 2)).toFixed(1)}) scale(1 ${t < 0 ? -1 : 1})" d="${t ? "M0-14L10 0H4V14H-4V0H-10Z" : "M-9-8H9V-2H-9ZM-9 3H9V9H-9Z"}"/>`;
function svgPlanta(p, nivel, foto, { mm = 0, va = null } = {}) {
  const e = ESPECIES[p.especie] || ESPECIES.otra, id = "c" + p.id, r = Math.max(.45, Math.min(2, (p.alto || p.maceta) / p.maceta)), h = 75 * Math.min(r, 1.2), w = Math.min(1, 1.2 / r), dy = 75 - h, M = maceta(h, w), g = Math.max(0.82, Math.min(1.16, Math.pow(p.maceta / 17, 0.35))) * 228 / (228 + Math.max(0, -dy)), tope = p.barro ? h - 4 : h, alto = tope * Math.max(nivel, 0);
  return `<svg viewBox="0 0 160 228" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><clipPath id="${id}"><path d="${M}"/></clipPath>${foto ? `<clipPath id="f${p.id}"><path d="M22 152V74A58 58 0 0 1 138 74V152Z"/></clipPath>` : ""}</defs>
    <g transform="translate(${80 * (1 - g)} ${228 * (1 - g)}) scale(${g})">
    <g transform="translate(0 ${dy})">${foto ? `<image href="${esc(foto)}" x="22" y="16" width="116" height="136" preserveAspectRatio="xMidYMid slice" clip-path="url(#f${p.id})"/>` : dibujoPlanta(e, p.id, nivel)}</g>
    ${mm >= .1 ? gotas(mm, dy, w) : ""}
    <g clip-path="url(#${id})"><rect class="cristal" x="30" y="${225 - h}" width="100" height="${h + 5}"/><rect class="tierra" x="30" y="${225 - h}" width="100" height="12"/><rect class="agua" x="30" y="${227 - alto}" width="100" height="${h + 5}" data-alto="${alto}" data-tope="${tope}"/></g>
    <path class="borde${p.barro ? " barro" : ""}" d="${M}"/>${p.barro ? `<rect class="labio" x="${80 - 47 * w}" y="${223 - h}" width="${94 * w}" height="8"/>` : ""}</g>${flecha(va, g, h, w)}</svg>`;
}
