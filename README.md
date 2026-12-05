# TUKI

**Tendon-Driven Universal Kinetic Interface** es un proyecto de ingeniería de una mano robótica derecha accionada por tendones. El repositorio reúne un gemelo digital interactivo, trabajo CAD/impresión y firmware experimental para ESP32 y NXP FRDM-KL25Z.

**Demostración:** [sitio TUKI](https://tuki-arm.vercel.app/) · [Studio](https://tuki-arm.vercel.app/studio) · [Technology](https://tuki-arm.vercel.app/technology)

> La simulación web está implementada. El prototipo físico solo se ha probado parcialmente: la flexión y el retorno de un dedo no equivalen a una mano completa validada. No se ha demostrado la actuación automática de cinco SG90.

## Estado del proyecto

- **Web:** Home, Studio y Technology utilizan el ensamblaje visual V2N + V4 R1. Studio ofrece cinco controles normalizados, gestos, números, Simon Says, piedra/papel/tijera, grabación/reproducción, voz del navegador y Camera Tracking como entradas de simulación.
- **Exploración técnica:** Technology contiene un diagrama eléctrico interactivo, tabla de pines, flujo explicativo de firmware y estado de proyecto. Studio incluye Signal Lab para probar el mismo `HandPoseProcessor` con patrones sintéticos y parámetros ajustables; ninguna de estas vistas transmite comandos físicos.
- **Cámara y filtrado:** MediaPipe estima la flexión de cinco dedos en el navegador. La calibración digital por dedo y el filtro One Euro con zona muerta y límite de velocidad procesan esa entrada para la simulación; Signal Lab permite inspeccionar el mismo procesador con señales simuladas. Los fotogramas no se envían a TUKI. La función requiere HTTPS/localhost y permiso explícito; el funcionamiento con cámaras físicas no se declara validado en este cierre.
- **Firmware:** existen el parser común de UART, el puente ESP32/PlatformIO y las fuentes de aplicación KL25Z para integrarse en un proyecto MCUXpresso SDK. Los cinco canales arrancan deshabilitados; no hay calibración mecánica incorporada. Ver [`firmware/README.md`](firmware/README.md).
- **Prototipo físico:** el propietario reporta un índice impreso y ensamblado que flexionó aproximadamente 125° al tirar del hilo de pesca, pero no retornó por sí mismo. El circuito cerrado experimental aumentó atascos. No se validó una mano completa ni actuación automática mediante SG90. Detalle: [`docs/PHYSICAL_PROTOTYPE_FINAL_STATUS.md`](docs/PHYSICAL_PROTOTYPE_FINAL_STATUS.md).
- **Límites:** no hay PID, medición de posición, control de fuerza ni comunicación entre la web y el firmware. `TUKI-MOCK` es simulación en memoria. El GLB del sitio es visual y no prueba encajes físicos.

## Estructura

- `web/`: app Next.js independiente; es el Root Directory de Vercel.
- `firmware/common/`: parser UART compartido y pruebas host.
- `firmware/esp32/`: proyecto PlatformIO Arduino, consola serial y API local opcional protegida por token.
- `firmware/kl25z/`: fuentes para FRDM-KL25Z y guía de integración en MCUXpresso SDK.
- `hardware/`: inventario, CAD y artefactos de fabricación por separado.
- `imprimir/`: selección curada de archivos V4 R1; sigue la lista de `imprimir/LEEME.md`.
- `docs/`: especificación, arquitectura, procedencia, guía eléctrica, validación y cierre.

## Ejecutar la web

Requisitos: Node.js 20.19+ o 22.12+ y npm.

```powershell
cd web
npm ci
npm run dev
```

Abre `http://localhost:3000`. La app no requiere base de datos, variables de entorno ni hardware. Camera Tracking pide permiso solo cuando se inicia desde Studio.

## Verificación web

Desde `web/`:

```powershell
npm run typecheck
npm run lint
npm test
npm run build
node scripts/check-tuki-model.mjs
```

## Verificación de firmware

Las pruebas host del protocolo están en `firmware/common/tests/`. Ejecuta `powershell -ExecutionPolicy Bypass -File firmware/common/tests/run-host-tests.ps1` con GCC o Clang disponible. Para compilar ESP32 se necesita PlatformIO y su plataforma Arduino; para KL25Z se necesita MCUXpresso IDE/SDK compatible y toolchain ARM. Las compilaciones de firmware y pruebas UART/placa/servo requieren herramientas ausentes o hardware y no se deben marcar como aprobadas sin ejecutarlas.

Consulta [`docs/VALIDATION.md`](docs/VALIDATION.md) para los pasos reproducibles y los límites de evidencia. [`docs/CONTROL_AND_FILTERS.md`](docs/CONTROL_AND_FILTERS.md) explica el filtro visual, el arbitraje de pose y el control experimental sin confundirlos.

## Conexiones eléctricas

El siguiente esquema corresponde al pinout indicado por el firmware y está sujeto a verificación con las placas reales. Consulta [`docs/ELECTRICAL_WIRING.md`](docs/ELECTRICAL_WIRING.md) antes de cablear; los cinco SG90 requieren una fuente externa regulada de 5 V y tierra común.

![Diagrama de conexiones TUKI: ESP32, FRDM-KL25Z y cinco SG90](docs/images/tuki-wiring.svg)

## Vercel

Importa `santi-bnt/T.U.K.I.` como aplicación Next.js y selecciona **Root Directory: `web`**. No hacen falta servicios ni variables de entorno. La web pública HTTPS habilita el contexto seguro necesario para solicitar cámara; el permiso sigue siendo decisión del usuario. La API HTTP local opcional del ESP32 no es accesible de forma general desde una página pública HTTPS por las reglas de contenido mixto, CORS y acceso a redes privadas.

## Procedencia y licencias

Consulta [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md). Se conserva el historial de prototipos que exploraron Shapekit y sus notas CC BY-NC 4.0. El modelo activo se documenta separando la declaración del propietario de la evidencia técnica disponible; no es una certificación jurídica.

## Resumen para portafolio

TUKI es un prototipo de ingeniería de una mano robótica accionada por tendones. Integra un gemelo digital web de cinco dedos, seguimiento de flexión de la mano mediante cámara para simulación, un protocolo UART compartido y firmware experimental para ESP32/FRDM-KL25Z. Las pruebas físicas se limitaron, según el propietario, a un dedo; el retorno automático y la actuación completa todavía no están resueltos ni validados.
