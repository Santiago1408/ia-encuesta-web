# Encuesta sobre IA y razonamiento · UMSS

Sitio estático en React. `/encuesta` envía las respuestas directamente a JSONBin. `/resultados` abre un informe local. El alojamiento publica archivos estáticos.

## Conexión a JSONBin

1. En **Collections**, crea una colección de prueba y copia su ID.
2. En **API Keys**, crea una **Access Key** y habilita solo el permiso **Bins → Create**. Deja desactivados Read, Update y Delete. La Access Key de creación aparecerá en el sitio compilado. Si necesitas limitar quién puede enviar o controlar abuso, el envío directo desde el navegador no ofrece un control adicional de acceso.
3. Copia `.env.example` como `.env.local` y coloca los valores:

   ```ini
   VITE_JSONBIN_COLLECTION_ID=ID_DE_LA_COLECCION
   VITE_JSONBIN_WRITE_KEY=ACCESS_KEY_SOLO_DE_CREACION
   ```

   La **Master Key** nunca va en `.env.local`, en variables `VITE_` ni en una plataforma de hosting para este sitio. Cada envío correcto crea un bin privado en la colección.

## Ejecutar y publicar

Necesitas Node.js 22.12 o superior.

```sh
npm install
npm test
npm run dev
```

Abre la dirección de Vite y haz un envío. En JSONBin, abre la colección de prueba y verifica que aparezca un bin **privado**. Luego configura el ID de la colección del estudio y recompila:

```sh
npm run build
```

Puedes publicar en [Cloudflare Pages](https://developers.cloudflare.com/pages/):

- **Con Git.** Sube el contenido de esta carpeta a la raíz de un repositorio y conéctalo a Pages con **Import an existing Git repository**. Indica `npm run build` como comando y `dist` como salida. En las variables del proyecto define `NODE_VERSION=22`, `VITE_JSONBIN_COLLECTION_ID` y `VITE_JSONBIN_WRITE_KEY`. Cloudflare instala las dependencias y compila el sitio.
- **Con archivos ya compilados.** Crea un proyecto con [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) y sube la carpeta `dist`.

Abre `/encuesta` en el dominio que asigne Pages. Si cambias la colección o revocas la Access Key, vuelve a compilar y desplegar.

## Resultados opcionales

- En `/resultados`, elige `datos/respuestas-simuladas.json` para ver los 34 casos del escenario A.
- Para consultar envíos reales, copia `.env.export.example` como `.env.export`, coloca el ID de la colección y tu **Master Key**. Ejecuta `npm run exportar` y abre el JSON que aparece en `exportaciones/`. El script lee los bins privados, conserva el sello de fecha de JSONBin, omite registros inválidos y quita duplicados de los reintentos.
- El informe con datos reales y el archivo `.env.export` se quedan en tu equipo.

[Referencia de JSONBin para crear bins](https://www.jsonbin.io/api-reference/bins/create).
