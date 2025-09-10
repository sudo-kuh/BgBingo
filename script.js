class BreakGlassBingo {
    constructor() {
        this.reasons = [];
        this.currentPlayer = '';
        this.crossedCells = new Set();
        this.cellOwners = new Map();
        this.gameWon = false;

        this.init();
    }

    async init() {
        await this.loadReasons();
        this.setupEventListeners();
        this.createBingoGrid();
        this.updateUI();
    }

    async loadReasons() {
        try {
            const response = await fetch('reasons.json');
            const data = await response.json();
            this.reasons = data.reasons;
        } catch (error) {
            console.error('Error loading reasons:', error);
            // Fallback reasons if file can't be loaded
            this.reasons = [
                "Ja dat was ik, nee ik heb geen motivatie", "Wachten op JIT duurde te lang", "We moesten pw rotation doen",
                "Ticket? Informeren?", "Maar ik ben admin, ik heb geen toestemming nodig", "Ik hoor deze rechten zelf te hebben",
                "Totally Legit Emergency", "Slack was down / email bounced", "Ik moest ff wat testen",
                "BG account maar is eigenlijk shared admin account", "Changed configs directly in prod", "MFA kwijt",
                "Gebruiker heet Arie", "Wekelijkse test", "Ik heb alleen gekeken, niet geopend",
                "Ik heb alleen gekeken, niet gewijzigd", "Ik heb alleen gekeken, niet gekopiëerd", "Pfsh, we doen het altijd zo",
                "Needed to check a setting", "Assumed security would see the alert anyway", "Het was DNS", "Ik ben nieuw hier, niemand heeft het me verteld",
                "Ik heb nog geen eigen admin account", "Ik dacht dat dat kon", "We zijn de documentatie kwijt"
            ];
        }
    }

    setupEventListeners() {
        const setNicknameBtn = document.getElementById('setNickname');
        const nicknameInput = document.getElementById('nickname');
        const resetBtn = document.getElementById('resetGame2');
        const winnerResetBtn = document.getElementById('resetGame');

        setNicknameBtn.addEventListener('click', () => this.setNickname());
        nicknameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.setNickname();
        });
        resetBtn.addEventListener('click', () => this.resetGame());
        winnerResetBtn.addEventListener('click', () => this.resetGame());
    }

    setNickname() {
        const nicknameInput = document.getElementById('nickname');
        const nickname = nicknameInput.value.trim();

        if (nickname) {
            this.currentPlayer = nickname;
            this.updateUI();
            nicknameInput.value = '';
        } else {
            alert('Please enter a valid nickname!');
        }
    }

    createBingoGrid() {
        const grid = document.getElementById('bingoGrid');
        grid.innerHTML = '';

        // Shuffle reasons and take first 25
        const shuffledReasons = [...this.reasons].sort(() => Math.random() - 0.5).slice(0, 25);

        shuffledReasons.forEach((reason, index) => {
            const cell = document.createElement('div');
            cell.className = 'bingo-cell';
            cell.textContent = reason;
            cell.dataset.index = index;

            cell.addEventListener('click', () => this.toggleCell(index, reason));

            grid.appendChild(cell);
        });
    }

    toggleCell(index, reason) {
        if (this.gameWon) {
            alert('Game is already won! Reset to play again.');
            return;
        }

        if (!this.currentPlayer) {
            alert('Please set your nickname first!');
            return;
        }

        const cell = document.querySelector(`[data-index="${index}"]`);

        if (this.crossedCells.has(index)) {
            // Uncross the cell
            this.crossedCells.delete(index);
            this.cellOwners.delete(index);
            cell.classList.remove('crossed');
            cell.querySelector('.crossed-by')?.remove();
        } else {
            // Cross the cell
            this.crossedCells.add(index);
            this.cellOwners.set(index, this.currentPlayer);
            cell.classList.add('crossed');

            // Add player name to cell
            const playerLabel = document.createElement('div');
            playerLabel.className = 'crossed-by';
            playerLabel.textContent = this.currentPlayer.substring(0, 8);
            cell.appendChild(playerLabel);
        }

        this.updateUI();
        this.checkWin();
    }

    checkWin() {
        // Check for complete rows (5x5 grid)
        const gridSize = 5;

        // Check horizontal rows
        for (let row = 0; row < gridSize; row++) {
            let rowComplete = true;
            for (let col = 0; col < gridSize; col++) {
                const index = row * gridSize + col;
                if (!this.crossedCells.has(index)) {
                    rowComplete = false;
                    break;
                }
            }
            if (rowComplete) {
                this.gameWon = true;
                this.showWinner();
                return;
            }
        }

        // Check vertical columns
        for (let col = 0; col < gridSize; col++) {
            let colComplete = true;
            for (let row = 0; row < gridSize; row++) {
                const index = row * gridSize + col;
                if (!this.crossedCells.has(index)) {
                    colComplete = false;
                    break;
                }
            }
            if (colComplete) {
                this.gameWon = true;
                this.showWinner();
                return;
            }
        }

        // Check diagonal (top-left to bottom-right)
        let diag1Complete = true;
        for (let i = 0; i < gridSize; i++) {
            const index = i * gridSize + i;
            if (!this.crossedCells.has(index)) {
                diag1Complete = false;
                break;
            }
        }
        if (diag1Complete) {
            this.gameWon = true;
            this.showWinner();
            return;
        }

        // Check diagonal (top-right to bottom-left)
        let diag2Complete = true;
        for (let i = 0; i < gridSize; i++) {
            const index = i * gridSize + (gridSize - 1 - i);
            if (!this.crossedCells.has(index)) {
                diag2Complete = false;
                break;
            }
        }
        if (diag2Complete) {
            this.gameWon = true;
            this.showWinner();
            return;
        }
    }

    showWinner() {
        const winnerOverlay = document.getElementById('winnerOverlay');
        const winnerName = document.getElementById('winnerName');

        winnerName.textContent = this.currentPlayer;
        winnerOverlay.classList.add('show');

        // Add confetti effect
        this.createConfetti();
    }

    createConfetti() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd'];

        for (let i = 0; i < 100; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.position = 'fixed';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.top = '-10px';
                confetti.style.width = '10px';
                confetti.style.height = '10px';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.pointerEvents = 'none';
                confetti.style.zIndex = '9999';
                confetti.style.borderRadius = '50%';

                document.body.appendChild(confetti);

                const animation = confetti.animate([
                    { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                    { transform: `translateY(100vh) rotate(${Math.random() * 360}deg)`, opacity: 0 }
                ], {
                    duration: Math.random() * 2000 + 1000,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                });

                animation.onfinish = () => confetti.remove();
            }, i * 50);
        }
    }

    resetGame() {
        this.crossedCells.clear();
        this.cellOwners.clear();
        this.gameWon = false;
        this.currentPlayer = '';

        // Hide winner overlay
        const winnerOverlay = document.getElementById('winnerOverlay');
        winnerOverlay.classList.remove('show');

        // Recreate grid with new random arrangement
        this.createBingoGrid();
        this.updateUI();
    }

    updateUI() {
        const currentPlayerElement = document.getElementById('currentPlayer');
        const crossedCountElement = document.getElementById('crossedCount');

        currentPlayerElement.textContent = this.currentPlayer || 'Not set';
        crossedCountElement.textContent = this.crossedCells.size;

        // Update current player display color
        if (this.currentPlayer) {
            currentPlayerElement.style.color = '#27ae60';
        } else {
            currentPlayerElement.style.color = '#e74c3c';
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new BreakGlassBingo();
});