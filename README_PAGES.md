# Publicar en GitHub Pages

1. Sube los cambios a la rama `main`.
2. En **Settings → Pages → Build and deployment → Source**, selecciona **GitHub Actions**.
3. En **Actions**, abre **Deploy to GitHub Pages** y comprueba que termine correctamente.
4. Abre https://emex177.github.io/Star-de-a-o-nuevo/ .

El workflow compila React con Vite y publica la carpeta `dist`. La ruta base está configurada en `vite.config.ts` para este repositorio. Si cambias el nombre del repositorio, actualiza esa ruta.

## Funciones compartidas

GitHub Pages sirve archivos estáticos y no ejecuta `server.ts`. Para guardar y compartir datos necesitas un servicio de backend. El código incluye una integración con Firebase. El workflow lee la configuración web desde los secretos de Actions con los nombres indicados en `.env.example`.

**Antes de habilitar datos reales**, revisa y corrige `firestore.rules` y la autorización del cliente. Las reglas actuales permiten actualizar reinos sin acreditar al propietario y permiten leer secretos tras la fecha de apertura a quien conozca su ruta. La configuración web de Firebase se incorpora al código publicado. No incluyas claves privadas ni credenciales de servidor en variables `VITE_*`.

Sin Firebase configurado, la escena inicial funciona, pero las operaciones compartidas muestran un aviso de configuración.

## Probar localmente

Con Node.js 22.12 o posterior, ejecuta `npm ci --legacy-peer-deps` y después `npm run build`. Para previsualizar la compilación, ejecuta `npm run preview`.
