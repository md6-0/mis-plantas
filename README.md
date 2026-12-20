# Mis plantas

https://md6-0.github.io/mis-plantas/

App para saber cuándo regar las plantas de casa. Cada planta aparece en una maceta de cristal con el agua que le queda, y se va venciendo según se seca.

## Cómo calcula el riego
Cada especie parte de unos días entre riegos a 20 °C, 50 % de humedad y con una maceta de 17 cm. Es una estimación hecha a partir de varias fuentes ([docs/riego-especies.md](docs/riego-especies.md)), que se corrige con el uso. A partir de ahí (`js/riego.js`):

- **Aire.** El gasto sigue el déficit de presión de vapor: sube con el calor y baja con la humedad. Un día de 20 °C y 50 % de humedad vale 1. Las de fuera usan la temperatura y la humedad medias de cada día. Las de dentro, la temperatura media de la casa, que se pone a mano, con una humedad fija del 50 %.
- **Luz.** Con luz indirecta, el gasto es el normal. Cada hora de luz directa suma un 8 %.
- **Último mes.** Una página con el agua de cada planta día a día. Se calcula con el mismo modelo a partir de los riegos apuntados.
- **Guía botánica.** Riego, luz, frío y cuidados de cada especie ([docs/guia-botanica.md](docs/guia-botanica.md)).
- **Maceta.** El agua que admite sale del diámetro y del alto. Los días que dura dependen del alto: una maceta baja se seca antes y se llena con menos lluvia. Si no se pone el alto, se supone igual que el diámetro. La de barro sin esmaltar gasta un 35 % más.
- **Suelo.** Las plantas del jardín o del parterre usan otro cálculo, con la evapotranspiración del día y la hondura de las raíces ([docs/riego-suelo.md](docs/riego-suelo.md)).
- **Lluvia y flechas.** Si hoy ha llovido, caen gotas sobre las plantas que se mojan y su maceta sube con lo caído hasta esa hora. La flecha compara el agua con la de ayer. Si a una planta le toca pero la lluvia prevista para hoy va a llenar al menos la quinta parte de su maceta, espera.
- **Lluvia.** Cuenta para las de fuera que tengan marcado "Le cae la lluvia".
- **"Sigue húmeda" y "Está seca".** Aplazan o adelantan el riego y ajustan un 15 % el gasto de esa planta.

## Datos
El tiempo sale de [Open-Meteo](https://open-meteo.com), sin clave. Sin conexión se usa lo último descargado y, si falta algún día, la media del mes en Alicante. Las plantas se guardan en el navegador del dispositivo. Al final del inicio se pueden exportar e importar en un archivo JSON, con los riegos, la ciudad y la temperatura media de la casa.

## Ponerla en marcha
Son archivos estáticos: basta un servidor web (`python3 -m http.server`) o GitHub Pages. Con cada cambio, sube `VERSION` en `sw.js`.

## Pruebas
`node --test tests/riego.test.js` comprueba el cálculo. `node tests/pantalla.js` recorre la app en un navegador (necesita Playwright).

Fuente: Gabarito, licencia OFL (`fonts/LICENSE-Gabarito.txt`).
