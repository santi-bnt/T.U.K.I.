# Control, filtros y seguridad de TUKI

Este documento separa el procesamiento visual del seguimiento de cámara y el control experimental de actuadores. Los valores de `HandPose` pertenecen a la simulación; no son posiciones, ángulos ni mediciones de los SG90.

## Seguimiento de cámara y filtro visual

`web/src/lib/hand-tracking.ts` convierte 21 landmarks de MediaPipe en cinco valores normalizados independientes. La flexión de índice, medio, anular y meñique combina los ángulos de articulación con la distancia punta-muñeca normalizada por la longitud de la palma. El pulgar combina flexión articular y oposición normalizada hacia el centro de la palma. Son heurísticas para el gemelo digital, no reconocimiento semántico ni medición anatómica.

Cada dedo tiene su propio filtro One Euro. Los valores iniciales configurables son `minCutoffHz=1.2`, `beta=0.025`, `derivativeCutoffHz=1`, `deadZone=0.012` y `maxSpeedPerSecond=2.5` unidades normalizadas/s. Los extremos deliberados 0 y 1 evitan que el suavizado o la zona muerta dejen un residuo en el endpoint; el limitador de velocidad sigue acotando el recorrido visual. Los timestamps no finitos, futuros (>50 ms), antiguos (>250 ms) y no crecientes se rechazan. La interfaz marca pérdida después de 650 ms y vuelve a sembrar el filtro al recuperar el seguimiento.

La calibración abierta/cerrada es independiente por dedo. Las capturas se aceptan sobre una ventana estable de muestras; un span menor a 0.08 se informa como no utilizable y ese dedo conserva la estimación sin calibrar. La calibración reescala solo el simulador. Las pruebas automáticas de `web/src/lib/hand-tracking.test.ts` cubren ruido/zona muerta, rate limit, extremos, muestras inválidas y fuera de orden, spans individuales, recuperación y una respuesta sintética menor a 600 ms. Esos datos son pruebas de software, no evidencia de cámara física ni de latencia de dispositivo.

## Arbitraje y transporte simulado

`HandMotionController` es el único propietario de `HandPose` y aplica la prioridad de fuentes documentada en `docs/ARCHITECTURE.md`. Camera Tracking, controles manuales, juegos y reproducción no mantienen una segunda pose del gemelo. `TUKI-MOCK` conserva y registra eventos en memoria: no abre sockets, USB, UART ni conexiones hacia las placas. El navegador no manda comandos al firmware.

## Control experimental de FRDM-KL25Z

El firmware de `firmware/kl25z/` procesa comandos por UART y, si se integra en un proyecto MCUXpresso SDK compatible, genera TPM0 nominal a 50 Hz/20 ms. `servo_config.c` deja deshabilitados los cinco canales; el firmware no permite `ARM` si ninguno está habilitado o si la configuración no pasa sus límites. Los pulsos son microsegundos, no ángulos calibrados. La ventana inicial 1490–1510 µs es una configuración de puesta en marcha conservadora, no un rango mecánico demostrado.

`POSE` valida los cinco pulsos antes de aceptar cualquier objetivo. La trayectoria avanza como máximo 8 µs cada 20 ms por canal habilitado (400 µs/s). Los límites configurados y la inversión se revisan antes de emitir la señal. `STOP` cancela objetivos pendientes y conserva PWM en la posición actual mientras siga armado. `DISARM` pone las salidas PWM bajas; no desconecta la fuente externa ni garantiza retención mecánica. La ausencia de comandos válidos durante 1.5 s en estado armado desarma, pone PWM bajo y deja una falla enclavada hasta `DISARM`.

El watchdog de hardware se refresca en el lazo principal; si el programa deja de progresar, su función es reiniciar el MCU. No es un e-stop ni corta los 5 V del servo. No hay PID, sensor de posición, realimentación de fuerza ni retorno automático implementado. No se autoriza movimiento físico hasta inspección, calibración por canal y prueba controlada con un servo sin tensión en el tendón.

La tabla, diagrama y procedimiento de conexión están en [`ELECTRICAL_WIRING.md`](ELECTRICAL_WIRING.md). La fuente de cada señal y las limitaciones de prueba se detallan en [`VALIDATION.md`](VALIDATION.md).
