# Encuesta sobre IA y razonamiento · UMSS

La encuesta está en `/encuesta`. Los resultados reales se muestran en `/resultados`, ruta que no aparece en el menú. JSONBin guarda cada envío en un bin privado. El Worker de Cloudflare lee la colección y calcula los puntajes cuando se abre o actualiza la página de resultados. Los 34 casos simulados permanecen en `datos/respuestas-simuladas.json` solo para consulta local y no se mezclan con los resultados reales.

## Configuración en Cloudflare

El despliegue usa Workers Builds con `npm run build` y `npx wrangler deploy` desde la raíz del repositorio.

1. En **Settings → Builds → Variables and secrets**, mantén `VITE_JSONBIN_COLLECTION_ID` y `VITE_JSONBIN_WRITE_KEY`. Son variables para compilar el formulario. La segunda debe ser una Access Key de JSONBin con permiso **Bins → Create** solamente.
2. En **Settings → Variables and Secrets** del Worker publicado (fuera de Builds), crea `JSONBIN_COLLECTION_ID` como **Variable**, con el mismo ID de colección.
3. En esa misma sección crea `JSONBIN_MASTER_KEY` como **Secret**, con la Master Key de JSONBin. Esta clave no debe llevar el prefijo `VITE_` ni colocarse en el repositorio, en `.env.local` o en Builds. Cloudflare la entrega solamente al Worker durante la ejecución.
4. Despliega el commit actualizado desde `main`. Abre `/resultados` y pulsa **Actualizar** cuando quieras consultar nuevas respuestas.

Si Cloudflare muestra «Try again» al guardar las variables del Worker, verifica la sección y los permisos de tu cuenta. Como alternativa, `npx wrangler secret put JSONBIN_MASTER_KEY` desde una terminal autenticada pide el valor sin guardarlo en el proyecto. El ID también puede configurarse como Secret.

**Privacidad:** la ruta no tiene contraseña. Cualquiera que conozca `/resultados` puede ver el informe y las respuestas individuales. La Master Key no se expone al navegador; el endpoint `/api/resultados` tampoco requiere autenticación.

## Desarrollo local

Requiere Node.js 22.12 o superior. Ejecuta `npm install`, `npm test` y `npm run build`. Para probar el formulario, copia `.env.example` a `.env.local` y completa sus dos valores `VITE_`. Para probar la lectura local con Wrangler, usa un archivo `.dev.vars` ignorado por Git con `JSONBIN_COLLECTION_ID` y `JSONBIN_MASTER_KEY`; ejecuta `npm run build` y `npx wrangler dev`.

El script anterior `npm run exportar` sigue disponible como respaldo, con las variables de `.env.export.example` en `.env.export`.