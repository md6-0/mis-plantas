"use strict";
/* Instrucciones (el texto está en index.html): aquí solo los dibujos, hechos con las mismas piezas que el inicio. */
function pintarAyuda() {
  const m = (id, n, x, t) => `<div class="planta">${svgPlanta({ id: "ay" + id, especie: "monstera", maceta: 17 }, n, x)}<b>${t}</b></div>`;
  $("#a-mas").innerHTML = svgHueco("ay"); $("#a-movil").hidden = !!almacen.nube || matchMedia("(display-mode:standalone)").matches || navigator.standalone === true;
  $("#a-agua").innerHTML = m(1, 1, {}, "Recién regada") + m(2, .5, {}, "A la mitad") + m(3, 0, {}, "Toca regar");
  $("#a-flechas").innerHTML = m(4, .8, { va: 1 }, "Ha ganado agua") + m(5, .5, { va: -1 }, "Ha perdido agua") + m(6, 1, { va: 0 }, "Está igual");
}
