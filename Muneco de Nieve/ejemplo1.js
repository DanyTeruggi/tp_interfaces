// ===== ROMPECABEZAS DEL MUÑECO DE NIEVE =====

// Referencias al canvas único
const canvas = document.getElementById("munecoNieve");
const ctx = canvas.getContext("2d");

// Canvas en memoria para guardar la imagen original
const originalImageData = document.createElement('canvas');
originalImageData.width = 400;
originalImageData.height = 400;
const originalCtx = originalImageData.getContext('2d');

// Configuración del rompecabezas
const PIECE_SIZE = 200; // Cada pieza será de 200x200 píxeles
const GRID_SIZE = 2; // Grid de 2x2 = 4 piezas

// Estado del rompecabezas
let pieces = [];
let isShowingOriginal = false;

// Clase para representar cada pieza del rompecabezas
class PuzzlePiece {
    constructor(x, y, rotation = 0) {
        this.gridX = x; // Posición en la grilla (0 o 1)
        this.gridY = y; // Posición en la grilla (0 o 1)
        this.rotation = rotation; // Rotación en grados (0, 90, 180, 270)
        this.correctRotation = 0; // La rotación correcta es siempre 0
    }

    // Calcular posición en píxeles
    getPixelX() {
        return this.gridX * PIECE_SIZE;
    }

    getPixelY() {
        return this.gridY * PIECE_SIZE;
    }

    // Verificar si la pieza está en la rotación correcta
    isCorrect() {
        return this.rotation === this.correctRotation;
    }

    // Rotar la pieza 90 grados
    rotate() {
        this.rotation = (this.rotation + 90) % 360;
    }

    // Verificar si el clic está dentro de esta pieza
    containsPoint(x, y) {
        const px = this.getPixelX();
        const py = this.getPixelY();
        return x >= px && x < px + PIECE_SIZE && y >= py && y < py + PIECE_SIZE;
    }
}

// Función para dibujar el muñeco de nieve original
function drawOriginalSnowman(ctx) {
    // Limpiar canvas
    ctx.clearRect(0, 0, 400, 400);
    
    // ===== FONDO: nieve en el suelo =====
    ctx.fillStyle = "#b2dedfff";
    ctx.fillRect(0, 300, 400, 100);

    // ===== CUERPO =====
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#ccc";
    ctx.lineWidth = 4;

    // Base
    ctx.beginPath();
    ctx.ellipse(200, 280, 100, 70, 0, 0, Math.PI * 2);
    ctx.fill(); 
    ctx.stroke();

    // Medio
    ctx.beginPath();
    ctx.ellipse(200, 200, 70, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeza
    ctx.beginPath();
    ctx.arc(200, 120, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // ===== CARA =====
    // Ojos
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(190, 115, 4, 0, Math.PI * 2);
    ctx.arc(210, 115, 4, 0, Math.PI * 2);
    ctx.fill();

    // Nariz (zanahoria)
    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.moveTo(200, 120);
    ctx.lineTo(230, 125);
    ctx.lineTo(200, 128);
    ctx.closePath();
    ctx.fill();

    // Sonrisa
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(200, 130, 10, 0, Math.PI);
    ctx.stroke();

    // ===== BOTONES =====
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(200, 180, 6, 0, Math.PI * 2);
    ctx.arc(200, 200, 6, 0, Math.PI * 2);
    ctx.arc(200, 220, 6, 0, Math.PI * 2);
    ctx.fill();

    // ===== SOMBRERO =====
    ctx.fillStyle = "#000";
    ctx.fillRect(170, 85, 60, 10);
    ctx.fillRect(185, 50, 30, 35);
    ctx.fillStyle = "red";
    ctx.fillRect(185, 75, 30, 5);

    // ===== Sol =====
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(335, 60, 40, 0, Math.PI * 2);
    ctx.fill();

    // ===== BRAZOS (ramas) =====
    ctx.strokeStyle = "#8b4513";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(145, 190);
    ctx.lineTo(90, 150);
    ctx.moveTo(255, 190);
    ctx.lineTo(310, 150);
    ctx.moveTo(288, 165);
    ctx.lineTo(290, 140);
    ctx.moveTo(288, 165);
    ctx.lineTo(320, 170);
    ctx.moveTo(110, 165);
    ctx.lineTo(105, 140);
    ctx.moveTo(110, 165);
    ctx.lineTo(90, 170);
    ctx.stroke();

    // ===== TEXTO =====
    ctx.fillStyle = "#333";
    ctx.font = "20px Arial";
    ctx.fillText("¡Feliz Invierno!", 140, 380);

    // ===== PINO IZQUIERDO =====
    ctx.fillStyle = "green";
    ctx.strokeStyle = "darkgreen";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(50, 200);
    ctx.lineTo(0, 270);
    ctx.lineTo(100, 270);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(50, 170);
    ctx.lineTo(0, 230);
    ctx.lineTo(100, 230);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(50, 120);
    ctx.lineTo(0, 190);
    ctx.lineTo(100, 190);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8b4513";
    ctx.fillRect(35, 270, 30, 45);

    // ===== PINO DERECHO =====
    ctx.fillStyle = "green";
    ctx.strokeStyle = "darkgreen";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(350, 200);
    ctx.lineTo(300, 270);
    ctx.lineTo(400, 270);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(350, 170);
    ctx.lineTo(300, 230);
    ctx.lineTo(400, 230);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(350, 120);
    ctx.lineTo(300, 190);
    ctx.lineTo(400, 190);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8b4513";
    ctx.fillRect(335, 270, 30, 45);
}

// Función para dibujar una pieza rotada del rompecabezas
function drawRotatedPiece(ctx, piece) {
    const px = piece.getPixelX();
    const py = piece.getPixelY();
    
    // Guardar el estado del contexto
    ctx.save();
    
    // Mover al centro de la pieza
    ctx.translate(px + PIECE_SIZE/2, py + PIECE_SIZE/2);
    
    // Rotar según el ángulo de la pieza
    ctx.rotate((piece.rotation * Math.PI) / 180);
    
    // Dibujar la pieza centrada desde la imagen original
    ctx.drawImage(
        originalImageData,
        px, py, PIECE_SIZE, PIECE_SIZE, // Área fuente
        -PIECE_SIZE/2, -PIECE_SIZE/2, PIECE_SIZE, PIECE_SIZE // Área destino
    );
    
    // Restaurar el estado del contexto
    ctx.restore();
    
    // Dibujar borde de la pieza
    ctx.strokeStyle = piece.isCorrect() ? "#00ff00" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, PIECE_SIZE, PIECE_SIZE);
}

// Función para dibujar el rompecabezas completo
function drawPuzzle() {
    // Limpiar el canvas
    ctx.clearRect(0, 0, 400, 400);
    
    if (isShowingOriginal) {
        // Mostrar la imagen original
        ctx.drawImage(originalImageData, 0, 0);
        return;
    }
    
    // Dibujar cada pieza del rompecabezas
    pieces.forEach(piece => {
        drawRotatedPiece(ctx, piece);
    });
    
    // Verificar si el rompecabezas está completo
    if (isPuzzleComplete()) {
        setTimeout(() => {
            alert("¡Felicidades! Has completado el rompecabezas del muñeco de nieve!");
        }, 100);
    }
}

// Función para verificar si el rompecabezas está completo
function isPuzzleComplete() {
    return pieces.every(piece => piece.isCorrect());
}

// Función para inicializar el rompecabezas
function initializePuzzle() {
    pieces = [];
    
    // Crear las 4 piezas (2x2)
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            // Rotación aleatoria inicial
            const randomRotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
            pieces.push(new PuzzlePiece(x, y, randomRotation));
        }
    }
    
    drawPuzzle();
}

// Función para mezclar las piezas
function shufflePieces() {
    pieces.forEach(piece => {
        const randomRotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
        piece.rotation = randomRotation;
    });
    drawPuzzle();
}

// Event listener para clics en el canvas
canvas.addEventListener('click', function(event) {
    if (isShowingOriginal) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Encontrar qué pieza fue clickeada
    const clickedPiece = pieces.find(piece => piece.containsPoint(x, y));
    
    if (clickedPiece) {
        // Rotar la pieza
        clickedPiece.rotate();
        drawPuzzle();
    }
});

// Event listeners para los botones
document.getElementById('resetBtn').addEventListener('click', shufflePieces);

document.getElementById('showOriginalBtn').addEventListener('click', function() {
    isShowingOriginal = !isShowingOriginal;
    this.textContent = isShowingOriginal ? 'Ver rompecabezas' : 'Ver original';
    drawPuzzle();
});

// Inicializar la aplicación
function init() {
    // Dibujar la imagen original en el canvas en memoria
    drawOriginalSnowman(originalCtx);
    
    // Inicializar el rompecabezas
    initializePuzzle();
}

// Ejecutar cuando la página esté cargada
window.addEventListener('load', init);
