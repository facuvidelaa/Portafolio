# Portafolio de Facundo Videla

Sitio estático en HTML, CSS y JavaScript. Se publica desde la raíz del repositorio; no requiere un proceso de compilación ni dependencias en producción.

## Desarrollo y comprobaciones

Con Node.js y Google Chrome instalados:

```sh
npm install
npm run check
```

Las pruebas usan Playwright con Chrome en modo headless. Comprueban ambas páginas entre 320 y 1440 px, recursos, navegación, formulario, ventanas bloqueadas y contenido sin JavaScript. No envían mensajes ni abren servicios externos. Las capturas de revisión se guardan en `tmp/checks/` y no se versionan.

Para usar otro navegador Chromium instalado, definir `BROWSER_EXECUTABLE` con la ruta a su ejecutable.

## Actualizar el CV

1. Editar la experiencia y los datos en `cv.html`; los estilos están en `cv.css`.
2. Ejecutar `npm run cv:pdf` para generar `assets/Facundo_Videla_Desarrollador_Full_Stack.pdf`, la variante sin foto y la copia del enlace anterior desde la misma página.
3. Revisar el PDF completo: texto seleccionable, orden de lectura, enlaces, márgenes y posibles saltos de página. No se fuerza una altura máxima ni se oculta contenido al imprimir.
4. Ejecutar `npm run check` y actualizar las fechas de `sitemap.xml` cuando cambie el contenido.

El CV usa una columna, secciones convencionales y texto real. Las fechas y afirmaciones proceden del CV anterior; deben mantenerse actualizadas. Para cada postulación conviene adaptar el título y priorizar las habilidades pertinentes a la oferta, sin agregar experiencia que no se tenga. El formato facilita la lectura automática, pero no garantiza una selección.

## Imágenes y contacto

Las capturas publicadas son WebP con dimensiones explícitas y carga diferida. Los originales se conservan en `assets/`.

El formulario prepara un mensaje en WhatsApp; el visitante completa el envío allí. Si no se abre una pestaña, queda disponible un enlace al mensaje preparado. Sin JavaScript se ofrecen enlaces directos a WhatsApp y email.
