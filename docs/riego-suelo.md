# Riego de las plantas en el suelo

Está en `js/riego.js` (`etoDe`, `SUELO`, `reserva`). Se cuenta en mm de agua, que son litros por metro cuadrado.

1. **Gasto del día** = evapotranspiración de referencia × factor de la planta × luz (directa 1, indirecta 0,7).
   - La evapotranspiración sale de la fórmula de Hargreaves, con la latitud, la fecha y las temperaturas. En Alicante da unos 1,4 mm en enero y 5,4 en julio.
   - Factores de la [Universidad de California](https://www.ucanr.edu/node/131592): 0,3 plantas de secano, 0,5 arbustos y vivaces, 0,8 flor de temporada, 1 huerta y cítricos. Qué especie va en cada grupo es una decisión nuestra. Rosal e hibisco van con las de mucha agua, como en [Water Use It Wisely](https://wateruseitwisely.com/100-ways-to-conserve/landscape-watering-guide/plant/).
2. **Reserva** = 60 mm por metro de raíces. Supone una tierra media (unos 150 mm de agua útil por metro) y regar cuando se ha gastado el 40 %. Es una estimación de partida.
   - Hondura: 25 cm hasta la rodilla, 50 hasta la cintura y 80 más alta, dentro de lo que dan las guías de Arizona (20-30, 45-60 y 60-90 cm). Huerta y flor de temporada, siempre 25.
3. **Litros** = reserva × superficie que se moja: 0,15, 0,6 o 1,2 m² por planta. Son tamaños de copa supuestos.
4. **Primer año**: la mitad de la reserva y de la superficie. Un arbusto normal sale cada 5 o 6 días en verano, cerca del riego semanal que recomiendan, pasadas las primeras semanas, [Penn State](https://extension.psu.edu/meeting-the-watering-needs-of-a-newly-planted-tree) y [Minnesota](https://extension.umn.edu/planting-and-growing-guides/watering-newly-planted-trees-and-shrubs). Las dos primeras semanas hay que regar a diario, y la app lo avisa en el formulario.

## Comparación

Días entre riegos de arbustos con años en el suelo. Las guías son de Arizona, con mucho más calor, así que aquí deben salir más espaciados.

| | Guía de [Goodyear](https://goodyearaz.gov/home/showpublisheddocument/9424/636029717693800000) | App, Alicante |
|---|---|---|
| Mucha agua, verano | 5-7 | 7 |
| Secano, verano | 7-21 | 18 |
| Mucha agua, invierno | 10-14 | 26, sin contar la lluvia |
| Secano, invierno | 30-45 | 60, sin contar la lluvia |

## Invierno

Con tan poca evaporación, las plantas altas o en sombra salían a 60-112 días. Ahora hay un tope de días sin agua (`tope`), que la lluvia va rellenando:

- **42 días**: árboles y arbustos con años en el suelo. [Arizona](https://extension.arizona.edu/sites/default/files/2024-08/az1298-2017.pdf) riega si pasan de 4 a 6 semanas sin llover.
- **60 días**: secano, según la tabla de [Yavapai](https://www.extension.arizona.edu/sites/extension.arizona.edu/files/attachment/irrigatingnativeswtreesandshrubs.pdf). La [guía de Tucson](https://extension.arizona.edu/sites/default/files/2025-02/Watering-Guide.pdf) ni siquiera los riega.
- **21 días**: primer año. [Colorado](https://extension.colostate.edu/topic-areas/yard-garden/fall-and-winter-watering-7-211) riega dos veces al mes y [Denver Water](https://www.denverwater.org/tap/do-you-need-water-your-trees-and-plants-winter) cada 2 o 3 semanas.
- **Cactus y crasas**: [no se riegan en invierno](https://www.extension.arizona.edu/sites/default/files/2024-08/az1225.pdf). La app los deja descansar cuando la evapotranspiración baja de 2 mm (en Alicante, más o menos de noviembre al 20 de febrero). El corte es nuestro. Tampoco se cuentan como recién plantados.
