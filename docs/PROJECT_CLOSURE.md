# Cierre técnico de TUKI

**Fecha de revisión:** 2026-11-29
**Base Git revisada:** `c12c888c3c964c5f2ffcf0845d8a593d810fede8` (rama remota `main` al iniciar este trabajo).
**Referencia de los cambios de cierre:** revisión base `c4fc00b7`, registro documental `ed1d23f1` e integración web `414ded7d`, todos en `codex/project-closure-2026-11-29`.
**Estado:** cierre de software y documentación verificado en el worktree; el prototipo físico no se declara terminado. Los resultados exactos constan en `VALIDATION.md`.

## 1. Objetivo original

Explorar una mano derecha robótica accionada por tendones, con cinco dedos y un actuador SG90 previsto por dedo, mientras se desarrollaban diseño mecánico, electrónica de control y una interfaz digital para visualizar movimiento.

## 2. Arquitectura desarrollada

- Web Next.js independiente en `web/`, desplegable en Vercel con Root Directory `web`.
- Gemelo digital activo `web/public/models/tuki-v2n-v4-r1.glb`, compartido por Home y Studio. Technology presenta un still derivado del mismo ensamblaje. Conserva 14 articulaciones V2N, cinco clips `CLOSE_*` y API normalizada `HandPose`.
- Camera Tracking con MediaPipe en navegador, worker, calibración virtual, filtros One Euro/deadband/velocidad, arbitraje central de fuentes y adaptador `TUKI-MOCK` en memoria.
- Technology presenta un diagrama UART/PWM interactivo y coherente con el pinout documentado, su tabla seleccionable, el flujo de validación/seguridad de firmware y el estado real del proyecto. Studio ofrece una pestaña Signal Lab para ejecutar escenarios sintéticos por el mismo `HandPoseProcessor` de cámara; sus valores son simulación y no se envían al controlador.
- Parser UART común, puente de consola/API local en ESP32 y módulos de control/PWM/seguridad para FRDM-KL25Z.
- CAD y archivos de impresión separados del asset visual web. `imprimir/` es una selección de V4 R1, no evidencia de impresión o montaje exitosos.

## 3. Funcionalidades web

La web implementa cinco controles independientes, gestos y poses numéricas, grabación/reproducción local, Simon Says, piedra/papel/tijera, comandos por reconocimiento de voz cuando el navegador los soporta, Camera Tracking opcional, Signal Lab sintético y modos Exterior/Interior/Exploded. Technology permite inspeccionar las conexiones del firmware y descargar el SVG del diagrama. Todos los controles web son funciones de simulación; no hay conexión del navegador a ESP32/NXP ni control físico.

## 4. Firmware

El código está presente y el parser compartido tiene pruebas host. KL25Z usa estados ARM/DISARM/STOP, límites individuales configurables, interpolación de pulsos, timeout de enlace y watchdog. Todos los canales inician deshabilitados. El ESP32 provee consola y API HTTP local opcional protegida por token si se añade configuración local. Ninguno de estos componentes debe considerarse producción validada: compilación de destino, enlace UART, PWM en pines, Wi-Fi y actuación no se han confirmado en placas durante este cierre.

Se detectó y corrigió un error de mapeo en el quinto PWM: PTC8 no es TPM0_CH4 en el MKL25Z128 de FRDM-KL25Z; el canal 4 se reasignó a PTE31/J2-13 y el ESP32 ahora lee el campo `a0/a1` que el `STATUS` de la KL25Z realmente envía. El pinout se documenta en `docs/ELECTRICAL_WIRING.md`.

## 5. Prototipo mecánico

El propietario reporta un índice impreso/ensamblado que flexionó aproximadamente 125 grados tirando del tendón, sin retorno automático. El circuito cerrado experimental aumentó atascos; una versión anterior del pasador de PLA fue reportada mejor que una reforzada; esta última y los dedos reforzados posteriores no fueron validados. No se ha validado una mano completa ni el movimiento automático mediante cinco SG90. El reporte es observacional, no instrumental; ver `PHYSICAL_PROTOTYPE_FINAL_STATUS.md`.

## 6. Resultados comprobables

TypeScript, ESLint, 46 pruebas web, build de producción y el verificador GLB pasaron el 2026-12-01. Playwright cargó Home, Studio y Technology en un servidor local de producción; la validación registrada previamente revisó 320, 390, 768, 1024 y 1440 px, canvas/GLB, controles, juegos, laboratorio sintético y selección de pinout. En esta actualización se volvió a comprobar Technology con la selección Pinky a 390 px: el mapa muestra PTE31/TPM0_CH4/J2-13, no hay overflow horizontal de página ni errores de consola. No se concedió cámara física. La prueba C host no pudo ejecutarse por ausencia de GCC/Clang; tampoco hay toolchains/SDK de destino. La documentación de V2N + V4 R1 distingue asset visual, declaración del propietario, evidencia técnica y reserva jurídica. El esquema se cotejó con código y referencias NXP, pero no se midió eléctricamente. El despliegue Vercel de esta rama aún no está verificado.

## 7. Límites reconocidos

- Camera Tracking usa una heurística de flexión; el funcionamiento físico de webcam/móvil requiere prueba de dispositivo.
- No hay clasificación semántica de gestos desde cámara.
- No hay PID, medición de posición, control de fuerza ni realimentación articular.
- El adaptador MOCK no transmite paquetes.
- Límites de tendón, fricción, retorno, pasadores, ajuste de mano/antebrazo, holguras, fijación electrónica y operación servo de cinco dedos no están validados.
- Los builds de destino y las pruebas físicas dependen de toolchains, SDK y hardware no disponibles en esta ejecución; los resultados concretos están en `VALIDATION.md`.
- Las conclusiones de procedencia no son certificación jurídica; se mantienen créditos y notas históricas en `ASSET_LICENSES.md`.

## 8. Tecnologías y funciones reales

Next.js, React, Three.js/React Three Fiber, MediaPipe Tasks Vision, TypeScript, Vitest; C para parser y módulos KL25Z; C++/Arduino para ESP32; protocolo ASCII UART; PWM TPM0 planteado a 50 Hz; CAD/STL/STEP históricos y actuales en áreas separadas. El nombre de una tecnología no implica que la integración física haya sido probada.

## 9. Lecciones aprendidas

- Mantener una fuente única de pose y distinguir el modelo visual del de fabricación evita que la interfaz prometa propiedades mecánicas.
- Un resultado de simulación o geometría CAD no valida fricción, retorno, corriente, holgura ni durabilidad física.
- El pin mux real debe contrastarse con el MCU y el conector de placa; el nombre de canal no basta.
- Los estados de seguridad deben corresponder literalmente al protocolo implementado y a sus respuestas.
- Registrar evidencia del propietario como tal conserva el conocimiento sin convertirlo en una medición inexistente.

## 10. Posible continuación

Si se retoma la mecánica: identificar revisión de las piezas probadas, medir el comportamiento de un dedo aislado, resolver y verificar un mecanismo de retorno, y después calibrar un solo SG90 externamente antes de escalar. Si se retoma firmware: importar un SDK compatible, compilar ambos destinos y comprobar UART/PWM con instrumentos y sin tendones bajo carga. Estas son propuestas futuras, no requisitos pendientes para preservar la documentación y simulación web.

## 11. Ejecutar y mantener

- Web: `cd web; npm ci; npm run dev`.
- Web checks: comandos y resultados en `docs/VALIDATION.md`.
- Parser host: `powershell -ExecutionPolicy Bypass -File firmware/common/tests/run-host-tests.ps1` con GCC/Clang.
- ESP32: `pio run` desde `firmware/esp32/` cuando PlatformIO esté instalado.
- KL25Z: seguir `firmware/kl25z/README.md` e integrar módulos en un proyecto base FRDM-KL25Z de MCUXpresso SDK.
- Para conexiones, seguridad y primera prueba: `docs/ELECTRICAL_WIRING.md`.
- Para historial de modificaciones: `CHANGELOG.md`.

## 12. Resumen para entrevista o portafolio

TUKI es un prototipo de ingeniería que combina una mano robótica accionada por tendones, un gemelo digital web interactivo y firmware experimental para ESP32 y FRDM-KL25Z. La web permite explorar cinco dedos con controles manuales y seguimiento de flexión por cámara ejecutado en el navegador. En lo físico se probó parcialmente un dedo: el propietario reportó flexión al tirar del tendón, pero el retorno automático y la actuación completa no están resueltos. El proyecto documenta esa diferencia entre simulación, código experimental y resultados físicos.
