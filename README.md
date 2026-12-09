# Jesús Montilla · rediseño

Propuesta de rediseño de [jesusmontilla.es](https://jesusmontilla.es/): web estática de una página (HTML, CSS y JS sin dependencias), publicada con GitHub Pages.

## Qué cambia respecto a la web actual

- **Estructura**: una sola página con menú fijo que marca la sección activa: portada → medios → mi historia → trayectoria (10 etapas) → radio → prensa → televisión → comunicación → contacto.
- **Portada**: titular grande, frase de marca, dos botones claros, aviso «Ahora: al frente de 7 TV y Viva Campo de Gibraltar» y cifras reales (1997, +500 partidos narrados, 3 periódicos fundados, 4 medios).
- **Trayectoria**: las 10 etapas de «Sobre mí» en un carrusel con fotos, flechas, teclado y barra de avance (en el móvil se desliza con el dedo).
- **Capítulos** (radio, prensa, TV, comunicación): listas limpias con enlaces a audios y artículos en vez de tarjetas pequeñas; la imagen de fondo de cada uno se conserva.
- **Contacto**: formulario que valida y abre el correo con el mensaje preparado para hola@timoncomunicacion.com (GitHub Pages no ejecuta PHP).
- **Diseño**: misma paleta (azul noche y turquesa) con tipografía Archivo condensada e Instrument Serif para los acentos; animaciones suaves que respetan «reducir movimiento»; menú móvil a pantalla completa.
- **Técnico**: datos estructurados `Person`, metadatos para redes, imágenes con tamaño reservado (sin saltos), carga diferida, accesible por teclado. Lleva `noindex` para no competir en Google con la web real.

## Publicar cambios

Subir los archivos cambiados a la rama `main` (Add file → Upload files). Pages se actualiza solo en uno o dos minutos.
