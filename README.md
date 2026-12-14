# Ruleta de decisiones

Ruleta para decidir al azar: escribe tus opciones, gira y deja que la ruleta elija.

Toca el logo para abrir **Personalizar ruleta**: escribe de 2 a 50 opciones (puedes pegar una lista, una por renglón) y activa el **Modo eliminación** para que el ganador salga de la ruleta después de cada giro. Se gira con el botón, tocando la ruleta, con la barra espaciadora o agitando el celular. Las opciones se recuerdan en el navegador.

![Ruleta con seis opciones](docs/screenshots/01-inicio.jpg)

![Ventana del ganador](docs/screenshots/02-ganador.jpg)

## Tecnologías

- HTML, CSS y JavaScript con módulos ES, sin paso de build ni dependencias.
- Ruleta dibujada en Canvas 2D.
- Sorteo con `crypto.getRandomValues`, sin sesgo.
- Sonido generado con Web Audio, sin archivos de audio.
- Fuente Nunito incluida en `assets/fonts/` (licencia SIL OFL 1.1 en `assets/fonts/OFL.txt`).

## Estructura

```
index.html                     entrada de la página
assets/                        logo y fuentes
src/main.js                    conecta las partes
src/styles/                    tokens, base y componentes
src/features/wheel/            dibujo de la ruleta
src/features/spin/             sorteo, giro y agitar
src/features/options/          panel de opciones y guardado
src/features/result/           ventana del ganador
src/features/effects/          sonido y confeti
docs/screenshots/              capturas
```

## Licencia

MIT. Ver [LICENSE](LICENSE).
