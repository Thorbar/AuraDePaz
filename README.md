# Aura de Paz v3.0
Base: rama master recuperada de GitHub, entregada el 17/12/2026. Conserva diseño, icono, idiomas, páginas y animaciones de auradepaz.es. No se ha publicado.

## Arranque en Windows
Recomendado Node.js 22 para Angular 19. Desde la carpeta donde está package.json:
```powershell
npm ci
npm start
```
Abre http://localhost:4200. No necesitas certificados de ASP.NET. El backend se ejecuta en otra terminal:
```powershell
cd backend-email
npm ci
Copy-Item .env.example .env
npm start
```
El endpoint http://localhost:3000/health funciona sin secretos. Para activar pago de prueba, configurar .env con cuenta Firebase Admin privada, clave sk_test de Stripe, correo de pruebas autorizado y, opcionalmente, SMTP y webhook de prueba. Verificar el correo de la cuenta en Firebase Authentication. No enviar credenciales por chat ni Git. NODE_ENV=development utiliza Stripe test. El frontend únicamente redirige a la URL de Stripe.

## Configuración
La carpeta src/environments se mantiene excluida de Git mediante /src/environments/. Se incluye en el ZIP para ejecutar el proyecto localmente y contiene configuración pública Firebase y la URL API. Guarda una copia privada: tras clonar GitHub, restaura environment.ts y environment.prod.ts antes de compilar. Aunque no estén en Git, los valores del frontend son visibles en el navegador; nunca incluyas secretos privados en estos archivos. environment.ts usa localhost:3000, environment.prod.ts usa auradepaz.onrender.com. Angular reemplaza el archivo en la compilación de producción. Las claves Stripe públicas ya no son necesarias porque Stripe Checkout devuelve la URL alojada. .env y cuentas de servicio se excluyen.

## Comprobar
```powershell
npm run build
node --test backend-email/order.test.js
```
El compilador Angular (plantillas y TypeScript) se comprobó en ambas configuraciones; las pruebas de cálculo y el diagnóstico HTTP pasaron. El build completo no pudo terminar en Linux debido a los binarios Windows de la copia original; usa npm ci en Windows. No se probaron pagos, SMTP, Firebase remoto ni el navegador.

## Publicación coordinada (no ejecutar sin validar)
1. Comprueba en Firebase Console > Hosting qué sitio tiene conectado auradepaz.es. .firebaserc contiene proyecto aura-de-paz y dos targets: default y auradepaz-es. No adivinar cuál es el sitio real.
2. Si Render compila Angular desde GitHub, aprovisiona los dos archivos de src/environments mediante configuración privada del servicio o un paso previo al build; no los subas al repositorio. En Render, conserva la configuración y secretos existentes en copia segura. Configura build en raíz: npm ci && npm --prefix backend-email ci && npm run build; start: npm run start:server; NODE_ENV=production. Configura FIREBASE_SERVICE_ACCOUNT_JSON o GOOGLE_APPLICATION_CREDENTIALS. No habilitar pagos reales hasta superar las pruebas con Stripe test. Configura CHECKOUT_TEST_EMAIL y WEBHOOK_SECRET_TOKEN del endpoint /webhook; con SMTP y ENABLE_LIVE_PAYMENTS=true se habilita el modo live solo para la cuenta autorizada. Mantener el backend anterior y usar instancia de pruebas en paralelo hasta estar listo. Los contratos API cambiaron: no mezclar frontend v3 con backend antiguo.
3. Revisar reglas actuales de Firestore e impedir escritura directa desde clientes en checkout-sessions e historial. firestore.rules.example es un ejemplo parcial; no desplegar automáticamente. Preservar permisos necesarios para personalización y perfiles.
4. npm run build. firebase login; firebase projects:list; firebase hosting:sites:list --project aura-de-paz. En firebase.json añadir "target": "auradepaz-es" al objeto hosting SOLO si es el target real confirmado; si corresponde al otro target usar "default". Publicar una preview: firebase hosting:channel:deploy v3-review --project aura-de-paz --only auradepaz-es (sustituir por target real). La API restringe orígenes, añadir el dominio exacto de preview a la lista para pruebas de API. Solo publicar cuando se verifique: firebase deploy --only hosting:auradepaz-es --project aura-de-paz (sustituir por target real confirmado).
5. GitHub: crear rama rev-v3 desde master. Copiar el contenido de este ZIP sobre una copia de trabajo, revisar git status y comprobar git check-ignore -v src/environments/environment.ts; si ya estaban bajo seguimiento, ejecutar git rm -r --cached -- src/environments (conserva los archivos locales), eliminar archivos que ya no están, git add -A, git diff --cached --stat, git commit -m "Refactor Aura de Paz v3.0", git push -u origin rev-v3. No hacer force push ni borrar master/test.
6. No cambiar DNS de IONOS. Mantener enlace de producción y rollback disponible.

## Alcance
Catálogo único en src/assets/catalog.json (precios, pesos, textos e imágenes); rutas originales, seis categorías y detalle común. Navidad, Halloween y Sant Jordi conservan registros de prueba pero no se pueden añadir al carrito porque faltan sus fotografías. Mística sigue siendo un producto de prueba de la versión original. La creación personalizada se conserva como estaba, no se presenta como venta automatizada.

## Documentación
Los dos documentos Word actualizados están en docs/.
