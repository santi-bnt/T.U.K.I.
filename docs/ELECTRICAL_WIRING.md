# TUKI — diagrama y conexiones eléctricas

Este esquema documenta las señales definidas por el firmware actual. No es un diseño de PCB ni una certificación eléctrica. La corriente requerida por los servos, la fuente concreta, el cableado final y las pruebas de integridad de señal siguen pendientes de medir.

![Diagrama de conexiones TUKI entre ESP32, FRDM-KL25Z, cinco servos SG90 y fuente externa](images/tuki-wiring.svg)

## Conexiones

| Función | Origen | Destino | Cable / nota |
|---|---|---|---|
| UART ESP32 TX | ESP32 GPIO17 / UART2 TX | KL25Z PTE1 / UART1_RX / J2-20 | Señal lógica 3.3 V; TX cruza a RX |
| UART ESP32 RX | ESP32 GPIO16 / UART2 RX | KL25Z PTE0 / UART1_TX / J2-18 | Señal lógica 3.3 V; RX recibe TX |
| UART GND | GND ESP32 | GND KL25Z | Referencia común obligatoria |
| PWM pulgar / servo 0 | KL25Z PTC1 / TPM0_CH0 / J10-12 | Señal SG90 pulgar | Señal 3.3 V, 50 Hz nominal |
| PWM índice / servo 1 | KL25Z PTC2 / TPM0_CH1 / J10-10 | Señal SG90 índice | Señal 3.3 V, 50 Hz nominal |
| PWM medio / servo 2 | KL25Z PTC3 / TPM0_CH2 / J1-5 | Señal SG90 medio | Señal 3.3 V, 50 Hz nominal |
| PWM anular / servo 3 | KL25Z PTC4 / TPM0_CH3 / J1-7 | Señal SG90 anular | Señal 3.3 V, 50 Hz nominal |
| PWM meñique / servo 4 | KL25Z PTE31 / TPM0_CH4 / J2-13 | Señal SG90 meñique | Señal 3.3 V, 50 Hz nominal |
| Servo +5 V | Fuente regulada externa +5 V | V+ de los cinco SG90 | Rojo usualmente; no alimentar desde una placa |
| Servo GND | Fuente externa GND | GND de los cinco SG90 | Negro/marrón usualmente; unir a GND de ambas placas |
| Alimentación KL25Z | USB KL25Z/OpenSDA | Conector micro-USB de programación | Alimenta la placa durante depuración |
| Alimentación ESP32 | USB de la placa ESP32 | Conector USB de la placa | Usar alimentación de placa documentada por su fabricante |

Los colores de los cables de servos dependen del fabricante: verifica las etiquetas o documentación del SG90 real antes de conectar. En el esquema, rojo representa +5 V de servo, negro GND común, naranja señal de servo, azul TX y verde RX. Los colores son una convención visual del diagrama, no identificación garantizada del cable comprado.

## Corrección del quinto canal

Una versión anterior del firmware asignaba `PTC8 / TPM0_CH4`. Esa relación era incorrecta para el MKL25Z128 de la FRDM-KL25Z: PTC8 expone TPM0_CH6. El canal usado ahora es `PTE31 / TPM0_CH4`, expuesto en J2-13. La configuración actual está en `firmware/kl25z/src/servo_pwm.c` y coincide con este esquema.

La UART mantiene PTE0 y PTE1: PTE0 es UART1_TX y PTE1 es UART1_RX, ambos con ALT3 según el mux usado en `uart_link.c`. El ESP32 usa UART2 a 115200 baudios, 8N1, GPIO17 TX y GPIO16 RX.

La asignación de TPM0 y pines se contrastó con el [esquema oficial FRDM-KL25Z de NXP](https://www.nxp.com/downloads/en/schematics/FRDM-KL25Z_SCH_REV_E.pdf), la [FRDM-KL25Z Quick Reference Card](https://www.nxp.com/docs/en/supporting-information/FRDM-KL25Z-Quick-Reference-Card.pdf) y la [tabla de multiplexado del KL25 Sub-Family Reference Manual](https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/kinetis/8734/1/KL25P80M48SF0RM.pdf). Comprueba la revisión serigrafiada de tu placa antes de usarla.

## Alimentación y límites eléctricos

- Usa una fuente regulada de 5 V para los SG90, dimensionada con margen para la corriente de arranque y bloqueo de los cinco servos reales. Esa corriente no está especificada por una medición de este proyecto; no se fija aquí un amperaje de fuente.
- No conectes V+ de los servos a 3V3, 5V USB, VIN ni a un pin de la ESP32 o KL25Z. Las placas no son la fuente de alimentación de los motores.
- Mantén separada la alimentación positiva de servo y la alimentación USB de cada placa. Une las tierras para proporcionar referencia a PWM/UART. Evita que la salida positiva de una fuente externa retroalimente el USB o el riel de una placa.
- Las señales UART y PWM son de lógica 3.3 V en esta conexión. No conectes señales TTL de 5 V al KL25Z o ESP32.
- Antes de conectar, revisa polaridad con multímetro y confirma continuidad de GND con las fuentes apagadas.

## Lista de materiales eléctricos

- 1 placa ESP32 Dev clásica compatible con `board = esp32dev`.
- 1 FRDM-KL25Z con MCU MKL25Z128.
- Hasta 5 servos SG90, uno por dedo. Para el primer ensayo físico, conecta solo uno.
- 1 fuente regulada externa de 5 V, con capacidad verificada para los servos que se conecten.
- Cables/jumpers para UART, cinco señales PWM y tierra común; conductores de alimentación adecuados para la corriente medida.
- Cables USB compatibles con ESP32 y FRDM-KL25Z/OpenSDA.
- Multímetro; analizador lógico u osciloscopio recomendado para comprobar UART y periodo/ancho PWM.

## Primera prueba segura: sin servos y luego un servo

1. Mantén los cinco `enabled` en `false`, como están por defecto en `firmware/kl25z/src/servo_config.c`. No conectes tendones ni servos.
2. Alimenta ESP32 y KL25Z por sus USB. Con las fuentes apagadas, cruza TX/RX: GPIO17 → PTE1 y GPIO16 ← PTE0; conecta GND común.
3. Abre la consola USB ESP32 a 115200 y confirma `PING` → `PONG`, `STATUS` y respuestas a comandos malformados. Esta fase no prueba las salidas PWM.
4. Para un único SG90, desconecta alimentación, conecta solamente señal del pulgar/servo 0 a J10-12, V+ a la fuente externa de 5 V y tierras comunes. Deja los otros cuatro servos desconectados. Verifica polaridad y que no haya tensión mecánica en el hilo.
5. No habilites el canal ni envíes `ARM` hasta revisar el montaje, la fuente, el rango conservador de `servo_config.c` y la política de parada. Las posiciones nominales de 1500 µs y la ventana de configuración no son límites mecánicos calibrados. El proyecto arranca con todos los canales deshabilitados.
6. Tras autorización y comprobación de seguridad, haz movimientos pequeños y observados en torno a 1500 µs, midiendo señal y corriente. Desarma y corta la fuente externa antes de tocar el cableado. No continúes con los cinco servos hasta cerrar y registrar esta fase.

`STOP` cancela la trayectoria pendiente y mantiene el PWM de la posición actual mientras esté armado. `DISARM` pone las salidas PWM en bajo; no corta la fuente de 5 V. El timeout UART también desarma y pone PWM bajo. Ninguno es un interruptor de alimentación.

## Diagnóstico

| Síntoma | Revisión |
|---|---|
| No hay `PONG` | Confirma UART cruzada GPIO17→PTE1, PTE0→GPIO16, GND común, 115200 8N1, PTE mux ALT3 y UART1 activo. Comprueba el VCOM por USB por separado. |
| `STATUS` no muestra estado armado correcto en ESP32 | Comprueba que la respuesta KL25Z use el campo `a0`/`a1`; el ESP32 lo interpreta mediante `tuki_parse_status_armed`. |
| No hay PWM | El arranque deshabilita todos los servos. Revisa el bit de canal habilitado, `ARM`, la salida correspondiente y el mux; no fuerces un canal sin calibración. |
| Falta señal del meñique | Confirma PTE31/TPM0_CH4/J2-13. PTC8 es TPM0_CH6 y no forma parte de esta asignación. |
| Reinicio de KL25Z | Revisa fuente USB, temporización de watchdog y salida por VCOM. No conectes servos para diagnosticar primero. |
| Movimiento inesperado o caída de tensión | Desconecta la fuente externa de inmediato; verifica polaridad, masa común, corriente disponible y configuración individual antes de reanudar. |

La presencia del diagrama y del código no representa una prueba de continuidad, temporización eléctrica ni funcionamiento físico. Registra por separado mediciones reales de la placa que se use.
