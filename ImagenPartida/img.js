// Obtener el canvas y su contexto
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Obtener el segundo canvas para el puzzle pizza
const pizzaCanvas = document.getElementById('pizzaCanvas');
const pizzaCtx = pizzaCanvas.getContext('2d');

// Elementos del DOM
const timeLeftElement = document.getElementById('timeLeft');
const timerElement = document.getElementById('timer');
const restartBtn = document.getElementById('restartBtn');
const gameStatusElement = document.getElementById('gameStatus');

// Crear objetos Image
const img = new Image();
const img2 = new Image();

// Variables del juego para el primer canvas (cuadrantes)
let cuadrantes = [];
let tiempoRestante = 10;
let timerInterval = null;
let juegoTerminado = false;
let juegoIniciado = false;

// Variables del juego para el segundo canvas (pizza)
let sectoresPizza = [];
let img2Cargada = false;
let isDragging = false;
let dragSector = null;
let dragOffset = { x: 0, y: 0 };
let mousePos = { x: 0, y: 0 };

// Rotaciones correctas (posición original de cada cuadrante)
const rotacionesCorrectas = [0, 0, 0, 0];
// Posiciones correctas para pizza (6 sectores en sus lugares originales)
const posicionesCorrectasPizza = [];

// Tamaños de los cuadrantes
const cuadranteSize = 250; // 500/2 = 250px cada cuadrante
const halfSize = cuadranteSize / 2;

// Configuración para pizza
const pizzaRadius = 150; // Radio del círculo (reducido para mejor manejo)
const pizzaCenterX = 250; // Centro X del canvas
const pizzaCenterY = 250; // Centro Y del canvas
const sectorAngle = 60; // 360/6 = 60 grados por sector
const sectorSize = 100; // Tamaño de cada sector cuando está suelto

// Función para generar rotación aleatoria (0, 90, 180, 270 grados)
function getRandomRotation() {
    const rotaciones = [0, 90, 180, 270];
    return rotaciones[Math.floor(Math.random() * rotaciones.length)];
}

// Función auxiliar para obtener coordenadas del mouse relativas al canvas
function getMouseCoordinates(event, canvasElement) {
    const rect = canvasElement.getBoundingClientRect();
    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

// Función para generar posición aleatoria para sectores de pizza
function getRandomPositionPizza() {
    // Usar el radio de la pizza como margen para asegurar que no se salgan
    const margin = pizzaRadius + 20; // +20 para un poco más de espacio
    const maxX = pizzaCanvas.width - margin;
    const maxY = pizzaCanvas.height - margin;
    
    return {
        x: margin + Math.random() * (maxX - margin),
        y: margin + Math.random() * (maxY - margin)
    };
}

// Función para calcular las posiciones correctas de los sectores
function calcularPosicionesCorrectas() {
    posicionesCorrectasPizza.length = 0;
    for (let i = 0; i < 6; i++) {
        // Todas las posiciones correctas están en el centro
        posicionesCorrectasPizza.push({ 
            x: pizzaCenterX, 
            y: pizzaCenterY 
        });
    }
}

// Función para dibujar un sector de pizza como pieza triangular
function dibujarSectorPizza(sector) {
    pizzaCtx.save();
    
    // Mover al centro del sector
    pizzaCtx.translate(sector.x, sector.y);
    
    // Crear clip en forma de sector triangular
    pizzaCtx.beginPath();
    pizzaCtx.moveTo(0, 0); // Centro
    pizzaCtx.arc(0, 0, pizzaRadius, 
                 (sector.startAngle * Math.PI) / 180, 
                 (sector.endAngle * Math.PI) / 180);
    pizzaCtx.closePath();
    pizzaCtx.clip();
    
    // NO rotar la imagen - cada sector debe mostrar su porción original
    // La imagen se dibuja tal como está, el clip se encarga de mostrar solo la porción correcta
    const imgSize = pizzaRadius * 2;
    pizzaCtx.drawImage(img2, -imgSize/2, -imgSize/2, imgSize, imgSize);
    
    pizzaCtx.restore();
    
    // Dibujar borde del sector triangular
    pizzaCtx.strokeStyle = isDragging && dragSector === sector ? '#ff0000' : '#000000';
    pizzaCtx.lineWidth = isDragging && dragSector === sector ? 3 : 2;
    pizzaCtx.beginPath();
    pizzaCtx.moveTo(sector.x, sector.y); // Centro
    pizzaCtx.arc(sector.x, sector.y, pizzaRadius, 
                 (sector.startAngle * Math.PI) / 180, 
                 (sector.endAngle * Math.PI) / 180);
    pizzaCtx.closePath();
    pizzaCtx.stroke();
}

// Función para dibujar todos los sectores de pizza
function dibujarTodosLosSectoresPizza() {
    pizzaCtx.clearRect(0, 0, pizzaCanvas.width, pizzaCanvas.height);
    
    // Dibujar círculo guía en el centro para mostrar donde van las piezas
    pizzaCtx.strokeStyle = '#cccccc';
    pizzaCtx.lineWidth = 2;
    pizzaCtx.setLineDash([5, 5]);
    pizzaCtx.beginPath();
    pizzaCtx.arc(pizzaCenterX, pizzaCenterY, pizzaRadius, 0, 2 * Math.PI);
    pizzaCtx.stroke();
    pizzaCtx.setLineDash([]);
    
    // Dibujar líneas guía para los sectores
    for (let i = 0; i < 6; i++) {
        const angle = (i * sectorAngle - 90) * Math.PI / 180;
        const x1 = pizzaCenterX + Math.cos(angle) * (pizzaRadius - 20);
        const y1 = pizzaCenterY + Math.sin(angle) * (pizzaRadius - 20);
        const x2 = pizzaCenterX + Math.cos(angle) * (pizzaRadius + 20);
        const y2 = pizzaCenterY + Math.sin(angle) * (pizzaRadius + 20);
        
        pizzaCtx.strokeStyle = '#cccccc';
        pizzaCtx.lineWidth = 1;
        pizzaCtx.setLineDash([3, 3]);
        pizzaCtx.beginPath();
        pizzaCtx.moveTo(x1, y1);
        pizzaCtx.lineTo(x2, y2);
        pizzaCtx.stroke();
    }
    pizzaCtx.setLineDash([]);
    
    // Dibujar sectores que están en posición correcta primero
    sectoresPizza.filter(s => s.enPosicionCorrecta).forEach(sector => {
        dibujarSectorPizza(sector);
    });
    
    // Dibujar sectores que no están en posición correcta encima
    sectoresPizza.filter(s => !s.enPosicionCorrecta).forEach(sector => {
        dibujarSectorPizza(sector);
    });
}

// Función para detectar si se hizo click en un sector triangular
function getSectorPizzaFromClick(x, y) {
    // Buscar desde el último hacia el primero (los que están encima)
    for (let i = sectoresPizza.length - 1; i >= 0; i--) {
        const sector = sectoresPizza[i];
        
        // Verificar si el click está dentro del sector triangular
        const dx = x - sector.x;
        const dy = y - sector.y;
        
        // Convertir a coordenadas polares
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > pizzaRadius) continue;
        
        let angle = Math.atan2(dy, dx) * 180 / Math.PI;
        if (angle < 0) angle += 360;
        
        // Verificar si está dentro del rango angular del sector
        let startAngle = sector.startAngle;
        let endAngle = sector.endAngle;
        
        // Normalizar ángulos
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

// Función para verificar si un sector está en su posición correcta
function verificarPosicionSector(sector) {
    const posicionCorrecta = posicionesCorrectasPizza[sector.id];
    const dx = sector.x - posicionCorrecta.x;
    const dy = sector.y - posicionCorrecta.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return distance < 30; // Tolerancia de 30 píxeles
}

// Función para verificar victoria del puzzle pizza
function verificarVictoriaPizza() {
    return sectoresPizza.every(sector => sector.enPosicionCorrecta);
}

// Función para snap del sector a su posición correcta
function snapSectorToPosition(sector) {
    const posicionCorrecta = posicionesCorrectasPizza[sector.id];
    sector.x = posicionCorrecta.x;
    sector.y = posicionCorrecta.y;
    sector.enPosicionCorrecta = true;
}

// Función para inicializar sectores de pizza
function inicializarSectoresPizza() {
    sectoresPizza = [];
    calcularPosicionesCorrectas();
    
    for (let i = 0; i < 6; i++) {
        const randomPos = getRandomPositionPizza();
        sectoresPizza.push({
            id: i, // ID original del sector
            x: randomPos.x,
            y: randomPos.y,
            startAngle: i * sectorAngle - 90, // Ángulo inicial del sector
            endAngle: (i + 1) * sectorAngle - 90, // Ángulo final del sector
            originalAngle: i * sectorAngle - 90, // Ángulo original en la imagen
            enPosicionCorrecta: false
        });
    }
}

// Función para iniciar el temporizador
function iniciarTemporizador() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timerInterval = setInterval(() => {
        tiempoRestante--;
        timeLeftElement.textContent = tiempoRestante;
        
        // Cambiar color según el tiempo restante
        if (tiempoRestante <= 3) {
            timerElement.className = 'danger';
        } else if (tiempoRestante <= 5) {
            timerElement.className = 'warning';
        }
        
        if (tiempoRestante <= 0) {
            finalizarJuego(false); // Tiempo agotado
        }
    }, 1000);
}

// Función para verificar si el puzzle está resuelto
function verificarVictoria() {
    if (juegoTerminado) return false;
    
    for (let i = 0; i < cuadrantes.length; i++) {
        // Normalizar rotación a 0-360
        const rotacionNormalizada = ((cuadrantes[i].rotacion % 360) + 360) % 360;
        if (rotacionNormalizada !== rotacionesCorrectas[i]) {
            return false;
        }
    }
    return true;
}

// Función para finalizar el juego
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

// Función para reiniciar el juego
function reiniciarJuego() {
    // Resetear variables
    tiempoRestante = 10;
    juegoTerminado = false;
    juegoIniciado = false;
    
    // Limpiar temporizador
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Resetear UI
    timeLeftElement.textContent = tiempoRestante;
    timerElement.className = '';
    gameStatusElement.textContent = '';
    gameStatusElement.className = '';
    canvas.style.pointerEvents = 'auto';
    pizzaCanvas.style.pointerEvents = 'auto';
    
    // Reinicializar cuadrantes con rotaciones aleatorias
    if (img.complete) {
        inicializarCuadrantes();
        dibujarTodosLosCuadrantes();
        iniciarTemporizador();
        juegoIniciado = true;
    }
    
    // Reinicializar pizza si está cargada
    if (img2Cargada && img2.complete) {
        inicializarSectoresPizza();
        dibujarTodosLosSectoresPizza();
    }
}

// Función para dibujar un cuadrante rotado
function dibujarCuadrante(cuadrante) {
    ctx.save();
    
    // Mover al centro del cuadrante en el canvas
    const centerX = cuadrante.canvasX + halfSize;
    const centerY = cuadrante.canvasY + halfSize;
    ctx.translate(centerX, centerY);
    
    // Rotar según la rotación del cuadrante
    ctx.rotate((cuadrante.rotacion * Math.PI) / 180);
    
    // Calcular las dimensiones correctas de la porción de imagen
    const imgWidth = img.width / 2;
    const imgHeight = img.height / 2;
    
    // Dibujar la imagen centrada en el punto de rotación
    ctx.drawImage(
        img,
        cuadrante.imgX, cuadrante.imgY, imgWidth, imgHeight, // Área de la imagen original
        -halfSize, -halfSize, cuadranteSize, cuadranteSize // Posición relativa al centro
    );
    
    ctx.restore();
}

// Función para dibujar todos los cuadrantes
function dibujarTodosLosCuadrantes() {
    // Limpiar el canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar cada cuadrante
    cuadrantes.forEach(cuadrante => {
        dibujarCuadrante(cuadrante);
    });
    
    // Dibujar líneas separadoras
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    
    // Línea vertical central
    ctx.beginPath();
    ctx.moveTo(cuadranteSize, 0);
    ctx.lineTo(cuadranteSize, canvas.height);
    ctx.stroke();
    
    // Línea horizontal central
    ctx.beginPath();
    ctx.moveTo(0, cuadranteSize);
    ctx.lineTo(canvas.width, cuadranteSize);
    ctx.stroke();
}

// Función para determinar en qué cuadrante se hizo click
function getCuadranteFromClick(x, y) {
    const col = Math.floor(x / cuadranteSize);
    const row = Math.floor(y / cuadranteSize);
    
    if (col >= 0 && col < 2 && row >= 0 && row < 2) {
        return row * 2 + col; // Índice del cuadrante (0, 1, 2, 3)
    }
    return -1;
}

// Función para rotar un cuadrante
function rotarCuadrante(indice, direccion) {
    if (indice >= 0 && indice < cuadrantes.length && !juegoTerminado) {
        if (direccion === 'izquierda') {
            cuadrantes[indice].rotacion -= 90;
        } else if (direccion === 'derecha') {
            cuadrantes[indice].rotacion += 90;
        }
        
        // Normalizar la rotación (mantener entre 0-360)
        cuadrantes[indice].rotacion = ((cuadrantes[indice].rotacion % 360) + 360) % 360;
        
        // Redibujar
        dibujarTodosLosCuadrantes();
        
        // Verificar si se resolvió el puzzle
        if (verificarVictoria()) {
            finalizarJuego(true);
        }
    }
}

// Función para inicializar los cuadrantes
function inicializarCuadrantes() {
    cuadrantes = [
        {
            imgX: 0, imgY: 0, // Posición en la imagen original (superior izquierdo)
            canvasX: 0, canvasY: 0, // Posición en el canvas
            rotacion: getRandomRotation()
        },
        {
            imgX: img.width / 2, imgY: 0, // Superior derecho
            canvasX: cuadranteSize, canvasY: 0,
            rotacion: getRandomRotation()
        },
        {
            imgX: 0, imgY: img.height / 2, // Inferior izquierdo
            canvasX: 0, canvasY: cuadranteSize,
            rotacion: getRandomRotation()
        },
        {
            imgX: img.width / 2, imgY: img.height / 2, // Inferior derecho
            canvasX: cuadranteSize, canvasY: cuadranteSize,
            rotacion: getRandomRotation()
        }
    ];
}

// Función que se ejecuta cuando la imagen se carga
img.onload = function() {
    inicializarCuadrantes();
    dibujarTodosLosCuadrantes();
    iniciarTemporizador();
    juegoIniciado = true;
};

// Event listeners para los clicks
canvas.addEventListener('click', function(event) {
    if (juegoTerminado) return;
    
    const coords = getMouseCoordinates(event, canvas);
    const cuadranteIndex = getCuadranteFromClick(coords.x, coords.y);
    
    if (cuadranteIndex !== -1) {
        rotarCuadrante(cuadranteIndex, 'derecha');
    }
});

canvas.addEventListener('contextmenu', function(event) {
    if (juegoTerminado) return;
    
    event.preventDefault(); // Prevenir el menú contextual del navegador
    
    const coords = getMouseCoordinates(event, canvas);
    const cuadranteIndex = getCuadranteFromClick(coords.x, coords.y);
    
    if (cuadranteIndex !== -1) {
        rotarCuadrante(cuadranteIndex, 'izquierda');
    }
});

// Event listener para el botón de reinicio
restartBtn.addEventListener('click', reiniciarJuego);

// Event listeners para los clicks en el segundo canvas (pizza) - DRAG AND DROP
pizzaCanvas.addEventListener('mousedown', function(event) {
    if (juegoTerminado) return;
    
pizzaCanvas.addEventListener('mousedown', function(event) {
    if (juegoTerminado) return;
    
    const coords = getMouseCoordinates(event, pizzaCanvas);
    const sectorIndex = getSectorPizzaFromClick(coords.x, coords.y);
    
    if (sectorIndex !== -1) {
        isDragging = true;
        dragSector = sectoresPizza[sectorIndex];
        dragOffset.x = coords.x - dragSector.x;
        dragOffset.y = coords.y - dragSector.y;
        
        // Mover el sector al final del array para que se dibuje encima
        sectoresPizza.splice(sectorIndex, 1);
        sectoresPizza.push(dragSector);
        
        pizzaCanvas.style.cursor = 'grabbing';
        dibujarTodosLosSectoresPizza();
    }
});

pizzaCanvas.addEventListener('mousemove', function(event) {
    const coords = getMouseCoordinates(event, pizzaCanvas);
    
    mousePos.x = coords.x;
    mousePos.y = coords.y;
    
    if (isDragging && dragSector) {
        // Actualizar posición del sector que se está arrastrando
        dragSector.x = coords.x - dragOffset.x;
        dragSector.y = coords.y - dragOffset.y;
        dragSector.enPosicionCorrecta = false;
        
        dibujarTodosLosSectoresPizza();
    } else {
        // Cambiar cursor si está sobre un sector
        const sectorIndex = getSectorPizzaFromClick(coords.x, coords.y);
        pizzaCanvas.style.cursor = sectorIndex !== -1 ? 'grab' : 'default';
    }
});
});

pizzaCanvas.addEventListener('mouseup', function(event) {
    if (isDragging && dragSector) {
        // Verificar si está cerca de su posición correcta
        if (verificarPosicionSector(dragSector)) {
            snapSectorToPosition(dragSector);
            
            // Verificar victoria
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

pizzaCanvas.addEventListener('mouseleave', function(event) {
    if (isDragging) {
        isDragging = false;
        dragSector = null;
        pizzaCanvas.style.cursor = 'default';
        dibujarTodosLosSectoresPizza();
    }
});

// Prevenir el menú contextual en el canvas de pizza
pizzaCanvas.addEventListener('contextmenu', function(event) {
    event.preventDefault();
});

// Función que se ejecuta cuando la segunda imagen se carga
img2.onload = function() {
    img2Cargada = true;
    inicializarSectoresPizza();
    dibujarTodosLosSectoresPizza();
};

// Manejar errores de carga para la segunda imagen
img2.onerror = function() {
    console.error('Error al cargar la imagen foto2.jpg');
    pizzaCtx.font = '16px Arial';
    pizzaCtx.fillStyle = 'red';
    pizzaCtx.fillText('Error: No se pudo cargar foto2.jpg', 10, 30);
};

// Manejar errores de carga
img.onerror = function() {
    console.error('Error al cargar la imagen foto.jpg');
    ctx.font = '16px Arial';
    ctx.fillStyle = 'red';
    ctx.fillText('Error: No se pudo cargar foto.jpg', 10, 30);
};

// Establecer la fuente de la imagen
img.src = 'foto.jpg';

// Establecer la fuente de la segunda imagen
img2.src = 'foto2.jpg';
