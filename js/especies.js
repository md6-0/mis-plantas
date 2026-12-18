"use strict";
/* Especies: días entre riegos a 20 °C con una maceta de 17 cm (estimación de partida, que se corrige con «Sigue húmeda» y «Está seca»),
   forma del dibujo (dibujos.js) y sitio habitual. */
const ESPECIES = {
  poto: { n: "Poto", dias: 8, forma: "colgante", hoja: "#3f9b52" },
  monstera: { n: "Monstera", dias: 8, forma: "monstera", hoja: "#23784a" },
  tronco: { n: "Tronco de Brasil", dias: 12, forma: "tronco", hoja: "#3c8f48" },
  ficus: { n: "Ficus", dias: 7, forma: "arbol", hoja: "#2f8a4c" },
  espatifilo: { n: "Espatifilo", dias: 5, forma: "espata", hoja: "#1f7a45" },
  helecho: { n: "Helecho", dias: 4, forma: "helecho", hoja: "#57a846" },
  orquidea: { n: "Orquídea", dias: 8, forma: "orquidea", hoja: "#3b8a50" },
  sansevieria: { n: "Sansevieria", dias: 21, forma: "espada", hoja: "#2e7d55" },
  cactus: { n: "Cactus", dias: 28, forma: "cactus", hoja: "#3d8f5f" },
  aloe: { n: "Aloe vera", dias: 18, forma: "aloe", hoja: "#4d9c74" },
  haworthia: { n: "Haworthia", dias: 18, forma: "cebra", hoja: "#2f7350" },
  albahaca: { n: "Albahaca", dias: 2, forma: "mata", hoja: "#4cae3f", fuera: true },
  geranio: { n: "Geranio", dias: 5, forma: "flores", hoja: "#4a9a45", flor: "#e5343d", fuera: true },
  lavanda: { n: "Lavanda", dias: 9, forma: "espigas", hoja: "#6f9c7a", flor: "#7b4fc4", fuera: true },
  romero: { n: "Romero", dias: 10, forma: "espigas", hoja: "#3f7f5a", flor: "#5b7fd0", fuera: true },
  limonero: { n: "Limonero", dias: 5, forma: "arbol", hoja: "#2c8a3f", fruto: "#ffd02e", fuera: true },
  olivo: { n: "Olivo", dias: 10, forma: "arbol", hoja: "#7d9a6b", fruto: "#3b3350", fuera: true },
  tomatera: { n: "Tomatera", dias: 2, forma: "arbol", hoja: "#4a9b3a", fruto: "#e5343d", fuera: true },
  otra: { n: "Otra", dias: 7, forma: "mata", hoja: "#3f9350" }
};
