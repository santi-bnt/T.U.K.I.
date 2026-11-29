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
