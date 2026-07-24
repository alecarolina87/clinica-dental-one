# Alejandra Ramos · Micropigmentación

Landing de una sola página (HTML + CSS + JS, sin build ni servidor) orientada a
convertir visitas en reservas por WhatsApp.

Dominio previsto: **https://www.alejandraramos-studio.com/**

## Estructura

```
index.html            Toda la página
assets/styles.css     Sistema de diseño (negro · dorado · crema)
assets/main.js        Navegación, reveal al scroll, carrusel, lightbox, vídeos
media/                Fotos y vídeos ya optimizados (los que usa la web)
_originales/          Copia intacta de los archivos originales — NO se publica
referencia/           Capturas de la web de Wix y guía en PDF — NO se publica
```

`_originales/` y `referencia/` están excluidos en `.gitignore` y `.vercelignore`.

## Medios: qué se hizo

Los originales (203,5 MB) se comprimieron a **24,9 MB** sin pérdida visible:

| Carpeta        | Contenido publicado                                  |
| -------------- | ---------------------------------------------------- |
| `hero/`        | Portada en WebP, dos tamaños (800 y 1448 px)         |
| `sobre-mi/`    | Retrato en WebP a 1000 px                            |
| `galeria/`     | 29 fotos WebP (máx. 1400 px) + 3 vídeos con portada  |
| `testimonios/` | 2 vídeos de clientas + sus portadas                  |
| `logo/`        | Logo crema y blanco en WebP, favicon y apple-touch   |

Los nombres son descriptivos (`microblading-cejas-antes-despues-02.webp`) porque
el nombre del archivo también posiciona en Google Imágenes.

Los vídeos **nunca** se cargan solos: se muestra la portada y el archivo se
descarga únicamente cuando la visitante pulsa play.

### Volver a comprimir algo nuevo

Con [ffmpeg](https://ffmpeg.org) instalado (ya lo está en este equipo):

```bash
# Foto → WebP de máx. 1400 px
ffmpeg -i entrada.jpg -vf "scale='min(1400,iw)':-2:flags=lanczos" \
       -c:v libwebp -quality 80 -preset picture salida.webp

# Vídeo vertical → MP4 de 720 px de ancho
ffmpeg -i entrada.mp4 -vf "scale=720:-2:flags=lanczos" \
       -c:v libx264 -crf 28 -preset medium -pix_fmt yuv420p \
       -movflags +faststart -c:a aac -b:a 96k salida.mp4

# Portada del vídeo (segundo 3)
ffmpeg -ss 00:00:03 -i salida.mp4 -frames:v 1 \
       -vf "scale=720:-2" -c:v libwebp -quality 80 salida-portada.webp
```

## Publicar

Web estática, sirve cualquier hosting. Con Vercel:

```bash
npx vercel --prod
```

Después hay que apuntar el dominio de Wix a Vercel (cambiar los DNS).

## Decisiones de contenido

- Las reseñas se muestran **sin citar la fuente** y sin nombres. Por eso tampoco
  se incluye `aggregateRating` en los datos estructurados: Google no admite
  reseñas que un negocio publica sobre sí mismo para las estrellas del buscador.
- La dirección exacta no aparece: el SEO local usa solo Palma de Mallorca.

## Pendiente / opcional

- [ ] Apuntar el dominio al nuevo hosting
- [ ] Añadir la dirección del estudio al JSON-LD si algún día interesa
- [ ] Reexportar `_originales/media/testimonios/ibvguy.mp4` sin la marca de
      CapCut para poder añadirlo a la galería
- [ ] Aviso legal y política de privacidad si se añade formulario o analítica
