# Pruebas y validación de TUKI

Este documento separa verificaciones automáticas, compilación de firmware y pruebas físicas. Una categoría no sustituye a otra.

## Web

Ejecutar desde `web/` con Node.js compatible y npm:

```powershell
npm ci
npm run typecheck
npm run lint
npm test
npm run build
node scripts/check-tuki-model.mjs
```

El verificador comprueba la estructura del GLB activo, sus nodos, escala, articulaciones, clips y grupos SG90 declarados por el modelo. Unit tests cubren la lógica de cámara, filtros, calibración, controladores y simulación MOCK que estén definidos en el árbol de tests. El build confirma compilación de producción, no interacción con una cámara física.

Prueba manual opcional en localhost o HTTPS:

1. Abre Home, Studio y Technology.
2. En Studio prueba controles manuales, cinco dedos, gestos, juegos, secuencias y modos Exterior/Interior/Exploded.
3. Inicia Camera Tracking de forma explícita; concede permiso solo si quieres probarlo y verifica pérdida/recuperación con la cámara elegida.
4. Confirma que los valores siguen siendo simulación y que detener/salir libera la cámara.

Sin una webcam o teléfono accesible, no marques como validado el comportamiento de captura, cámara frontal/trasera, permisos, FPS ni iluminación real.

## Protocolo host

Con GCC o Clang en PATH:

```powershell
powershell -ExecutionPolicy Bypass -File firmware/common/tests/run-host-tests.ps1
```

El ejecutable temporal comprueba parser ASCII, rangos de comandos y extracción del campo `a0/a1` del `STATUS` KL25Z. No prueba UART eléctrico, FreeRTOS, PWM ni actuadores.

## Firmware de destino

### ESP32

Desde `firmware/esp32/`, con PlatformIO Core y el entorno Arduino ESP32 instalados:

```powershell
pio run
```

La carga por USB se realiza solo en banco y según el procedimiento de `firmware/esp32/README.md`; este cierre no autoriza energizar servos.

### FRDM-KL25Z

El repositorio contiene módulos de aplicación, pero no es un proyecto MCUXpresso autocontenido: se requiere un SDK FRDM-KL25Z compatible, startup, linker, CMSIS y drivers del fabricante. Sigue `firmware/kl25z/README.md` para importar las fuentes. Sin esa instalación, la compilación de KL25Z no se marca como ejecutada.

## Prueba física, solo tras revisión de seguridad

La primera fase debe ser sin servos: alimentar placas por USB, verificar GND común y `PING/PONG`. Después, una sola señal de servo y alimentación externa regulada de 5 V, sin carga/tendón tenso y con un canal deliberadamente habilitado solo tras calibración individual. Los cinco canales se mantienen deshabilitados por defecto. Sigue todos los detalles de `docs/ELECTRICAL_WIRING.md`.

`STOP` congela la trayectoria objetivo manteniendo PWM mientras el sistema permanece armado. `DISARM` y el timeout ponen PWM bajo; ninguno desconecta la fuente externa. Para detener la energía del servo se debe desconectar la fuente por un medio externo disponible en banco.

## Resultados de cierre — 2026-11-29

Ejecutados desde el worktree aislado `codex/project-closure-2026-11-29`, con `web/` como directorio de trabajo:

| Comando | Resultado |
|---|---|
| `npm ci` | Pasó; dependencias instaladas desde el lockfile. La auditoría integrada reportó 0 vulnerabilidades. |
| `npm run typecheck` | Pasó. |
| `npm run lint` | Pasó. |
| `npm test` | Pasó: 4 archivos, 37 pruebas. Vite advierte que `vitest.config.ts` contiene sintaxis ESM cargada como CommonJS con el loader nativo futuro; no afecta el resultado actual. |
| `npm run build` | Pasó con Next.js 15.5.29; generó `/`, `/studio` y `/technology` estáticamente. |
| `node scripts/check-tuki-model.mjs` | Pasó: GLB V2N + V4 R1, 8,146,424 bytes, 243 nodos, 204 instancias de malla, 390,332 triángulos, 14 articulaciones, cinco clips y cinco referencias SG90; escala raíz 0.001. |
| `npm audit --json` | Pasó anteriormente en este mismo árbol de dependencias: 0 vulnerabilidades informadas. |
| `powershell -ExecutionPolicy Bypass -File firmware/common/tests/run-host-tests.ps1` | No ejecutable: termina con código 2 porque el entorno no tiene GCC ni Clang. La prueba C está presente, pero no se marca aprobada. |

Inspección de navegador Playwright contra el build local: Home, Studio y Technology cargan en anchos de escritorio y móvil; Studio muestra el canvas y descargó el GLB activo; el panel Project Status está presente; Exterior, Interior y Exploded aparecen como modos disponibles. Camera Tracking presenta el botón `Start tracking` y advierte que el permiso comienza solo tras esa acción. Se comprobó Studio a 390 px, sin overflow horizontal ni errores de consola. No se pulsó Start ni se concedió acceso: no se validó una cámara física.

Limitaciones de herramientas: no se encontraron `pio`, PlatformIO, `arm-none-eabi-gcc`, MCUXpresso SDK/IDE ni GCC/Clang. Por tanto, no se compilaron los destinos ESP32/KL25Z, no se cargó firmware, ni se probaron UART, mux/pulsos PWM eléctricos, watchdog sobre placa, alimentación, SG90 o la mano. Tampoco se probó una webcam o cámara de teléfono. Las rutas físicas siguen pendientes conforme a `PHYSICAL_PROTOTYPE_FINAL_STATUS.md`.

No se ejecutó una prueba con servos ni se activó ningún canal. El diagrama y el pinout son revisión documental contra el código y las referencias NXP citadas; la continuidad, niveles, forma de onda y cableado real requieren medición.

## Validación de la integración técnica web — 2026-11-29

En la ampliación de Technology y Studio se ejecutaron nuevamente `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` y `node scripts/check-tuki-model.mjs`. TypeScript, ESLint y el build pasaron; Vitest pasó con 6 archivos y 45 pruebas. El GLB activo mantuvo 243 nodos, 14 articulaciones, cinco clips y cinco referencias SG90. La advertencia existente de Vite sobre la carga de `vitest.config.ts` se mantiene y no impide las pruebas.

Playwright inspeccionó Home, Studio y Technology a 320, 390, 768, 1024 y 1440 px. `documentElement.scrollWidth` coincidió con `clientWidth` en las 15 combinaciones; el área del diagrama tiene desplazamiento horizontal propio en móvil para preservar legibilidad, sin provocar overflow de página. La ruta `studio#signal-lab` abre la pestaña correcta. Se cambiaron escenarios y parámetros del laboratorio y se observaron distintas salidas detectada/calibrada/filtrada. En Studio se movieron los cinco sliders, se aplicó un gesto, se capturó y reprodujo una secuencia, se inició Simon Says y se jugó una selección de piedra, papel o tijera. Tras detectar que una respuesta correcta intermedia en Simon Says deshabilitaba la ronda, se corrigió la transición; una ronda limpia permaneció habilitada hasta que el usuario respondió.

En Technology, seleccionar `Pinky` redujo la tabla al canal PTE31/TPM0_CH4/J2-13 y resaltó su línea PWM; el SVG descargable respondió con la ruta pública `/images/tuki-wiring.svg`. Camera Tracking se abrió sin iniciar captura: el botón de inicio estaba disponible y no había ningún `MediaStream` activo. Esto confirma el estado de consentimiento de la interfaz, no el funcionamiento de una cámara física. El GLB se cargó en Studio; se comprobó que Home conserva el canvas y el asset visual. Las capturas de revisión se guardaron fuera de los archivos versionados.

La comprobación final también revisó el flujo animado de arquitectura en carga directa: los cinco pasos permanecen visibles antes de que GSAP ejecute el desplazamiento de entrada, evitando que la sección parezca vacía si la animación se retrasa. Se inspeccionaron de nuevo Home, Studio y Technology en los cinco anchos; no hubo errores de página y el ancho desplazable no superó el ancho del documento en ninguna ruta. El canvas de Studio y los recursos estáticos de Home cargaron en las comprobaciones posteriores a su carga.

Limitaciones: no se probó cámara/webcam ni micrófono físico, no se validaron permisos reales, FPS de inferencia en teléfonos ni el comportamiento de la API de voz con servicios de navegador. Los anchos simulados no sustituyen una inspección en dispositivos físicos. Tampoco se probaron Vercel, conexiones eléctricas o actuadores: no se publicó este cambio durante esta ejecución.

## Revisión de alcance y seguridad — 2026-12-04

Esta revisión partió de `origin/main` en `894b995` dentro de una rama y worktree aislados. El modelo activo y los controles de Studio se conservaron. Se retiró de Technology y de la especificación una referencia a planes de hardware descartados. La cámara, la calibración digital, One Euro, deadband, límite de velocidad y Signal Lab permanecen descritos como procesamiento de simulación. No se eliminó contenido histórico CAD/STL, firmware ni recursos de modelo.

Desde `web/`, `npm ci` pasó y la auditoría de instalación informó cero vulnerabilidades. `npm audit --omit=dev` también informó cero. El lockfile ahora resuelve `cross-spawn` 7.1.2 (antes 7.0.6) y `minimatch` 11.0.10 (antes 11.0.9); no se cambió `package.json`. Verificación final: `npm run typecheck`, `npm run lint`, `npm test` (6 archivos, 47 pruebas), `npm run build` (rutas Home, Studio y Technology generadas) y `node scripts/check-tuki-model.mjs` pasaron. Vitest conserva una advertencia informativa del loader nativo para `vitest.config.ts`.

`pio run -d firmware/esp32` compiló para ESP32 Dev Module; esto no equivale a cargar o probar la placa. La prueba host de `firmware/common/tests/run-host-tests.ps1` no se pudo ejecutar porque no hay GCC ni Clang. Tampoco está disponible el SDK/toolchain MCUXpresso para compilar la KL25Z. No se cargó firmware ni se conectaron placas, servos o cámaras.

Playwright revisó Technology a 390, 768, 1024 y 1440 px, incluyendo capturas desktop y móvil; el documento no presenta overflow horizontal y la sección de límites usa dos columnas en pantallas amplias y una columna en móvil. Home y Studio se revisaron en esos anchos: no se observó overflow de página y Studio conservó su canvas. Las capturas de esta pasada están en `.playwright-mcp/` local y no forman parte del commit. No se probó la cámara desde hardware físico ni producción Vercel.
