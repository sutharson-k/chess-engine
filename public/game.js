const PIECE_SYMBOLS = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
};

class GameController {
  constructor() {
    this.chess = new Chess();
    this.ai = null;
    this.playerColor = 'w';
    this.selected = null;
    this.validMoves = [];
    this.lastMove = null;
    this.isComputerTurn = false;
    this.gameOver = false;

    this.boardEl = document.getElementById('board');
    this.statusEl = document.getElementById('status');
    this.capturedWhiteEl = document.getElementById('captured-white');
    this.capturedBlackEl = document.getElementById('captured-black');

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('start-btn').addEventListener('click', () => this.startGame());
    document.getElementById('white-btn').addEventListener('click', () => this.setColor('w'));
    document.getElementById('black-btn').addEventListener('click', () => this.setColor('b'));
    document.getElementById('resign-btn').addEventListener('click', () => this.resign());
    document.getElementById('new-game-btn').addEventListener('click', () => this.showStartScreen());
    document.getElementById('play-again-btn').addEventListener('click', () => this.showStartScreen());
  }

  setColor(color) {
    this.playerColor = color;
    document.getElementById('white-btn').classList.toggle('active', color === 'w');
    document.getElementById('black-btn').classList.toggle('active', color === 'b');
  }

  startGame() {
    const depth = parseInt(document.getElementById('difficulty').value);
    this.ai = new ChessAI(depth);
    this.chess.reset();
    this.selected = null;
    this.validMoves = [];
    this.lastMove = null;
    this.isComputerTurn = false;
    this.gameOver = false;

    this.showScreen('game-screen');
    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();

    if (this.playerColor === 'b') {
      this.isComputerTurn = true;
      setTimeout(() => this.computerMove(), 500);
    }
  }

  showStartScreen() {
    this.showScreen('start-screen');
  }

  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  renderBoard() {
    this.boardEl.innerHTML = '';
    const isFlipped = this.playerColor === 'b';

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const displayR = isFlipped ? 7 - r : r;
        const displayC = isFlipped ? 7 - c : c;
        const sq = this.chess.board[displayR][displayC];
        const square = document.createElement('div');
        square.className = 'square ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        square.dataset.r = displayR;
        square.dataset.c = displayC;

        if (sq) {
          square.textContent = PIECE_SYMBOLS[sq.color][sq.piece];
        }

        if (this.selected && this.selected[0] === displayR && this.selected[1] === displayC) {
          square.classList.add('selected');
        }

        if (this.lastMove) {
          if ((this.lastMove.from[0] === displayR && this.lastMove.from[1] === displayC) ||
              (this.lastMove.to[0] === displayR && this.lastMove.to[1] === displayC)) {
            square.classList.add('last-move');
          }
        }

        const isValid = this.validMoves.some(m => m.to[0] === displayR && m.to[1] === displayC);
        if (isValid) {
          if (sq && sq.color !== this.playerColor) {
            square.classList.add('valid-capture');
          } else {
            square.classList.add('valid-move');
          }
        }

        // Check indicator
        if (this.chess.isInCheck(this.chess.turn)) {
          const king = this.chess.findKing(this.chess.turn);
          if (king && king[0] === displayR && king[1] === displayC) {
            square.classList.add('check');
          }
        }

        square.addEventListener('click', () => this.onSquareClick(displayR, displayC));
        this.boardEl.appendChild(square);
      }
    }
  }

  onSquareClick(r, c) {
    if (this.gameOver || this.isComputerTurn) return;

    const sq = this.chess.getSquare(r, c);

    // If clicking a valid move target, execute it
    const move = this.validMoves.find(m => m.to[0] === r && m.to[1] === c);
    if (move && this.selected) {
      this.executeMove(move);
      return;
    }

    // If clicking own piece, select it
    if (sq && sq.color === this.playerColor) {
      this.selected = [r, c];
      this.validMoves = this.chess.getLegalMoves(r, c);
      this.renderBoard();
      return;
    }

    // Deselect
    this.selected = null;
    this.validMoves = [];
    this.renderBoard();
  }

  executeMove(move) {
    this.chess.makeMoveRaw(move);
    this.lastMove = move;
    this.selected = null;
    this.validMoves = [];
    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();

    if (this.checkGameEnd()) return;

    if (this.chess.turn !== this.playerColor) {
      this.isComputerTurn = true;
      setTimeout(() => this.computerMove(), 300);
    }
  }

  computerMove() {
    if (this.gameOver) return;
    const move = this.ai.getBestMove(this.chess);
    if (!move) {
      this.checkGameEnd();
      return;
    }
    this.chess.makeMoveRaw(move);
    this.lastMove = move;
    this.isComputerTurn = false;
    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();
    this.checkGameEnd();
  }

  checkGameEnd() {
    const color = this.chess.turn;
    if (this.chess.isCheckmate(color)) {
      this.gameOver = true;
      const winner = color === 'w' ? 'Black' : 'White';
      this.showEndScreen(`${winner} wins!`, 'Checkmate');
      return true;
    }
    if (this.chess.isStalemate(color) || this.chess.isDraw()) {
      this.gameOver = true;
      this.showEndScreen('Draw!', this.chess.isStalemate(color) ? 'Stalemate' : 'Draw by repetition/insufficient material');
      return true;
    }
    return false;
  }

  resign() {
    if (this.gameOver) return;
    this.gameOver = true;
    const winner = this.playerColor === 'w' ? 'Black' : 'White';
    this.showEndScreen(`${winner} wins!`, 'You resigned');
  }

  showEndScreen(title, message) {
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-message').textContent = message;
    this.showScreen('end-screen');
  }

  updateStatus() {
    const turn = this.chess.turn === 'w' ? 'White' : 'Black';
    let status = `${turn} to move`;
    if (this.chess.isInCheck(this.chess.turn)) {
      status += ' (Check!)';
    }
    this.statusEl.textContent = status;
  }

  updateCaptured() {
    this.capturedWhiteEl.innerHTML = this.chess.captured.w
      .map(p => PIECE_SYMBOLS.b[p])
      .join('');
    this.capturedBlackEl.innerHTML = this.chess.captured.b
      .map(p => PIECE_SYMBOLS.w[p])
      .join('');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new GameController();
});
