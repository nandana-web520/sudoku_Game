/**
 * Zen Sudoku Logic
 * Features: Backtracking generation, validation, timer, and UI interactions.
 */

class SudokuGame {
    constructor() {
        this.board = Array(9).fill().map(() => Array(9).fill(0));
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
        this.initialBoard = Array(9).fill().map(() => Array(9).fill(0)); // 0 = empty, 1 = prefilled
        this.selectedCell = null;
        this.startTime = null;
        this.timerInterval = null;
        this.isGameOver = false;

        this.difficultyConfig = {
            easy: 35,
            medium: 48,
            hard: 60
        };
        this.currentDifficulty = 'medium';

        this.init();
    }

    init() {
        this.setupEventListeners();
        // Hide game containers
        document.querySelector('.container').classList.add('hidden');
        document.getElementById('start-screen').classList.add('hidden');

        // Handle Splash Screen Transition
        setTimeout(() => {
            const splash = document.getElementById('splash-screen');
            const start = document.getElementById('start-screen');

            splash.classList.add('hidden');
            setTimeout(() => {
                splash.style.display = 'none'; // Completely remove from flow
                start.classList.remove('hidden');
            }, 800); // Wait for fade transition
        }, 3000); // 3 seconds splash

        // Pre-select Medium level on start screen
        this.updateLevelSelection('medium');
    }

    setupEventListeners() {
        // Dynamic Lighting & Blob Effect
        const blobs = document.querySelectorAll('.blob');
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let currentX = Array(blobs.length).fill(window.innerWidth / 2);
        let currentY = Array(blobs.length).fill(window.innerHeight / 2);

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            const xPct = (mouseX / window.innerWidth) * 100;
            const yPct = (mouseY / window.innerHeight) * 100;
            document.documentElement.style.setProperty('--mouse-x', `${xPct}%`);
            document.documentElement.style.setProperty('--mouse-y', `${yPct}%`);
        });

        const animateBlobs = () => {
            blobs.forEach((blob, i) => {
                // Different speed for each blob for "fluid" feel
                const speed = 0.05 - (i * 0.01);
                currentX[i] += (mouseX - currentX[i]) * speed;
                currentY[i] += (mouseY - currentY[i]) * speed;
                blob.style.left = `${currentX[i] - blob.clientWidth / 2}px`;
                blob.style.top = `${currentY[i] - blob.clientHeight / 2}px`;
            });
            requestAnimationFrame(animateBlobs);
        };
        animateBlobs();

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (this.isGameOver) return;
            if (e.key >= '1' && e.key <= '9') {
                this.handleInput(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
                this.handleInput(0);
            } else if (e.key.startsWith('Arrow')) {
                this.handleNavigation(e.key);
            }
        });

        const diffSelect = document.getElementById('difficulty-select');
        diffSelect.addEventListener('change', (e) => {
            this.currentDifficulty = e.target.value;
            this.startNewGame();
        });

        document.getElementById('check-btn').addEventListener('click', () => this.checkSolution());
        document.getElementById('reset-btn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('play-again-btn').addEventListener('click', () => {
            document.getElementById('success-modal').classList.add('hidden');
            this.showStartScreen();
        });

        // Start screen level buttons
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.updateLevelSelection(btn.dataset.level);
            });
        });

        document.getElementById('start-btn').addEventListener('click', () => {
            this.startGameFromStartScreen();
        });
    }

    updateLevelSelection(level) {
        this.currentDifficulty = level;
        // Update UI selection
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.level === level);
        });
        // Update in-game selector
        document.getElementById('difficulty-select').value = level;
    }

    startGameFromStartScreen() {
        document.getElementById('start-screen').classList.add('hidden');
        document.querySelector('.container').classList.remove('hidden');
        this.startNewGame();
    }

    showStartScreen() {
        this.isGameOver = true; // Stop timer/input
        if (this.timerInterval) clearInterval(this.timerInterval);

        document.querySelector('.container').classList.add('hidden');
        document.getElementById('start-screen').classList.remove('hidden');

        // Reset cell selection
        const prev = document.querySelector('.cell.selected');
        if (prev) prev.classList.remove('selected');
        this.selectedCell = null;
    }

    startNewGame() {
        this.isGameOver = false;
        this.generateBoard();
        this.renderBoard();
        this.startTimer();
        this.selectedCell = null;
        document.getElementById('success-modal').classList.add('hidden');
        this.selectFirstAvailable();
    }

    generateBoard() {
        // Clear board
        this.board = Array(9).fill().map(() => Array(9).fill(0));
        // Fill base board using backtracking
        this.solveSudoku(this.board);
        // Save solution
        this.solution = this.board.map(row => [...row]);

        // Remove numbers to create puzzle (based on difficulty)
        let attempts = this.difficultyConfig[this.currentDifficulty];
        this.initialBoard = Array(9).fill().map(() => Array(9).fill(0));

        while (attempts > 0) {
            let row = Math.floor(Math.random() * 9);
            let col = Math.floor(Math.random() * 9);
            if (this.board[row][col] !== 0) {
                this.board[row][col] = 0;
                attempts--;
            }
        }

        // Mark pre-filled cells
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.board[r][c] !== 0) {
                    this.initialBoard[r][c] = 1;
                }
            }
        }
    }

    solveSudoku(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    let nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
                    this.shuffle(nums); // Randomize for varied puzzles
                    for (let num of nums) {
                        if (this.isValid(grid, row, col, num)) {
                            grid[row][col] = num;
                            if (this.solveSudoku(grid)) return true;
                            grid[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    isValid(grid, row, col, num) {
        // Check row
        for (let x = 0; x < 9; x++) if (grid[row][x] === num) return false;
        // Check col
        for (let x = 0; x < 9; x++) if (grid[x][col] === num) return false;
        // Check 3x3 box
        let startRow = row - row % 3, startCol = col - col % 3;
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
                if (grid[i + startRow][j + startCol] === num) return false;
        return true;
    }

    renderBoard() {
        const boardEl = document.getElementById('sudoku-board');
        boardEl.innerHTML = '';
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = r;
                cell.dataset.col = c;

                if (this.board[r][c] !== 0) {
                    cell.textContent = this.board[r][c];
                    if (this.initialBoard[r][c] === 1) {
                        cell.classList.add('prefilled');
                    } else {
                        cell.classList.add('user-filled');
                    }
                }

                cell.addEventListener('click', (e) => {
                    this.createRipple(e, cell);
                    this.selectCell(cell, r, c);
                });
                boardEl.appendChild(cell);
            }
        }
    }

    createRipple(event, el) {
        const circle = document.createElement("span");
        const diameter = Math.max(el.clientWidth, el.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - el.getBoundingClientRect().left - radius}px`;
        circle.style.top = `${event.clientY - el.getBoundingClientRect().top - radius}px`;
        circle.classList.add("ripple");

        const ripple = el.getElementsByClassName("ripple")[0];
        if (ripple) {
            ripple.remove();
        }

        el.appendChild(circle);
    }

    selectCell(cellEl, r, c) {
        if (this.isGameOver) return;

        // Remove previous selection
        const prev = document.querySelector('.cell.selected');
        if (prev) prev.classList.remove('selected');

        this.selectedCell = { el: cellEl, r, c };
        cellEl.classList.add('selected');
    }

    handleInput(num) {
        if (!this.selectedCell || this.isGameOver) return;
        const { el, r, c } = this.selectedCell;

        if (this.initialBoard[r][c] === 1) return; // Cannot edit pre-filled

        if (num === 0) {
            this.board[r][c] = 0;
            el.textContent = '';
            el.classList.remove('user-filled', 'invalid');
            return;
        }

        // Automatic restriction of invalid inputs (per requirement)
        if (!this.isValid(this.board, r, c, num)) {
            el.classList.add('invalid');
            setTimeout(() => el.classList.remove('invalid'), 500);
            return;
        }

        this.board[r][c] = num;
        el.textContent = num;
        el.classList.add('user-filled');
        el.classList.remove('invalid');

        if (this.checkWin()) {
            this.handleWin();
        }
    }

    handleNavigation(key) {
        if (!this.selectedCell) {
            this.selectFirstAvailable();
            return;
        }
        let { r, c } = this.selectedCell;
        if (key === 'ArrowUp') r = (r - 1 + 9) % 9;
        if (key === 'ArrowDown') r = (r + 1) % 9;
        if (key === 'ArrowLeft') c = (c - 1 + 9) % 9;
        if (key === 'ArrowRight') c = (c + 1) % 9;

        const nextCell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
        this.selectCell(nextCell, r, c);
    }

    selectFirstAvailable() {
        const first = document.querySelector('.cell');
        this.selectCell(first, 0, 0);
    }

    checkWin() {
        // Check if all cells are filled and valid
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.board[r][c] === 0) return false;
            }
        }
        // If everything is filed, it must be correct because we validate on input
        return true;
    }

    checkSolution() {
        const cells = document.querySelectorAll('.cell');
        let allCorrect = true;

        cells.forEach(el => {
            const r = parseInt(el.dataset.row);
            const c = parseInt(el.dataset.col);
            if (this.board[r][c] === 0 || this.board[r][c] !== this.solution[r][c]) {
                if (this.initialBoard[r][c] !== 1) {
                    el.classList.add('invalid');
                    setTimeout(() => el.classList.remove('invalid'), 2000);
                }
                allCorrect = false;
            }
        });

        if (allCorrect && !this.isGameOver) {
            this.handleWin();
        }
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.startTime = Date.now();
        const display = document.getElementById('timer');
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const secs = (elapsed % 60).toString().padStart(2, '0');
            display.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    handleWin() {
        this.isGameOver = true;
        clearInterval(this.timerInterval);
        const finalTime = document.getElementById('timer').textContent;
        document.getElementById('final-time').textContent = finalTime;
        document.getElementById('success-modal').classList.remove('hidden');
    }
}

// Start game on load
window.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
