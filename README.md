# Amigo Invisible - Córdoba 2026

Cada uno se apunta con su correo, se hace el sorteo y a cada uno le llega un enlace privado para descubrir a quién le regala. Nadie (ni el admin) ve las asignaciones.

## Desplegar en Vercel

1. Sube esta carpeta a un repo de GitHub e impórtalo en Vercel (o `npx vercel` desde la carpeta).
2. En el proyecto de Vercel → **Storage** → **Upstash Redis** (Marketplace) → créalo y conéctalo al proyecto. Añade solo `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. En **Settings → Environment Variables** añade:
   - `RESEND_API_KEY` — una API key de Resend con permiso de envío.
   - `ADMIN_KEY` — una clave larga que solo sabrás tú (para `/admin`). En mi local en un txt.
   - Opcionales: `EMAIL_FROM` (por defecto `Amigo Invisible <amigoinvisible@mikel-landa-etxea.com>`) y `APP_URL` si usas un dominio propio. `ADMIN_EMAIL`: si lo pones, te llega un correo cada vez que alguien añade o cambia sus pistas (solo dice quién, no el contenido).
4. Redeploy para que coja las variables.

## Ilustraciones

Pon una imagen por persona en `public/ilustraciones/<id>.png`, con el `id` de `lib/config.ts`: `noe.png`, `tito.png`, `sil.png`, `benja.png`, `feli.png`, `fa.png`, `ceci.png`, `pedrito.png`, `alvaro.png`, `clarita.png`, `anita.png`, `fabri.png`. Cuadradas, ~800×800. Si falta alguna, se muestra la inicial. Se pueden añadir **después** del sorteo.

## Uso

1. Comparte la URL. Cada uno elige su nombre y pone su correo (Pedrito y Clarita: el de su papá/mamá). Si alguien se equivoca de correo, vuelve a apuntarse y se sobrescribe.
2. Cuando estén los 12, entra en `/admin` con tu `ADMIN_KEY` y pulsa **Hacer el sorteo y enviar correos**. Es un único envío en lote: o salen todos o ninguno (y se puede reintentar).
3. Si alguien pierde el correo o cambia de dirección: **Reenviar** en `/admin`. Reenvía el mismo correo guardado en Resend sin que tú veas el enlace.

## Reglas del sorteo (`lib/config.ts`)

- Ciclo único: nadie se toca a sí mismo y nadie se regala mutuamente.
- `PAIRS`: no se regalan entre sí (Anita–Fa, Feli–Sil, Benja–Sil).
- `guardian`: un menor nunca le regala a quien recibe su correo (Pedrito→Alvaro, Clarita→Ceci), para no destapar la sorpresa.

Para añadir a alguien: una línea en `PEOPLE` antes del sorteo. `npm run check` ejecuta 10.000 sorteos y comprueba todas las reglas sin imprimir ninguna pareja.

## Privacidad

- El sorteo se calcula en memoria, no se registra en logs y nunca se devuelve por la API.
- El correo solo lleva un enlace, así que el panel de Resend no muestra nombres ni imágenes.
- Cada asignación se guarda cifrada (AES-256-GCM) con una clave derivada del token del enlace. La base de datos solo guarda el hash del token.
- La página de resultado avisa si ya se había abierto antes, con fecha y hora. Si el admin abriera un enlace ajeno desde el panel de Resend, quedaría registrado. Las visitas automáticas de los antivirus de correo no cuentan, porque solo cuenta el botón.
- No protege frente a alguien que manipule a propósito la base de datos. Para una familia, sobra.

## Probar en local

`npm install && ADMIN_KEY=test npm run dev`. Sin Upstash ni Resend usa memoria y los correos se imprimen en la consola. Ojo: esto muestra los enlaces, así que pruébalo solo antes del sorteo real.
