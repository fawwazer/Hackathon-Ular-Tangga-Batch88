// --- LOGIKA GAME ULAR TANGGA ---
const snakesAndLadders = {
    4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92,
    27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41
};

let gameState = {
    currentPlayer: 1,
    playerPositions: { 1: 1, 2: 1 },
    playerNames: { 1: 'Pemain 1', 2: 'Pemain 2' },
    gameOver: false,
    isMoving: false
};

const playerSymbols = { 1: '♞', 2: '♜' };

// Elemen HTML
const nameInputScreen = document.getElementById('name-input-screen');
const gameScreen = document.getElementById('game-screen');
const player1NameInput = document.getElementById('player1-name-input');
const player2NameInput = document.getElementById('player2-name-input');
const playerForm = document.getElementById('player-form');
const currentPlayerNameSpan = document.getElementById('current-player-name');
const player1Display = document.getElementById('player1-display');
const player2Display = document.getElementById('player2-display');
const rollButton = document.getElementById('roll-button');
const resetButton = document.getElementById('reset-button');
const dice = document.getElementById('dice');
const message = document.getElementById('message');
const board = document.getElementById('board');
const svg = document.getElementById('snake-ladder-svg');

// Fungsi untuk memulai permainan setelah input nama
playerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const player1Name = player1NameInput.value.trim();
    const player2Name = player2NameInput.value.trim();

    if (player1Name === '' || player2Name === '') {
        alert('Nama pemain tidak boleh kosong!');
        return;
    }

    gameState.playerNames[1] = player1Name;
    gameState.playerNames[2] = player2Name;

    nameInputScreen.style.display = 'none';
    gameScreen.style.display = 'block';

    initGame();
});

// Fungsi untuk mengedit nama pemain
function editPlayerName(playerNumber) {
    const playerNameDisplay = document.getElementById(`player${playerNumber}-display`);
    const currentName = gameState.playerNames[playerNumber];
    
    playerNameDisplay.innerHTML = `
        <input type="text" class="edit-input" id="edit-input-${playerNumber}" value="${currentName}" autofocus onblur="savePlayerName(${playerNumber})" onkeydown="handleEditKey(event, ${playerNumber})">
    `;

    document.getElementById(`edit-input-${playerNumber}`).focus();
}

// Fungsi untuk menyimpan nama setelah edit
function savePlayerName(playerNumber) {
    const editInput = document.getElementById(`edit-input-${playerNumber}`);
    const newName = editInput.value.trim();

    if (newName !== '') {
        gameState.playerNames[playerNumber] = newName;
    }
    updatePlayerInfoDisplay();
}

// Fungsi untuk menangani tombol enter saat edit
function handleEditKey(event, playerNumber) {
    if (event.key === 'Enter') {
        savePlayerName(playerNumber);
    }
}

// Fungsi untuk menghapus nama pemain
function deletePlayerName(playerNumber) {
    const confirmDelete = confirm(`Apakah Anda yakin ingin menghapus nama Pemain ${playerNumber}? Permainan akan diulang.`);
    if (confirmDelete) {
        // Mengembalikan nama ke default
        gameState.playerNames[playerNumber] = `Pemain ${playerNumber}`;

        // Memperbarui tampilan nama
        updatePlayerInfoDisplay();

        // --- BARIS BARU INI UNTUK MERESET GAME ---
        resetGame();

        alert('Nama pemain berhasil dihapus dan game diulang.');
    }
}

// Fungsi untuk memperbarui tampilan nama pemain
function updatePlayerInfoDisplay() {
    player1Display.innerHTML = `${gameState.playerNames[1]} (${playerSymbols[1]})`;
    player2Display.innerHTML = `${gameState.playerNames[2]} (${playerSymbols[2]})`;
    currentPlayerNameSpan.textContent = gameState.playerNames[gameState.currentPlayer];
    document.getElementById('player1-pos').textContent = gameState.playerPositions[1];
    document.getElementById('player2-pos').textContent = gameState.playerPositions[2];
}

function createBoard() {
    board.innerHTML = `<svg id="snake-ladder-svg"></svg>`; // Memastikan SVG selalu ada
    for (let row = 9; row >= 0; row--) {
        for (let col = 0; col < 10; col++) {
            const cellNumber = row % 2 === 0 ? row * 10 + col + 1 : row * 10 + (10 - col);
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.id = `cell-${cellNumber}`;
            const numberSpan = document.createElement('span');
            numberSpan.className = 'cell-number';
            numberSpan.textContent = cellNumber;
            cell.appendChild(numberSpan);
            board.appendChild(cell);
        }
    }
    drawSnakesAndLadders();
    updatePlayerPosition();
}

function drawSnakesAndLadders() {
    const svg = document.getElementById('snake-ladder-svg');
    svg.innerHTML = ''; // Hapus semua garis yang sudah ada

    for (const start in snakesAndLadders) {
        const end = snakesAndLadders[start];
        const startCell = document.getElementById(`cell-${start}`);
        const endCell = document.getElementById(`cell-${end}`);
        
        if (!startCell || !endCell) continue;

        const startRect = startCell.getBoundingClientRect();
        const endRect = endCell.getBoundingClientRect();
        const boardRect = board.getBoundingClientRect();

        // Hitung koordinat tengah sel relatif terhadap papan
        const startX = startRect.left - boardRect.left + (startRect.width / 2);
        const startY = startRect.top - boardRect.top + (startRect.height / 2);
        const endX = endRect.left - boardRect.left + (endRect.width / 2);
        const endY = endRect.top - boardRect.top + (endRect.height / 2);

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        
        // Mengganti ternary dengan if statement
        let isLadder;
        if (end > start) {
            isLadder = true;
        } else {
            isLadder = false;
        }
        
        line.setAttribute('class', isLadder ? 'ladder-line' : 'snake-line');
        // Menggambar garis lurus dari start ke end
        line.setAttribute('d', `M${startX} ${startY} L${endX} ${endY}`);

        svg.appendChild(line);
    }
}

function updatePlayerPosition() {
    document.querySelectorAll('.player').forEach(player => player.remove());
    for (const player in gameState.playerPositions) {
        const position = gameState.playerPositions[player];
        const cell = document.getElementById(`cell-${position}`);
        if (cell) {
            const playerElement = document.createElement('div');
            playerElement.className = `player player-${player}`;
            playerElement.id = `player-${player}`;
            playerElement.textContent = playerSymbols[player];
            cell.appendChild(playerElement);
        }
    }
    updatePlayerInfoDisplay();
    document.getElementById('player-symbol').textContent = playerSymbols[gameState.currentPlayer];
}

function rollDice() {
    if (gameState.gameOver || gameState.isMoving) return;
    rollButton.disabled = true;
    dice.classList.add("rolling");

    let rollCount = 0;
    const maxRolls = 10;
    let randomValue = 1;

    const rollInterval = setInterval(() => {
        randomValue = Math.floor(Math.random() * 6) + 1;
        dice.innerHTML = `<img src="dadu${randomValue}.png" alt="Dadu ${randomValue}" width="60">`;
        rollCount++;

        if (rollCount >= maxRolls) {
            clearInterval(rollInterval);
            dice.classList.remove("rolling");

            const finalValue = randomValue;
            dice.innerHTML = `<img src="dadu${finalValue}.png" alt="Dadu ${finalValue}" width="60">`;
            movePlayer(finalValue);

            setTimeout(() => {
                rollButton.disabled = false;
            }, finalValue * 600 + 1000);
        }
    }, 100);
}

async function movePlayer(steps) {
    gameState.isMoving = true;
    const currentPlayer = gameState.currentPlayer;
    let currentPosition = gameState.playerPositions[currentPlayer];
    const targetPosition = Math.min(currentPosition + steps, 100);
    
    for (let i = 1; i <= steps; i++) {
        const newPosition = currentPosition + i;
        if (newPosition > 100) break;
        gameState.playerPositions[currentPlayer] = newPosition;
        updatePlayerPosition();
        const playerElement = document.getElementById(`player-${currentPlayer}`);
        playerElement.classList.add('moving');
        await new Promise(resolve => setTimeout(resolve, 500));
        playerElement.classList.remove('moving');
    }
    
    const finalPosition = gameState.playerPositions[currentPlayer];
    if (snakesAndLadders[finalPosition]) {
        const oldPosition = finalPosition;
        const newPosition = snakesAndLadders[finalPosition];
        
        const playerElement = document.getElementById(`player-${currentPlayer}`);
        playerElement.style.transition = "all 1.0s ease";
        gameState.playerPositions[currentPlayer] = newPosition;
        updatePlayerPosition();
        
        // Mengganti ternary dengan if statement
        if (newPosition > oldPosition) {
            message.textContent = `${gameState.playerNames[currentPlayer]} (${playerSymbols[currentPlayer]}) naik tangga dari ${oldPosition} ke ${newPosition}!`;
        } else {
            message.textContent = `${gameState.playerNames[currentPlayer]} (${playerSymbols[currentPlayer]}) turun ular dari ${oldPosition} ke ${newPosition}!`;
        }
        
        message.style.display = 'block';
        await new Promise(resolve => setTimeout(resolve, 1500));
        playerElement.style.transition = "";
        message.style.display = 'none';
    }
    
    if (gameState.playerPositions[currentPlayer] === 100) {
        message.textContent = `${gameState.playerNames[currentPlayer]} (${playerSymbols[currentPlayer]}) menang!`;
        message.className = 'message win';
        gameState.gameOver = true;
        gameState.isMoving = false;
        return;
    }
    
    gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;
    updatePlayerPosition();
    gameState.isMoving = false;
}

function resetGame() {
    gameState.playerPositions = { 1: 1, 2: 1 };
    gameState.currentPlayer = 1;
    gameState.gameOver = false;
    gameState.isMoving = false;

    message.className = 'message';
    message.style.display = 'none';
    dice.textContent = '?';

    drawSnakesAndLadders();
    updatePlayerPosition();
}

function initGame() {
    createBoard();
    rollButton.addEventListener('click', rollDice);
    resetButton.addEventListener('click', resetGame);
}