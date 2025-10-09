# Puzzle de Imagen - Documentación Técnica

## Descripción General
Este proyecto implementa un juego dual de puzzles donde:
1. **Puzzle de Cuadrantes**: Una imagen (`foto.jpg`) se divide en 4 cuadrantes que aparecen con rotaciones aleatorias. El jugador debe rotarlos para reconstruir la imagen original en un tiempo límite de 10 segundos.
2. **Puzzle de Pizza**: Una segunda imagen (`foto2.jpg`) se divide en 6 sectores triangulares tipo pizza que aparecen dispersos. El jugador debe arrastrarlos al centro para formar la imagen completa.

## Arquitectura del Proyecto

### Archivos principales:
- `index.html` - Estructura HTML con dos canvas
- `img.js` - Lógica completa del juego
- `styles.css` - Estilos y diseño responsivo
- `foto.jpg` - Imagen para el puzzle de cuadrantes
- `foto2.jpg` - Imagen para el puzzle de pizza

### Tecnologías utilizadas:
- Canvas HTML5 para renderizado
- JavaScript ES6+ para lógica del juego
- CSS3 con Flexbox para layout responsivo
- Event listeners para interacciones del usuario

## Estructura del Código

### Variables Globales

```javascript
// Canvas y contextos
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
const pizzaCanvas = document.getElementById('pizzaCanvas');
const pizzaCtx = pizzaCanvas.getContext('2d');
```
- **canvas/pizzaCanvas**: Elementos HTML canvas para ambos juegos
- **ctx/pizzaCtx**: Contextos 2D para operaciones de dibujo

```javascript
// Elementos del DOM para interfaz
const timeLeftElement = document.getElementById('timeLeft');
const timerElement = document.getElementById('timer');
const restartBtn = document.getElementById('restartBtn');
const gameStatusElement = document.getElementById('gameStatus');
```
- Referencias a elementos del DOM para controlar la interfaz de usuario

```javascript
// Objetos de imagen
const img = new Image(); // Para foto.jpg
const img2 = new Image(); // Para foto2.jpg
```

```javascript
// Variables de estado del juego
let cuadrantes = []; // Array con información de cuadrantes
let sectoresPizza = []; // Array con información de sectores de pizza
let tiempoRestante = 10; // Contador de segundos
let juegoTerminado = false; // Flag de estado del juego
let juegoIniciado = false; // Flag de inicialización

// Variables específicas para drag & drop (pizza)
let isDragging = false; // Si se está arrastrando un sector
let dragSector = null; // Referencia al sector siendo arrastrado
let dragOffset = { x: 0, y: 0 }; // Offset del mouse al iniciar arrastre
let mousePos = { x: 0, y: 0 }; // Posición actual del mouse
```

```javascript
// Configuraciones del juego
const rotacionesCorrectas = [0, 0, 0, 0]; // Rotaciones objetivo para cuadrantes
const posicionesCorrectasPizza = []; // Posiciones objetivo para sectores de pizza

// Configuraciones de cuadrantes
const cuadranteSize = 250; // 250px cada cuadrante
const halfSize = cuadranteSize / 2; // Para cálculos de centrado

// Configuraciones de pizza
const pizzaRadius = 150; // Radio del círculo de pizza
const pizzaCenterX = 250; // Centro X del canvas de pizza
const pizzaCenterY = 250; // Centro Y del canvas de pizza
const sectorAngle = 60; // 360°/6 = 60° por sector
```

---

## Funciones Detalladas

### Funciones Auxiliares

#### `getRandomRotation()`
```javascript
function getRandomRotation() {
    const rotaciones = [0, 90, 180, 270];
    return rotaciones[Math.floor(Math.random() * rotaciones.length)];
}
```
**Propósito**: Genera una rotación aleatoria para los cuadrantes
**Parámetros**: Ninguno
**Retorna**: Un número (0, 90, 180, o 270) representando grados de rotación
**Funcionamiento**: 
- Crea un array con las 4 rotaciones posibles
- Usa `Math.random()` para generar un índice aleatorio
- `Math.floor()` redondea hacia abajo para obtener un entero válido

#### `getMouseCoordinates(event, canvasElement)`
```javascript
function getMouseCoordinates(event, canvasElement) {
    const rect = canvasElement.getBoundingClientRect();
    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}
```
**Propósito**: Función auxiliar para obtener coordenadas del mouse relativas al canvas
**Parámetros**:
- **event** (Event): Objeto evento del mouse
- **canvasElement** (HTMLCanvasElement): Elemento canvas de referencia
**Retorna**: Objeto con coordenadas `{x, y}` relativas al canvas
**Funcionamiento**: 
- Obtiene las dimensiones del canvas en la página
- Calcula coordenadas relativas restando la posición del canvas
- Previene duplicación de código en event listeners

---

### Sistema de Temporizador

#### `iniciarTemporizador()`
```javascript
function iniciarTemporizador() {
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        tiempoRestante--;
        timeLeftElement.textContent = tiempoRestante;
        
        if (tiempoRestante <= 3) {
            timerElement.className = 'danger';
        } else if (tiempoRestante <= 5) {
            timerElement.className = 'warning';
        }
        
        if (tiempoRestante <= 0) {
            finalizarJuego(false);
        }
    }, 1000);
}
```
**Propósito**: Inicia y controla el temporizador del juego
**Parámetros**: Ninguno
**Variables utilizadas**:
- **timerInterval**: Variable global para controlar el intervalo
- **tiempoRestante**: Variable global que cuenta los segundos
- **timeLeftElement/timerElement**: Elementos DOM para mostrar el tiempo

**Funcionamiento**:
1. Limpia cualquier temporizador previo con `clearInterval()`
2. Crea un nuevo intervalo que se ejecuta cada 1000ms (1 segundo)
3. Decrementa `tiempoRestante` y actualiza la interfaz
4. Cambia estilos CSS según el tiempo restante (warning/danger)
5. Llama a `finalizarJuego(false)` cuando el tiempo se agota

---

### Sistema de Verificación

#### `verificarVictoria()`
```javascript
function verificarVictoria() {
    if (juegoTerminado) return false;
    
    for (let i = 0; i < cuadrantes.length; i++) {
        const rotacionNormalizada = ((cuadrantes[i].rotacion % 360) + 360) % 360;
        if (rotacionNormalizada !== rotacionesCorrectas[i]) {
            return false;
        }
    }
    return true;
}
```
**Propósito**: Verifica si todos los cuadrantes están en la posición correcta
**Parámetros**: Ninguno
**Variables utilizadas**:
- **juegoTerminado**: Flag global de estado
- **cuadrantes**: Array global con información de cada cuadrante
- **rotacionesCorrectas**: Array con las rotaciones objetivo [0,0,0,0]

**Retorna**: `true` si el puzzle está resuelto, `false` en caso contrario
**Funcionamiento**:
1. Si el juego ya terminó, retorna `false`
2. Itera por todos los cuadrantes
3. Normaliza la rotación usando módulo para manejar valores negativos
4. Compara con la rotación correcta (0°)
5. Si algún cuadrante no está correcto, retorna `false`

#### `verificarVictoriaPizza()`
```javascript
function verificarVictoriaPizza() {
    return sectoresPizza.every(sector => sector.enPosicionCorrecta);
}
```
**Propósito**: Verifica si todos los sectores de pizza están en posición correcta
**Parámetros**: Ninguno
**Retorna**: `true` si todos los sectores están en posición correcta
**Funcionamiento**: Usa `Array.every()` para verificar que todos los sectores tengan `enPosicionCorrecta: true`

---

### Sistema de Finalización y Reinicio

#### `finalizarJuego(victoria)`
```javascript
function finalizarJuego(victoria) {
    juegoTerminado = true;
    clearInterval(timerInterval);
    
    if (victoria) {
        gameStatusElement.textContent = '¡FELICITACIONES! ¡Puzzle resuelto!';
        gameStatusElement.className = 'victory';
    } else {
        gameStatusElement.textContent = '¡Tiempo agotado! Inténtalo de nuevo';
        gameStatusElement.className = 'defeat';
    }
    
    // Deshabilitar clicks en ambos canvas
    canvas.style.pointerEvents = 'none';
    pizzaCanvas.style.pointerEvents = 'none';
}
```
**Propósito**: Finaliza el juego mostrando el resultado
**Parámetros**:
- **victoria** (boolean): `true` si el jugador ganó, `false` si perdió

**Variables utilizadas**:
- **juegoTerminado**: Flag global que se establece en `true`
- **timerInterval**: Referencia al temporizador para detenerlo
- **gameStatusElement**: Elemento DOM para mostrar mensajes
- **canvas/pizzaCanvas**: Elementos canvas para deshabilitar interacciones

**Funcionamiento**:
1. Marca el juego como terminado
2. Detiene el temporizador
3. Muestra mensaje de victoria o derrota según el parámetro
4. Aplica clases CSS para estilos visuales
5. Deshabilita clicks en ambos canvas

#### `reiniciarJuego()`
```javascript
function reiniciarJuego() {
    // Resetear variables
    tiempoRestante = 10;
    juegoTerminado = false;
    juegoIniciado = false;
    
    // Limpiar temporizador
    if (timerInterval) clearInterval(timerInterval);
    
    // Resetear UI
    timeLeftElement.textContent = tiempoRestante;
    timerElement.className = '';
    gameStatusElement.textContent = '';
    gameStatusElement.className = '';
    canvas.style.pointerEvents = 'auto';
    pizzaCanvas.style.pointerEvents = 'auto';
    
    // Reinicializar ambos juegos
    if (img.complete) {
        inicializarCuadrantes();
        dibujarTodosLosCuadrantes();
        iniciarTemporizador();
        juegoIniciado = true;
    }
    
    if (img2Cargada && img2.complete) {
        inicializarSectoresPizza();
        dibujarTodosLosSectoresPizza();
    }
}
```
**Propósito**: Reinicia ambos juegos a su estado inicial
**Parámetros**: Ninguno
**Variables utilizadas**: Todas las variables globales del juego

**Funcionamiento**:
1. Resetea todas las variables de estado
2. Limpia el temporizador anterior
3. Restaura la interfaz a su estado inicial
4. Reactiva las interacciones de ambos canvas
5. Si las imágenes están cargadas, reinicializa ambos juegos

---

## Puzzle de Cuadrantes (Canvas Principal)

### `dibujarCuadrante(cuadrante)`
```javascript
function dibujarCuadrante(cuadrante) {
    ctx.save();
    
    const centerX = cuadrante.canvasX + halfSize;
    const centerY = cuadrante.canvasY + halfSize;
    ctx.translate(centerX, centerY);
    
    ctx.rotate((cuadrante.rotacion * Math.PI) / 180);
    
    const imgWidth = img.width / 2;
    const imgHeight = img.height / 2;
    
    ctx.drawImage(
        img,
        cuadrante.imgX, cuadrante.imgY, imgWidth, imgHeight,
        -halfSize, -halfSize, cuadranteSize, cuadranteSize
    );
    
    ctx.restore();
}
```
**Propósito**: Dibuja un cuadrante individual con su rotación
**Parámetros**:
- **cuadrante** (object): Objeto con propiedades:
  - `imgX, imgY`: Posición en la imagen original
  - `canvasX, canvasY`: Posición en el canvas
  - `rotacion`: Grados de rotación actual

**Variables utilizadas**:
- **ctx**: Contexto 2D del canvas
- **halfSize**: Mitad del tamaño del cuadrante (125px)
- **img**: Imagen cargada
- **cuadranteSize**: Tamaño completo del cuadrante (250px)

**Funcionamiento**:
1. `ctx.save()`: Guarda el estado actual del contexto
2. Calcula el centro del cuadrante para rotación
3. `ctx.translate()`: Mueve el origen al centro
4. `ctx.rotate()`: Aplica la rotación (convierte grados a radianes)
5. `ctx.drawImage()`: Dibuja la porción correspondiente de la imagen
6. `ctx.restore()`: Restaura el estado del contexto

### `rotarCuadrante(indice, direccion)`
```javascript
function rotarCuadrante(indice, direccion) {
    if (indice >= 0 && indice < cuadrantes.length && !juegoTerminado) {
        if (direccion === 'izquierda') {
            cuadrantes[indice].rotacion -= 90;
        } else if (direccion === 'derecha') {
            cuadrantes[indice].rotacion += 90;
        }
        
        cuadrantes[indice].rotacion = ((cuadrantes[indice].rotacion % 360) + 360) % 360;
        
        dibujarTodosLosCuadrantes();
        
        if (verificarVictoria()) {
            finalizarJuego(true);
        }
    }
}
```
**Propósito**: Rota un cuadrante específico y verifica victoria
**Parámetros**:
- **indice** (number): Índice del cuadrante a rotar (0-3)
- **direccion** (string): 'izquierda' o 'derecha'

**Variables utilizadas**:
- **cuadrantes**: Array global para modificar la rotación
- **juegoTerminado**: Flag para prevenir rotaciones después del fin

**Funcionamiento**:
1. Valida que el índice sea válido y el juego no haya terminado
2. Modifica la rotación según la dirección (±90°)
3. Normaliza la rotación para mantenerla en rango 0-360°
4. Redibuja el canvas
5. Verifica si se resolvió el puzzle

---

## Puzzle de Pizza (Canvas Secundario)

### Sistema de Posicionamiento

#### `getRandomPositionPizza()`
```javascript
function getRandomPositionPizza() {
    const margin = pizzaRadius + 20;
    const maxX = pizzaCanvas.width - margin;
    const maxY = pizzaCanvas.height - margin;
    
    return {
        x: margin + Math.random() * (maxX - margin),
        y: margin + Math.random() * (maxY - margin)
    };
}
```
**Propósito**: Genera posición aleatoria que no se salga del canvas
**Parámetros**: Ninguno
**Retorna**: Objeto `{x, y}` con coordenadas válidas
**Funcionamiento**:
- Usa `pizzaRadius + 20` como margen de seguridad
- Calcula área válida considerando el tamaño del sector
- Garantiza que los sectores aparezcan completamente dentro del canvas

#### `calcularPosicionesCorrectas()`
```javascript
function calcularPosicionesCorrectas() {
    posicionesCorrectasPizza.length = 0;
    for (let i = 0; i < 6; i++) {
        posicionesCorrectasPizza.push({ 
            x: pizzaCenterX, 
            y: pizzaCenterY 
        });
    }
}
```
**Propósito**: Calcula las posiciones objetivo (todas en el centro)
**Parámetros**: Ninguno
**Variables utilizadas**:
- **posicionesCorrectasPizza**: Array global que se llena
- **pizzaCenterX/Y**: Coordenadas del centro del canvas

**Funcionamiento**: Establece que todos los sectores deben ir al centro del canvas

### Sistema de Renderizado

#### `dibujarSectorPizza(sector)`
```javascript
function dibujarSectorPizza(sector) {
    pizzaCtx.save();
    
    pizzaCtx.translate(sector.x, sector.y);
    
    pizzaCtx.beginPath();
    pizzaCtx.moveTo(0, 0);
    pizzaCtx.arc(0, 0, pizzaRadius, 
                 (sector.startAngle * Math.PI) / 180, 
                 (sector.endAngle * Math.PI) / 180);
    pizzaCtx.closePath();
    pizzaCtx.clip();
    
    const imgSize = pizzaRadius * 2;
    pizzaCtx.drawImage(img2, -imgSize/2, -imgSize/2, imgSize, imgSize);
    
    pizzaCtx.restore();
    
    // Dibujar borde
    pizzaCtx.strokeStyle = isDragging && dragSector === sector ? '#ff0000' : '#000000';
    pizzaCtx.lineWidth = isDragging && dragSector === sector ? 3 : 2;
    pizzaCtx.beginPath();
    pizzaCtx.moveTo(sector.x, sector.y);
    pizzaCtx.arc(sector.x, sector.y, pizzaRadius, 
                 (sector.startAngle * Math.PI) / 180, 
                 (sector.endAngle * Math.PI) / 180);
    pizzaCtx.closePath();
    pizzaCtx.stroke();
}
```
**Propósito**: Dibuja un sector triangular de pizza
**Parámetros**:
- **sector** (object): Objeto con propiedades del sector

**Funcionamiento**:
1. Guarda el estado del contexto
2. Se mueve al centro del sector
3. Crea un clip triangular usando arcos
4. Dibuja la imagen completa (el clip muestra solo la porción)
5. Restaura el contexto
6. Dibuja el borde con color dinámico (rojo si se está arrastrando)

### Sistema de Detección

#### `getSectorPizzaFromClick(x, y)`
```javascript
function getSectorPizzaFromClick(x, y) {
    for (let i = sectoresPizza.length - 1; i >= 0; i--) {
        const sector = sectoresPizza[i];
        
        const dx = x - sector.x;
        const dy = y - sector.y;
        
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > pizzaRadius) continue;
        
        let angle = Math.atan2(dy, dx) * 180 / Math.PI;
        if (angle < 0) angle += 360;
        
        let startAngle = sector.startAngle;
        let endAngle = sector.endAngle;
        
        if (startAngle < 0) {
            startAngle += 360;
            endAngle += 360;
            if (angle < 180) angle += 360;
        }
        
        if (angle >= startAngle && angle <= endAngle) {
            return i;
        }
    }
    return -1;
}
```
**Propósito**: Detecta si se hizo click en un sector triangular
**Parámetros**:
- **x, y** (number): Coordenadas del click

**Retorna**: Índice del sector clickeado o -1 si no hay ninguno
**Funcionamiento**:
1. Itera desde el último sector (los que están encima)
2. Calcula distancia desde el centro del sector
3. Verifica si está dentro del radio
4. Convierte a coordenadas polares
5. Verifica si el ángulo está dentro del rango del sector
6. Maneja casos especiales con ángulos negativos

### Sistema de Drag & Drop

#### Event Listeners del Pizza Canvas
```javascript
// Mouse Down - Inicia arrastre
pizzaCanvas.addEventListener('mousedown', function(event) {
    if (juegoTerminado) return;
    
    const coords = getMouseCoordinates(event, pizzaCanvas);
    const sectorIndex = getSectorPizzaFromClick(coords.x, coords.y);
    
    if (sectorIndex !== -1) {
        isDragging = true;
        dragSector = sectoresPizza[sectorIndex];
        dragOffset.x = coords.x - dragSector.x;
        dragOffset.y = coords.y - dragSector.y;
        
        // Mover al final del array (Z-index)
        sectoresPizza.splice(sectorIndex, 1);
        sectoresPizza.push(dragSector);
        
        pizzaCanvas.style.cursor = 'grabbing';
        dibujarTodosLosSectoresPizza();
    }
});

// Mouse Move - Actualiza posición durante arrastre
pizzaCanvas.addEventListener('mousemove', function(event) {
    const coords = getMouseCoordinates(event, pizzaCanvas);
    
    if (isDragging && dragSector) {
        dragSector.x = coords.x - dragOffset.x;
        dragSector.y = coords.y - dragOffset.y;
        dragSector.enPosicionCorrecta = false;
        
        dibujarTodosLosSectoresPizza();
    } else {
        // Cambiar cursor según hover
        const sectorIndex = getSectorPizzaFromClick(coords.x, coords.y);
        pizzaCanvas.style.cursor = sectorIndex !== -1 ? 'grab' : 'default';
    }
});

// Mouse Up - Finaliza arrastre y verifica posición
pizzaCanvas.addEventListener('mouseup', function(event) {
    if (isDragging && dragSector) {
        if (verificarPosicionSector(dragSector)) {
            snapSectorToPosition(dragSector);
            
            if (verificarVictoriaPizza()) {
                gameStatusElement.textContent = '¡Pizza completa! ¡Bien hecho!';
                gameStatusElement.className = 'victory';
            }
        }
        
        isDragging = false;
        dragSector = null;
        pizzaCanvas.style.cursor = 'default';
        dibujarTodosLosSectoresPizza();
    }
});
```

**Funcionamiento del Drag & Drop**:
1. **Mouse Down**: Detecta click, inicia arrastre, calcula offset
2. **Mouse Move**: Actualiza posición del sector o cambia cursor
3. **Mouse Up**: Finaliza arrastre, verifica posición, hace snap si es necesario
4. **Z-index dinámico**: Los sectores arrastrados se mueven al final del array
5. **Snap automático**: Si está cerca del centro, se ajusta automáticamente

---

## Event Listeners

### Canvas Principal (Cuadrantes)
```javascript
// Click Izquierdo - Rota hacia la derecha
canvas.addEventListener('click', function(event) {
    if (juegoTerminado) return;
    
    const coords = getMouseCoordinates(event, canvas);
    const cuadranteIndex = getCuadranteFromClick(coords.x, coords.y);
    
    if (cuadranteIndex !== -1) {
        rotarCuadrante(cuadranteIndex, 'derecha');
    }
});

// Click Derecho - Rota hacia la izquierda
canvas.addEventListener('contextmenu', function(event) {
    if (juegoTerminado) return;
    
    event.preventDefault();
    
    const coords = getMouseCoordinates(event, canvas);
    const cuadranteIndex = getCuadranteFromClick(coords.x, coords.y);
    
    if (cuadranteIndex !== -1) {
        rotarCuadrante(cuadranteIndex, 'izquierda');
    }
});
```

### Botón de Reinicio
```javascript
restartBtn.addEventListener('click', reiniciarJuego);
```

---

## Flujo del Juego

### Inicialización
1. **Carga de imágenes**: `img.onload` y `img2.onload`
2. **Cuadrantes**: `inicializarCuadrantes()` → `dibujarTodosLosCuadrantes()` → `iniciarTemporizador()`
3. **Pizza**: `inicializarSectoresPizza()` → `dibujarTodosLosSectoresPizza()`

### Interacción del Usuario
1. **Cuadrantes**: Click → `getCuadranteFromClick()` → `rotarCuadrante()` → `verificarVictoria()`
2. **Pizza**: Drag & Drop → `getSectorPizzaFromClick()` → Arrastre → `verificarPosicionSector()` → `verificarVictoriaPizza()`

### Finalización
1. **Victoria**: `finalizarJuego(true)` → Mensaje de éxito → Deshabilita interacciones
2. **Tiempo agotado**: `finalizarJuego(false)` → Mensaje de derrota → Deshabilita interacciones
3. **Reinicio**: `reiniciarJuego()` → Restaura estado inicial → Nuevas rotaciones/posiciones aleatorias

---

## Mejoras y Optimizaciones Implementadas

### 1. Función auxiliar para coordenadas
- **Problema**: Código duplicado para obtener coordenadas del mouse
- **Solución**: `getMouseCoordinates(event, canvasElement)`
- **Beneficio**: Código más limpio y mantenible

### 2. Posicionamiento mejorado
- **Problema**: Sectores de pizza podían salirse del canvas
- **Solución**: Margen dinámico basado en `pizzaRadius + 20`
- **Beneficio**: Sectores siempre visibles completamente

### 3. Finalización consistente
- **Problema**: Solo se deshabilitaba un canvas al finalizar
- **Solución**: Deshabilitar ambos canvas en `finalizarJuego()`
- **Beneficio**: Comportamiento consistente

### 4. Eliminación de código duplicado
- **Problema**: Función `getRandomRotationPizza()` no utilizada
- **Solución**: Eliminación de código muerto
- **Beneficio**: Código más eficiente

---

## Dependencias

### Archivos requeridos:
- ✅ `foto.jpg` - Imagen para el puzzle de cuadrantes
- ❗ `foto2.jpg` - **Imagen requerida** para el puzzle de pizza

### Tecnologías:
- Canvas HTML5 para renderizado
- CSS3 para estilos e interfaz responsiva
- JavaScript ES6+ para lógica del juego
- Event listeners para interactividad

### Compatibilidad:
- Navegadores modernos con soporte para Canvas HTML5
- Responsive design para diferentes tamaños de pantalla
- Event listeners para mouse (desktop) y touch (mobile)

---

## Funciones Detalladas

### `getRandomRotation()`
```javascript
function getRandomRotation() {
    const rotaciones = [0, 90, 180, 270];
    return rotaciones[Math.floor(Math.random() * rotaciones.length)];
}
```
**Propósito**: Genera una rotación aleatoria para los cuadrantes
**Parámetros**: Ninguno
**Retorna**: Un número (0, 90, 180, o 270) representando grados de rotación
**Funcionamiento**: 
- Crea un array con las 4 rotaciones posibles
- Usa `Math.random()` para generar un índice aleatorio
- `Math.floor()` redondea hacia abajo para obtener un entero válido

---

### `iniciarTemporizador()`
```javascript
function iniciarTemporizador() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timerInterval = setInterval(() => {
        tiempoRestante--;
        timeLeftElement.textContent = tiempoRestante;
        
        if (tiempoRestante <= 3) {
            timerElement.className = 'danger';
        } else if (tiempoRestante <= 5) {
            timerElement.className = 'warning';
        }
        
        if (tiempoRestante <= 0) {
            finalizarJuego(false);
        }
    }, 1000);
}
```
**Propósito**: Inicia y controla el temporizador del juego
**Parámetros**: Ninguno
**Variables utilizadas**:
- **timerInterval**: Variable global para controlar el intervalo
- **tiempoRestante**: Variable global que cuenta los segundos
- **timeLeftElement**: Elemento DOM para mostrar el tiempo
- **timerElement**: Elemento DOM para aplicar estilos de alerta

**Funcionamiento**:
1. Limpia cualquier temporizador previo con `clearInterval()`
2. Crea un nuevo intervalo que se ejecuta cada 1000ms (1 segundo)
3. Decrementa `tiempoRestante` y actualiza la interfaz
4. Cambia estilos según el tiempo restante (warning/danger)
5. Llama a `finalizarJuego(false)` cuando el tiempo se agota

---

### `verificarVictoria()`
```javascript
function verificarVictoria() {
    if (juegoTerminado) return false;
    
    for (let i = 0; i < cuadrantes.length; i++) {
        const rotacionNormalizada = ((cuadrantes[i].rotacion % 360) + 360) % 360;
        if (rotacionNormalizada !== rotacionesCorrectas[i]) {
            return false;
        }
    }
    return true;
}
```
**Propósito**: Verifica si todos los cuadrantes están en la posición correcta
**Parámetros**: Ninguno
**Variables utilizadas**:
- **juegoTerminado**: Flag global de estado
- **cuadrantes**: Array global con información de cada cuadrante
- **rotacionesCorrectas**: Array con las rotaciones objetivo [0,0,0,0]

**Retorna**: `true` si el puzzle está resuelto, `false` en caso contrario
**Funcionamiento**:
1. Si el juego ya terminó, retorna `false`
2. Itera por todos los cuadrantes
3. Normaliza la rotación usando módulo para manejar valores negativos
4. Compara con la rotación correcta (0°)
5. Si algún cuadrante no está correcto, retorna `false`

---

### `finalizarJuego(victoria)`
```javascript
function finalizarJuego(victoria) {
    juegoTerminado = true;
    clearInterval(timerInterval);
    
    if (victoria) {
        gameStatusElement.textContent = '¡FELICITACIONES! ¡Puzzle resuelto!';
        gameStatusElement.className = 'victory';
    } else {
        gameStatusElement.textContent = '¡Tiempo agotado! Inténtalo de nuevo';
        gameStatusElement.className = 'defeat';
    }
    
    canvas.style.pointerEvents = 'none';
}
```
**Propósito**: Finaliza el juego mostrando el resultado
**Parámetros**:
- **victoria** (boolean): `true` si el jugador ganó, `false` si perdió

**Variables utilizadas**:
- **juegoTerminado**: Flag global que se establece en `true`
- **timerInterval**: Referencia al temporizador para detenerlo
- **gameStatusElement**: Elemento DOM para mostrar mensajes
- **canvas**: Elemento canvas para deshabilitar interacciones

**Funcionamiento**:
1. Marca el juego como terminado
2. Detiene el temporizador
3. Muestra mensaje de victoria o derrota según el parámetro
4. Aplica clases CSS para estilos visuales
5. Deshabilita clicks en el canvas

---

### `reiniciarJuego()`
```javascript
function reiniciarJuego() {
    tiempoRestante = 10;
    juegoTerminado = false;
    juegoIniciado = false;
    
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timeLeftElement.textContent = tiempoRestante;
    timerElement.className = '';
    gameStatusElement.textContent = '';
    gameStatusElement.className = '';
    canvas.style.pointerEvents = 'auto';
    
    if (img.complete) {
        inicializarCuadrantes();
        dibujarTodosLosCuadrantes();
        iniciarTemporizador();
        juegoIniciado = true;
    }
}
```
**Propósito**: Reinicia el juego a su estado inicial
**Parámetros**: Ninguno
**Variables utilizadas**: Todas las variables globales del juego

**Funcionamiento**:
1. Resetea todas las variables de estado
2. Limpia el temporizador anterior
3. Restaura la interfaz a su estado inicial
4. Reactiva las interacciones del canvas
5. Si la imagen está cargada, reinicializa el juego

---

### `dibujarCuadrante(cuadrante)`
```javascript
function dibujarCuadrante(cuadrante) {
    ctx.save();
    
    const centerX = cuadrante.canvasX + halfSize;
    const centerY = cuadrante.canvasY + halfSize;
    ctx.translate(centerX, centerY);
    
    ctx.rotate((cuadrante.rotacion * Math.PI) / 180);
    
    const imgWidth = img.width / 2;
    const imgHeight = img.height / 2;
    
    ctx.drawImage(
        img,
        cuadrante.imgX, cuadrante.imgY, imgWidth, imgHeight,
        -halfSize, -halfSize, cuadranteSize, cuadranteSize
    );
    
    ctx.restore();
}
```
**Propósito**: Dibuja un cuadrante individual con su rotación
**Parámetros**:
- **cuadrante** (object): Objeto con propiedades:
  - `imgX, imgY`: Posición en la imagen original
  - `canvasX, canvasY`: Posición en el canvas
  - `rotacion`: Grados de rotación actual

**Variables utilizadas**:
- **ctx**: Contexto 2D del canvas
- **halfSize**: Mitad del tamaño del cuadrante (125px)
- **img**: Imagen cargada
- **cuadranteSize**: Tamaño completo del cuadrante (250px)

**Funcionamiento**:
1. `ctx.save()`: Guarda el estado actual del contexto
2. Calcula el centro del cuadrante para rotación
3. `ctx.translate()`: Mueve el origen al centro
4. `ctx.rotate()`: Aplica la rotación (convierte grados a radianes)
5. `ctx.drawImage()`: Dibuja la porción correspondiente de la imagen
6. `ctx.restore()`: Restaura el estado del contexto

---

### `dibujarTodosLosCuadrantes()`
```javascript
function dibujarTodosLosCuadrantes() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    cuadrantes.forEach(cuadrante => {
        dibujarCuadrante(cuadrante);
    });
    
    // Dibujar líneas separadoras
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.moveTo(cuadranteSize, 0);
    ctx.lineTo(cuadranteSize, canvas.height);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, cuadranteSize);
    ctx.lineTo(canvas.width, cuadranteSize);
    ctx.stroke();
}
```
**Propósito**: Redibuja todo el canvas con todos los cuadrantes y líneas
**Parámetros**: Ninguno
**Variables utilizadas**:
- **ctx**: Contexto del canvas
- **cuadrantes**: Array con todos los cuadrantes
- **canvas**: Para obtener dimensiones
- **cuadranteSize**: Para posicionar las líneas

**Funcionamiento**:
1. Limpia completamente el canvas
2. Dibuja cada cuadrante usando `dibujarCuadrante()`
3. Dibuja líneas separadoras negras entre cuadrantes

---

### `getCuadranteFromClick(x, y)`
```javascript
function getCuadranteFromClick(x, y) {
    const col = Math.floor(x / cuadranteSize);
    const row = Math.floor(y / cuadranteSize);
    
    if (col >= 0 && col < 2 && row >= 0 && row < 2) {
        return row * 2 + col;
    }
    return -1;
}
```
**Propósito**: Determina en qué cuadrante se hizo click
**Parámetros**:
- **x** (number): Coordenada X del click en el canvas
- **y** (number): Coordenada Y del click en el canvas

**Retorna**: Índice del cuadrante (0-3) o -1 si está fuera del área
**Funcionamiento**:
1. Calcula columna y fila dividiendo coordenadas por el tamaño
2. Valida que esté dentro del grid 2x2
3. Convierte fila/columna a índice lineal: `row * 2 + col`

---

### `rotarCuadrante(indice, direccion)`
```javascript
function rotarCuadrante(indice, direccion) {
    if (indice >= 0 && indice < cuadrantes.length && !juegoTerminado) {
        if (direccion === 'izquierda') {
            cuadrantes[indice].rotacion -= 90;
        } else if (direccion === 'derecha') {
            cuadrantes[indice].rotacion += 90;
        }
        
        cuadrantes[indice].rotacion = ((cuadrantes[indice].rotacion % 360) + 360) % 360;
        
        dibujarTodosLosCuadrantes();
        
        if (verificarVictoria()) {
            finalizarJuego(true);
        }
    }
}
```
**Propósito**: Rota un cuadrante específico y verifica victoria
**Parámetros**:
- **indice** (number): Índice del cuadrante a rotar (0-3)
- **direccion** (string): 'izquierda' o 'derecha'

**Variables utilizadas**:
- **cuadrantes**: Array global para modificar la rotación
- **juegoTerminado**: Flag para prevenir rotaciones después del fin

**Funcionamiento**:
1. Valida que el índice sea válido y el juego no haya terminado
2. Modifica la rotación según la dirección (±90°)
3. Normaliza la rotación para mantenerla en rango 0-360°
4. Redibuja el canvas
5. Verifica si se resolvió el puzzle

---

### `inicializarCuadrantes()`
```javascript
function inicializarCuadrantes() {
    cuadrantes = [
        {
            imgX: 0, imgY: 0,
            canvasX: 0, canvasY: 0,
            rotacion: getRandomRotation()
        },
        // ... más cuadrantes
    ];
}
```
**Propósito**: Inicializa el array de cuadrantes con posiciones y rotaciones
**Parámetros**: Ninguno
**Variables utilizadas**:
- **cuadrantes**: Array global que se inicializa
- **img**: Para calcular dimensiones (`img.width/2`, `img.height/2`)
- **cuadranteSize**: Para posiciones en canvas

**Funcionamiento**:
1. Crea 4 objetos cuadrante con:
   - Posiciones en imagen original (imgX, imgY)
   - Posiciones en canvas (canvasX, canvasY)  
   - Rotación aleatoria inicial

---

## Event Listeners

### Click Izquierdo en Canvas
```javascript
canvas.addEventListener('click', function(event) {
    if (juegoTerminado) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const cuadranteIndex = getCuadranteFromClick(x, y);
    
    if (cuadranteIndex !== -1) {
        rotarCuadrante(cuadranteIndex, 'derecha');
    }
});
```
**Origen de parámetros**:
- **event**: Objeto Event del navegador
- **rect**: Dimensiones del canvas en la página
- **x, y**: Coordenadas relativas al canvas

### Click Derecho en Canvas
Similar al click izquierdo pero:
- Usa evento 'contextmenu'
- Llama `event.preventDefault()` para evitar menú contextual
- Rota hacia la 'izquierda'

### Botón Reiniciar
```javascript
restartBtn.addEventListener('click', reiniciarJuego);
```
**Funcionamiento**: Ejecuta la función `reiniciarJuego()` cuando se hace click

---

## Flujo del Juego

1. **Carga**: `img.onload` → `inicializarCuadrantes()` → `dibujarTodosLosCuadrantes()` → `iniciarTemporizador()`
2. **Interacción**: Click → `getCuadranteFromClick()` → `rotarCuadrante()` → `verificarVictoria()`
3. **Finalización**: `finalizarJuego()` detiene temporizador y deshabilita interacciones
4. **Reinicio**: `reiniciarJuego()` restaura estado inicial

## Dependencias
- Canvas HTML5 para renderizado
- CSS para estilos de interfaz
- Imagen 'foto.jpg' que debe estar en la misma carpeta
