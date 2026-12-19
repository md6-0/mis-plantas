"use strict";
/* Guía botánica: cuidados de cada especie. El riego no se escribe a mano: sale del mismo cálculo que usa la app (riego.js).
   [luz, frío, mascotas, consejo]
   luz: i indirecta, m indirecta o un rato de sol suave, d directa.
   frío: grados por debajo de los que hay que protegerla (orientativo).
   mascotas: 1 tóxica para perros y gatos, 0 no tóxica, null sin dato claro. Fuente: listas de la ASPCA (docs/guia-botanica.md). */
const GUIA = {
  adelfa: ["d", -5, 1, "Muy venenosa, también para las personas: usa guantes al podarla y lávate después. Aguanta calor, viento y sequía."],
  agave: ["d", -5, null, "Florece una sola vez en la vida, a menudo después de muchos años, y luego muere. Antes suele dejar hijuelos alrededor."],
  aglaonema: ["i", 13, 1, "Es de las que mejor llevan los rincones con poca luz. Las de hojas más coloridas necesitan algo más."],
  albahaca: ["d", 10, 0, "Corta las puntas a menudo y quítale las flores: así se ramifica y dura más. Con el frío se muere, es planta de temporada."],
  alegria: ["m", 5, 0, "Florece a la sombra, cosa rara. Si se queda sin agua se cae entera, pero suele levantarse a las pocas horas de regarla."],
  aloe: ["d", 5, 1, "Guarda el agua en las hojas. Si se ponen blandas y translúcidas es por exceso de riego; si se afinan y se doblan, por falta."],
  anturio: ["i", 13, 1, "Lo que parece la flor es una hoja de color. Las flores de verdad son los puntitos de la espiga. Cada una dura semanas."],
  areca: ["m", 10, 0, "Si se le secan las puntas suele ser por aire seco o por la cal del agua. Corta solo lo seco, no la hoja entera."],
  aspidistra: ["i", -5, 0, "La planta de hierro de las casas antiguas: aguanta poca luz, polvo y olvidos. El sol directo le quema las hojas."],
  azalea: ["m", -5, 1, "Quiere tierra ácida y agua sin cal. Si la tierra se seca del todo, mete la maceta un rato en un cubo con agua."],
  begonia: ["m", 5, 1, "Riégala por la tierra y no por encima: las hojas mojadas cogen hongos con facilidad."],
  boj: ["m", -10, 1, "Crece muy despacio y admite cualquier forma. Si ves telarañas y hojas comidas, busca orugas: es la plaga del boj."],
  bonsai: ["m", null, null, "Cada bonsái tiene los cuidados de su especie. Todos comparten una cosa: con tan poca tierra se secan enseguida, míralo a diario."],
  buganvilla: ["d", 0, null, "Cuanto más sol, más color. Con demasiada agua echa hojas y pocas flores. Lo de color son hojas: la flor es lo blanco del centro."],
  cactus: ["d", 5, null, "En invierno casi no necesita agua. Ese descanso, con frío y en seco, es lo que le ayuda a florecer en primavera."],
  cactusnavidad: ["i", 10, 0, "Es un cactus de selva, no de desierto: no quiere sol fuerte ni sequía. No lo muevas cuando tenga capullos, que los tira."],
  calathea: ["i", 13, 0, "Levanta las hojas de noche y las baja de día. Se le secan los bordes con el aire seco y con el agua con cal."],
  camelia: ["m", -10, 0, "Tierra ácida y agua sin cal. Prepara los capullos en verano: si pasa sed entonces, no florece en invierno."],
  cebollino: ["d", -10, 1, "Córtalo a dos dedos de la tierra y vuelve a salir. Las flores moradas también se comen."],
  cheflera: ["m", 10, 1, "Si se queda larga y pelada, córtale la punta en primavera: brota más abajo."],
  cica: ["d", -5, 1, "Es muy tóxica, sobre todo las semillas: no la tengas al alcance de perros. Parece una palmera, pero es mucho más antigua que ellas."],
  ciclamen: ["i", 0, 1, "Le gusta el fresco y odia la calefacción. Riégalo por abajo. En verano pierde las hojas y descansa: no está muerto."],
  cilantro: ["m", 0, 0, "Con el calor florece y deja de dar hojas. Siembra un poco cada tres semanas para tener siempre."],
  cinta: ["m", 5, 0, "Los hijuelos que cuelgan se plantan tal cual y enraízan. Las puntas marrones suelen ser por la cal o el aire seco."],
  clavel: ["d", -10, 1, "Corta cada flor cuando se pase, por encima de un nudo, y sacará más. No le gusta la tierra encharcada."],
  coleo: ["m", 10, 1, "Tiene los colores en las hojas. Pellizca las puntas y quítale las flores para que crezca tupido."],
  crasula: ["d", 5, 1, "Una hoja caída sobre tierra seca echa raíces. Con sol, el borde se le pone rojo. Puede vivir décadas."],
  crisantemo: ["d", -5, 1, "Florece cuando los días se acortan, por eso llega en otoño. Córtalo bajo al terminar y vuelve al año siguiente."],
  croton: ["d", 13, null, "Sin bastante luz pierde los colores y se vuelve verde. No le gustan los cambios: al moverlo puede tirar hojas. Su savia irrita la piel."],
  dieffenbachia: ["i", 13, 1, "Su savia irrita mucho la boca y la piel: lejos de niños y mascotas, y usa guantes al cortarla."],
  dipladenia: ["d", 8, null, "Florece de primavera a otoño y trepa si le pones una guía. Su savia blanca irrita la piel."],
  dracena: ["i", 10, 1, "Es normal que pierda las hojas de abajo: así se forma el tronco. Si cortas la punta, brota por varios sitios."],
  echeveria: ["d", 5, 0, "No mojes el centro de la roseta. Si se estira y se abre, le falta luz. Una hoja suelta da una planta nueva."],
  espatifilo: ["i", 12, 1, "Avisa cuando tiene sed: se cae de golpe, y se recupera en unas horas al regarlo. Con poca luz vive, pero no florece."],
  jazminleche: ["m", -10, 0, "No es un jazmín, pero perfuma igual. Trepa con una guía, y conserva las hojas en invierno, a veces rojizas."],
  ficus: ["m", 10, 1, "Cuando lo cambias de sitio puede tirar muchas hojas. No lo muevas más y las repondrá."],
  filodendro: ["i", 12, 1, "Corta un tallo por debajo de un nudo, ponlo en agua y echará raíces en unas semanas."],
  pascua: ["m", 12, 1, "Lo rojo son hojas. Para que vuelva a colorear necesita, en otoño, unas 14 horas de oscuridad total cada noche."],
  fresera: ["d", -10, 0, "Echa tallos largos con plantas nuevas en la punta. Para cosechar más, córtalos; para multiplicarla, plántalos. Dura unos tres años."],
  gardenia: ["m", 5, 1, "Tierra ácida, agua sin cal y sitio fijo. Si las hojas amarillean con los nervios verdes, le falta hierro."],
  gazania: ["d", -3, null, "Las flores se cierran de noche y cuando está nublado. Aguanta muy bien el sol fuerte y el mar."],
  geranio: ["d", 0, 1, "Quita las flores pasadas con su rabito. Si ves agujeros en los tallos, es la mariposa del geranio: corta por debajo y tira lo dañado."],
  gitanilla: ["d", 0, 1, "Es el geranio que cuelga. Abónala cada dos semanas en la época de flor y pódala al final del invierno."],
  granado: ["d", -10, null, "Pierde las hojas en invierno. Si el riego es irregular, los frutos se abren: mejor poco y constante."],
  haworthia: ["i", 5, 0, "De las pocas suculentas que prefieren no tener sol directo. Si las hojas se ponen rojizas, le da demasiado."],
  helecho: ["i", 10, 0, "Necesita aire húmedo: el baño con ventana es buen sitio. No tiene flores ni semillas, se reproduce por esporas."],
  hibisco: ["d", 5, null, "Cada flor dura un día o dos, pero no para de sacar. Si tira los capullos, suele ser por falta de agua o por un cambio de sitio."],
  hiedra: ["i", -10, 1, "Prefiere el fresco. Con calefacción coge araña roja: dale una ducha de vez en cuando. Su savia puede irritar la piel."],
  hierbabuena: ["m", -10, 1, "Invade todo lo que tenga al lado: plántala sola. Córtala a ras en otoño y rebrota en primavera."],
  hortensia: ["m", -10, 1, "El color depende de la tierra: ácida da azul y alcalina da rosa. Las blancas no cambian. Evita el sol del mediodía."],
  jazmin: ["d", -5, 0, "Huele más al anochecer. Pódalo después de florecer, no antes, o te quedas sin flores ese año."],
  kalanchoe: ["m", 8, 1, "Se suele tirar al acabar la flor, pero vuelve a florecer si en otoño pasa muchas horas a oscuras cada noche."],
  kentia: ["i", 5, 0, "Crece muy despacio y aguanta poca luz mejor que otras palmeras. No cortes la punta del tronco: es por donde crece."],
  lantana: ["d", 0, 1, "Las flores cambian de color al envejecer y atraen mariposas. Sus frutos son venenosos."],
  laurel: ["d", -5, 1, "El mismo de la cocina. Las hojas secas tienen más sabor que las frescas. Ojo, no es la adelfa, que es venenosa."],
  lavanda: ["d", -10, 1, "Se muere antes por exceso de agua que por falta. Pódala después de la flor, sin llegar a la madera vieja."],
  limonero: ["d", -2, 1, "Puede tener flores y limones a la vez. Necesita abono con hierro; si amarillean las hojas, suele ser eso. Tira parte de los frutos: es normal."],
  margarita: ["d", 0, null, "Corta las flores pasadas y no parará. Cada flor es en realidad un ramo: cientos de flores diminutas juntas."],
  menta: ["m", -10, 1, "Se extiende sin control, mejor en su propia maceta. Le gusta la tierra húmeda y algo de sombra en verano."],
  monstera: ["i", 10, 1, "Los cortes de las hojas salen al madurar y con buena luz. Las raíces que echa al aire son normales: guíalas a un tutor o a la tierra."],
  naranjo: ["d", -3, 1, "La flor es el azahar. Las naranjas aguantan semanas en el árbol sin estropearse. Abónalo con hierro en primavera."],
  olivo: ["d", -10, null, "Puede vivir cientos de años. En maceta necesita mucho sol y que el agua no se quede abajo."],
  oregano: ["d", -10, 1, "Cuanto más sol y menos agua, más aroma. Para secarlo, córtalo cuando empiece a florecer."],
  orquidea: ["i", 13, 0, "Mira las raíces: verdes tienen agua, grises la piden. Al caer las flores, corta la vara por encima del segundo nudo y puede volver a florecer."],
  palmito: ["d", -10, null, "La única palmera silvestre de la península. Aguanta casi todo menos el encharcamiento. Cuidado con las espinas de los tallos."],
  patadeelefante: ["d", 5, 0, "Guarda agua en la base hinchada, así que aguanta semanas sin riego. No es una palmera, es pariente del espárrago."],
  pensamiento: ["d", -10, null, "Es la flor del invierno: aguanta las heladas y se agota con el calor. Las flores se pueden comer si no llevan tratamiento."],
  peperomia: ["i", 10, 0, "Tiene raíces pequeñas, así que prefiere una maceta justa. Sus hojas carnosas guardan agua: ante la duda, no riegues."],
  perejil: ["m", -10, 1, "Tarda mucho en brotar, hasta un mes. Corta los tallos de fuera y crecerá desde el centro. Dura dos años."],
  petunia: ["d", 2, 0, "Quita las flores pasadas y abónala cada semana o dos. Si se queda larga y pelada, recórtala a la mitad y rebrota."],
  pilea: ["i", 10, 0, "Gira la maceta cada pocos días, porque se tuerce hacia la luz. Saca hijuelos que puedes regalar."],
  pimiento: ["d", 10, null, "Es una planta de calor: no la saques hasta que las noches pasen de 10 o 12 grados. Los pimientos rojos son los verdes ya maduros."],
  pinolimon: ["d", -5, null, "Huele a limón al rozarlo. No le dejes secarse del todo: lo que se pone marrón ya no vuelve a salir."],
  plumbago: ["d", 0, null, "Florece de primavera a otoño. Pódalo fuerte al final del invierno, porque las flores salen en las ramas nuevas."],
  poto: ["i", 10, 1, "De las más fáciles. Con poca luz pierde las manchas claras. Un trozo con un nudo enraíza en un vaso de agua."],
  romero: ["d", -8, 0, "Mucho sol, poca agua y tierra que drene. No cortes hasta la madera vieja, que no rebrota."],
  rosal: ["d", -10, 0, "Pódalo a finales de invierno, siempre por encima de una yema que mire hacia fuera. Moja la tierra y no las hojas, para evitar hongos."],
  salvia: ["d", -10, 0, "Aguanta la sequía y atrae abejas. Pódala en primavera para que no se haga leñosa."],
  sansevieria: ["m", 8, 1, "Aguanta casi todo menos el exceso de agua. En invierno, con un riego al mes o menos le basta."],
  strelitzia: ["d", 0, 1, "Tarda varios años en dar la primera flor. Florece mejor con la maceta justa y bastante sol."],
  tomatera: ["d", 10, 1, "El tomate maduro se come, pero las hojas y los tallos son tóxicos. Riega de forma regular: si no, los tomates se rajan."],
  tomillo: ["d", -10, null, "Sol y poca agua. Recórtalo un poco después de florecer para que no se quede pelado por dentro."],
  tradescantia: ["m", 8, 1, "Crece muy deprisa. Si se queda larga y sin hojas, corta las puntas y plántalas en la misma maceta. Su savia puede irritar la piel."],
  tronco: ["i", 12, 1, "El tronco no engorda, solo crecen los brotes. Es sensible a la cal: si puedes, deja reposar el agua o usa la de lluvia."],
  violeta: ["i", 13, 0, "Riégala por abajo y no mojes las hojas, que se manchan. Con buena luz florece casi todo el año."],
  yuca: ["d", -3, 1, "Aguanta sol, sequía y olvidos. Dentro de casa, ponla en el sitio con más luz que tengas."],
  zamioculca: ["i", 10, null, "Guarda agua en unas patatas bajo la tierra, por eso aguanta un mes sin riego. Si las hojas amarillean, casi siempre es por exceso."]
};
const LUZ_GUIA = { i: "indirecta, sin sol fuerte", m: "indirecta, o un rato de sol suave", d: "directa, varias horas al día" };
const frioGuia = f => f == null ? "depende de la especie" : f >= 5 ? `protégela si baja de ${f}°` : f >= 0 ? "no aguanta las heladas" : f > -10 ? "aguanta heladas flojas" : "aguanta las heladas";
const tierraGuia = d => d <= 4 ? "que la tierra no llegue a secarse" : d <= 6 ? "cuando se seque la superficie" : d <= 9 ? "cuando se seque el primer tercio" : d <= 14 ? "cuando esté casi seca" : "cuando esté seca del todo";
const cada = n => n <= 1 ? "a diario" : `cada ${n} días`;
/** Días entre riegos en una maceta de 17 cm: fuera, con las medias de Alicante en julio y en enero; dentro, a 27° y a la temperatura de casa. */
function riegoGuia(k) {
  const e = ESPECIES[k], p = { dias: e.dias, maceta: 17, fuera: !!e.fuera, luz: GUIA[k][0] !== "d", sol: GUIA[k][0] === "d" ? 5 : 0 }, dias = (t, casa) => Math.max(1, Math.round(1 / gasto(p, { t, h: HUMEDAD, casa })));
  return [dias(MEDIAS[6], 27), dias(MEDIAS[0], AJUSTES.casa)];
}
const llano = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const proximoGuia = s => s.toca ? "hoy" : s.espera ? "hoy no, va a llover" : diasEntre(hoy(), s.d) === 1 ? "mañana" : "el " + fecha(s.d, { day: "numeric", month: "long" });
function fichaGuia(k, mias) {
  const e = ESPECIES[k], [luz, frio, masc, txt] = GUIA[k], [v, i] = riegoGuia(k);
  return `<details class="g-p" data-k="${k}" data-n="${esc(mias.map(p => p.nombre).join(", "))}"><summary><span class="g-d"></span><span><b>${e.n}</b><span>Verano, ${cada(v)}<br>Invierno, ${cada(i)}</span></span></summary>
    <div class="g-t"><p>${txt}</p><dl>${mias.map(p => `<div><dt>Próximo riego</dt><dd>${mias.length > 1 ? esc(p.nombre) + ", " : ""}${proximoGuia(estado(p))}</dd></div>`).join("")}<div><dt>Riega</dt><dd>${tierraGuia(e.dias)}</dd></div><div><dt>Luz</dt><dd>${LUZ_GUIA[luz]}</dd></div><div><dt>Frío</dt><dd>${frioGuia(frio)}</dd></div><div><dt>Perros y gatos</dt><dd${masc ? ' class="mal"' : ""}>${masc ? "tóxica si la muerden" : masc === 0 ? "no es tóxica" : "sin datos claros, mejor lejos de ellos"}</dd></div></dl></div></details>`;
}
let vistaGuia = null;
function pintarGuia() {
  const de = k => ejemplo ? [] : PLANTAS.filter(p => p.especie === k), K = Object.keys(GUIA), mias = K.filter(k => de(k).length), resto = K.filter(k => !de(k).length);
  $("#g-mias").hidden = !mias.length; $("#g-mias .g-l").innerHTML = mias.map(k => fichaGuia(k, de(k))).join(""); $("#g-todas h2").textContent = mias.length ? "Las demás" : "Todas las plantas"; $("#g-todas .g-l").innerHTML = resto.map(k => fichaGuia(k, [])).join("");
  /* Son muchas: cada dibujo se hace al acercarse a la pantalla */
  if (vistaGuia) vistaGuia.disconnect(); vistaGuia = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { vistaGuia.unobserve(x.target); const k = x.target.dataset.k; x.target.querySelector(".g-d").innerHTML = svgPlanta({ id: "g" + k, especie: k, maceta: 17 }, .8); } }, { rootMargin: "600px" });
  for (const d of document.querySelectorAll("#guia .g-p")) vistaGuia.observe(d);
  $("#g-q").value = ""; $("#g-no").hidden = true;
}
function buscarGuia() {
  const t = llano($("#g-q").value.trim()); let n = 0;
  for (const s of document.querySelectorAll("#guia .g-s")) { let m = 0; for (const d of s.querySelectorAll(".g-p")) { const e = ESPECIES[d.dataset.k]; d.hidden = !llano(`${e.n}, ${e.alias || ""}, ${d.dataset.n}`).includes(t); if (!d.hidden) m++; } s.hidden = !m; n += m; }
  $("#g-no").hidden = !!n;
}
function iniciarGuia() { $("#g-q").oninput = buscarGuia; $("#g-q").onkeydown = e => { if (e.key === "Enter") e.target.blur(); }; $("#ver-guia").onclick = () => { desdeInicio = true; location.hash = "guia"; }; }
if (typeof module !== "undefined") module.exports = { GUIA };
