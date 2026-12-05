# Estado final del prototipo físico TUKI

**Fecha de cierre documental:** 2026-11-29
**Fuente de observaciones físicas:** declaración del propietario del proyecto. No se recibieron registros instrumentales de ángulo, fuerza, corriente, vídeo de ensayo ni número de revisión de cada pieza.

## Diseño contemplado

TUKI se concibió como una mano derecha de cinco dedos accionada por tendones. La arquitectura prevé cinco SG90, uno por dedo, con controlador NXP FRDM-KL25Z y puente/conectividad ESP32. El modelo web activo combina la mano visual V2N y el ensamblaje visual V4 R1. Ese ensamblaje web no establece qué revisión exacta se montó durante las pruebas del dedo.

La revisión y los identificadores de las piezas físicas probadas no quedan determinados en la evidencia disponible. Por tanto, no se atribuye el ensayo del índice a V2N, V4 R1, un paquete de impresión específico ni a una geometría actualmente publicada.

## Impresión y montaje reportados

- El propietario reporta un dedo índice impreso y ensamblado con pasadores de PLA.
- También reporta haber probado hilo de pesca con distintos recorridos.
- No hay evidencia suficiente para afirmar que la mano completa, el antebrazo, cinco servos, la KL25Z y la ESP32 hayan sido ensamblados como un sistema operativo.
- No se generaron ni modificaron piezas para este cierre. No se declara éxito de impresión nuevo.

## Pruebas y observaciones del propietario

| Ensayo comunicado | Resultado comunicado | Naturaleza de la evidencia |
|---|---|---|
| Tracción del tendón del índice con hilo de pesca | Flexión aproximada de 125 grados | Estimación visual reportada por el propietario; sin medición instrumental registrada |
| Retorno del índice al liberar el hilo | No volvió por sí solo a la posición extendida | Observación reportada por el propietario |
| Prototipo experimental de circuito cerrado | Aumentaron los atascos y no se resolvió el retorno | Comparación cualitativa reportada por el propietario; no hay protocolo controlado adjunto |
| Pasadores impresos | Una versión anterior funcionó mejor que la versión reforzada | Observación reportada; faltan identificadores dimensionales y registro comparable |
| Dedos reforzados posteriores | No validados físicamente | Declaración explícita del propietario |
| Actuación automática con SG90 | No demostrada | No se comunicó una prueba de una mano completa movida por sus cinco servos |

Estos resultados se conservan como experiencia del propietario y no como datos de laboratorio. No se infieren fuerza, par, recorrido, vida útil, tensión de hilo ni precisión angular.

## Problema de retorno y fricción

La evidencia indica que tirar del tendón pudo flexionar el índice, pero liberar el hilo no produjo extensión automática. El origen exacto no está determinado: podrían intervenir rozamiento en articulaciones o guías, deformación, tensión residual, gravedad, holguras o falta de un elemento de retorno validado. No se elige una causa sin mediciones.

El prototipo de circuito cerrado descrito por el propietario aumentó los atascos. No se considera una solución ni una arquitectura final. No hay prueba de una política de retorno mecánica, retorno por tendón antagonista, control PID o realimentación de posición que resuelva el problema.

## Pasadores y componentes pendientes

- Pasadores de PLA: una versión previa fue reportada como mejor que la versión reforzada, pero no se dispone de una matriz de ensayo, medidas, cargas ni conteo de ciclos.
- Dedos reforzados: sin validación física.
- Palma, muñeca, antebrazo, puertas y cierres: no hay una validación de montaje completo presentada en este cierre.
- Poleas, tendones de cinco dedos y fijaciones de servo: no se ha documentado operación repetible con carga.
- Cinco SG90 instalados: sin prueba de cinco canales actuando en la mano.
- Electrónica y alimentación externa: sin prueba integrada reportada.

## Firmware frente al estado mecánico

El firmware inicia con los cinco canales deshabilitados. Esto es intencional: no se conocen límites mecánicos calibrados. El código de PWM, interpolación, estados de seguridad y watchdog es experimental y no se ha compilado/cargado en placas durante este cierre. Su existencia no resuelve el retorno de un dedo ni confirma compatibilidad con el mecanismo.

El control web, Camera Tracking y `TUKI-MOCK` no son control físico. No hay PID de posición, medición articular externa, realimentación de fuerza ni comunicación web a ESP32.

## Riesgos si se reanuda el trabajo

1. El hilo puede atascarse, rozar o perder tensión y no garantiza retorno al liberar.
2. Un servo puede exceder el recorrido seguro si se habilita sin calibración individual y prueba sin tendón tensado.
3. La carga de cinco servos puede superar una fuente no dimensionada o producir caídas de tensión.
4. El juego de pasadores y articulaciones impresas no tiene ensayo de durabilidad conocido.
5. El ensamblaje visual V2N + V4 R1 no demuestra encajes, trayectorias de tendón ni holguras físicas.
6. Las fijaciones y dimensiones de electrónica no se han verificado con placas concretas.

## Propuestas futuras — no son trabajo ejecutado ni validado

- Identificar y registrar revisión, material y medidas de las piezas antes de comparar resultados.
- Caracterizar manualmente un solo dedo, inicialmente sin SG90 activo, midiendo ángulos y fuerza de tracción con instrumentos adecuados.
- Separar ensayos de pasador, bisagra y ruta de hilo; cambiar una variable por vez y registrar número de ciclos.
- Definir y probar un método de retorno antes de conectar tendones a servos.
- Calibrar un único SG90 con fuente externa y tendón suelto; ampliar el sistema solo después de revisar topes, corriente y comportamiento de fallo.

Estas propuestas son una posible ruta de continuación, no requisitos para declarar listo el software ni evidencia de que la mecánica esté terminada.

## Conclusión mecánica

TUKI permanece como prototipo físico parcial. El ensayo comunicado del índice demuestra únicamente una flexión manual aproximada bajo tracción. El retorno automático está sin resolver; la actuación servo de la mano completa, electrónica integrada y confiabilidad mecánica no están validadas. El cierre documental preserva estos límites y no declara terminada la mano.
