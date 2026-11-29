# Camera Tracking en TUKI Studio

## Estado vigente

Camera Tracking está implementado como una entrada opcional para la simulación del navegador. No mueve servos ni envía vídeo a un servidor TUKI. El usuario inicia la captura de forma explícita; entonces el navegador solicita permiso y entrega fotogramas al worker local de MediaPipe Hand Landmarker.

MediaPipe estima 21 landmarks. `web/src/lib/hand-tracking.ts` interpreta flexión aproximada para cinco dedos, aplica calibración abierta/cerrada por dedo, filtros One Euro, zona muerta y límite de velocidad. El resultado se entrega al único propietario de pose, `HandMotionController`, que arbitra las fuentes y actualiza `HandPose`. La cámara no ejecuta una clasificación semántica de gestos ni calibra el mecanismo físico.

## Privacidad, permisos y compatibilidad

- La aplicación no sube fotogramas, imágenes ni vídeo a sus propios servicios. El modelo de MediaPipe y el runtime WASM se descargan de Google/jsDelivr al iniciar la función; MediaPipe declara recopilar métricas de uso y rendimiento.
- `getUserMedia` necesita HTTPS o `localhost`, permiso del usuario y un dispositivo disponible. Al detener la función, salir de Studio o cambiar el modo, se liberan las pistas multimedia y el landmarker.
- La lista de cámaras depende del navegador y normalmente se completa después de conceder permiso. Safari, Chromium y dispositivos móviles pueden tener políticas distintas de selección y orientación.
- La detección con webcam o teléfono real no se ha validado como prueba física reproducible en este cierre. Las pruebas automatizadas usan landmarks sintéticos y verifican estados, filtros y control; no sustituyen esa prueba.

## Diagnóstico y calibración virtual

El panel separa valores detectados, calibrados, filtrados y aceptados por el controlador. También presenta pérdida/recuperación, FPS aproximados, latencia estimada y eventos del adaptador `TUKI-MOCK`. Los JSON exportados por acción explícita contienen landmarks y valores numéricos etiquetados; no contienen imágenes ni vídeo.

La calibración abierta/cerrada remapea únicamente el intervalo visual de cada dedo. Si un dedo no muestra rango suficiente, se indica y se conserva su estimación sin calibrar. No representa grados SG90, tensión de tendón ni límites mecánicos.

## Límites

La interpretación es una heurística de flexión, no un clasificador de gestos. Oclusión, orientación, encuadre, iluminación y anatomía afectan el resultado. Los filtros suavizan la simulación; no hay PID, sensor de posición, control de fuerza ni lazo físico de retroalimentación. El adaptador MOCK es enteramente en memoria y no abre UART, HTTP, Wi-Fi ni una conexión a una placa.

Para el flujo de datos completo, prioridades y pruebas, consulta [`ARCHITECTURE.md`](ARCHITECTURE.md), [`DIGITAL_TWIN.md`](DIGITAL_TWIN.md) y [`CAMERA_TRACKING_DIAGNOSIS.md`](CAMERA_TRACKING_DIAGNOSIS.md).
