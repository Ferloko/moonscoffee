# Moon’s Coffee

Web en español de la cafetería de Portola Drive, Rockford Hills. Incluye la carta con 127 productos, las escenas 3D del vaso y la bolsa, el Club, las Gift Cards, favoritos y el pago con Fleeca V2 para GTA World.

## Arranque local

Usa Node.js 20 o posterior con npm. Usa el cliente oficial de Redis para las conexiones nativas. Ejecuta estos comandos desde la raíz del repositorio.

```sh
npm ci
npm run build
npm test
npm start
```

Abre [la portada local](http://127.0.0.1:3000/). El servidor escucha en el equipo local y admite la variable de entorno `PORT` para cambiar el puerto. Detén el servidor con Ctrl+C.

## Dónde editar

| Archivo | Contenido |
| --- | --- |
| `build.mjs`, `hero.html`, `take.html` | Generación de páginas, navegación, portada y sección para llevar |
| `loyalty.mjs` | Plantillas de Moon’s Club y Gift Cards |
| `dist/data.js` | Carta, categorías, referencias y guías |
| `dist/ui.js`, `dist/app.js` | Componentes, búsqueda, pedido, Club y tarjetas |
| `dist/home.js`, `dist/scene.js` | Modelos paramétricos, materiales, iluminación y movimiento |
| `dist/style.css`, `dist/loyalty.css` | Estilos y adaptación a móviles |
| `dist/assets/` | Imágenes, logo, texturas, tipografías y licencias de las fuentes |

**Conserva la carpeta `dist/`**. Incluye recursos y archivos fuente que necesita el generador. Al editar la carta o las plantillas, vuelve a ejecutar `npm run build`. El generador escribe los archivos HTML de cada ruta. Si retiras un producto o cambias su dirección, revisa también la carpeta de la ruta anterior.

## Comprobaciones y alojamiento

`npm test` revisa las páginas y la carta, así como las referencias de imágenes, estilos y texturas. Para probar la interacción, abre `/carta/`, `/club/` y `/gift-cards/` desde el servidor local.

El contenido de `dist/` se sirve desde la raíz de un dominio o subdominio con soporte para `index.html` en cada carpeta. Las rutas empiezan por `/`. El repositorio es independiente del alojamiento original.

El proyecto de Vercel sirve `dist/` y las funciones de `api/`. La rama de producción es `main`. La versión anterior está en el commit `1313263`. Los CSV históricos se conservan fuera del directorio publicado.

## Fleeca para GTA World

En el Merchant Center registra estas dos direcciones exactas, sin barra final.

| Campo | Dirección |
| --- | --- |
| Redirect URI | `https://moonscoffee.vercel.app/api/fleeca/redirect` |
| Callback URI | `https://moonscoffee.vercel.app/api/fleeca/callback` |

En Vercel abre el proyecto, entra en Settings → Environment Variables y configura las variables de servidor. Después de cada cambio vuelve a desplegar. Mantén las claves fuera del repositorio y del código del navegador.

| Variable | Uso |
| --- | --- |
| `FLEECA_API_KEY` | Clave privada del comercio. Sin ella el botón de pago permanece deshabilitado. |
| `FLEECA_MODE` | `0` para pruebas, por defecto. `1` para cobrar dólares del juego en producción. |
| `FLEECA_BASE_URL` | Por defecto `https://banco-es.gta.world`. Para el servidor internacional, `https://banking.gta.world`. |
| `REDIS_URL` o `KV_URL` | Conexión nativa de Redis. Se recomienda TLS con `rediss://`. Para el modo 1 se necesita esta conexión o la alternativa REST. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Alternativa REST de Upstash. También admite `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`. |
| `RESEND_API_KEY`, `RESEND_FROM`, `RESEND_TO_EMAIL` | Opcionales en conjunto. Remitente verificado y buzón del local para recibir el detalle de cada pago confirmado en modo 1. |

1. Prueba primero con `FLEECA_MODE=0`. Comprueba en `/api/checkout` que `ready` sea verdadero y `live` falso. La prueba sin Redis consulta al banco al volver y no guarda pedidos en el servidor.
2. Añade un producto y visita `/carrito/` y `/checkout/`. Usa datos ficticios del personaje. Comprueba el importe al abrir el banco y el regreso a `/pago/` en el mismo navegador. Los pagos de prueba conservan el carrito.
3. Con Redis conectado repite la prueba. Comprueba el POST de Fleeca a la URL de callback y las entradas de Redis. Para verificar el caso de navegador cerrado, finaliza una prueba sin volver a la tienda y revisa que se registre el pago. No pases a modo 1 hasta comprobar el circuito.
4. Para operar, activa el modo 1 en producción y comprueba que el equipo recibe los pedidos. Sin Resend hay que consultarlos en Redis. Busca `moons:live:order:<payment_id>` para el detalle y `moons:live:paid:<payment_id>` para la fecha de confirmación. En pruebas el prefijo es `moons:test:`. Los pedidos caducan en 30 días. Un pedido pendiente no autoriza la entrega.

### Importes y seguridad

- `dist/prices.js` comparte las tarifas anteriores entre cliente y servidor. Las bebidas nuevas usan la familia de precios equivalente. Los batidos usan la tarifa fría genérica. Los artículos envasados y de comida cuestan $4,95. Los valores 30 y 40 del CSV no se usan para cobrar.
- El cálculo usa centavos, suma $2,99 a domicilio y aplica 8,75 % sobre productos y envío. Fleeca admite dólares enteros. Se muestra el ajuste al dólar más cercano antes de crear el pago.
- El servidor valida opciones y cantidades y recalcula el total. POST a `/api/checkout` crea el pago. La redirección solo abre el comprobante. El callback valida la firma HMAC-SHA256 sobre el cuerpo original. El estado se comprueba mediante el aviso firmado o la API de Fleeca, validando el importe, el identificador y el modo.
- Los reintentos de un mismo pedido en modo 1 reutilizan el enlace. El correo de Resend usa una clave de idempotencia. Si falla, se puede reintentar mediante otra consulta o reenvío del callback. No hay tarea de reintento automática.
- El navegador conserva el carrito y el último comprobante. Moon’s Club y las Gift Cards son simulaciones locales sin descuento en Fleeca. La sede que procesa pedidos es el dominio de Vercel.
- `npm test` verifica las rutas y ejecuta pruebas de pagos con servicios simulados. Para usar un archivo de configuración local privado ejecuta `node --env-file=.env.local scripts/serve.mjs` con Node 24.

## Encuesta de satisfacción

Después del pago, el cliente puede abrir la encuesta desde el ticket o volver al último pedido desde el carrito en el mismo navegador. Puede dar de 1 a 5 estrellas al producto y al servicio y escribir un comentario opcional de hasta 500 caracteres.

Para consultar las respuestas, abre el explorador de datos de Upstash y filtra las claves por `moons:live:survey:*`. Cada entrada contiene el código del pedido, los productos, la modalidad de entrega, las dos puntuaciones, el comentario y la fecha. Caduca 30 días después del envío. El servidor exige un comprobante válido y un pedido pagado. Solo guarda la primera respuesta. En modo de prueba el envío se simula sin guardar datos.


Al vincular una base de datos a Production, vuelve a desplegar el proyecto. La consulta a `/api/checkout` comprueba la lectura y escritura de una clave temporal de estado sin crear pedidos. Si `ready` es falso, `order_storage` indica una conexión ausente o ambigua y `order_storage_connection` indica que Redis no pudo completar la comprobación. Este diagnóstico no valida las credenciales bancarias con una compra.

## Gift Cards en Supabase

Las invitaciones se guardan en public.gift_cards. La función moon_invitation admite crear, recuperar y descontar bebidas de prueba con un código privado aleatorio. Solo se guarda su hash en la base de datos. El navegador conserva el código y una copia local. Para recuperar una tarjeta en otro dispositivo, copia el código en Mis tarjetas. El PNG no contiene el código. La opción de quitar solo retira la copia local. Las tarjetas antiguas se pueden guardar al abrirlas y confirmar la migración. No otorgan crédito en Fleeca.
