const PIECE_SYMBOLS = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
};

const PIECE_NAMES = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' };

class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  play(type) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    switch (type) {
      case 'move':
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'capture':
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.setValueAtTime(600, now + 0.05);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case 'check':
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.setValueAtTime(600, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      case 'castle':
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.setValueAtTime(700, now + 0.06);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case 'gameover':
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.setValueAtTime(300, now + 0.2);
        osc.frequency.setValueAtTime(200, now + 0.4);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
        break;
    }
  }
}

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
    this.moveHistory = [];
    this.moveNotations = [];
    this.pendingPromotion = null;
    this.sound = new SoundManager();
    this.undoStack = [];

    this.boardEl = document.getElementById('board');
    this.statusEl = document.getElementById('status');
    this.capturedWhiteEl = document.getElementById('captured-white');
    this.capturedBlackEl = document.getElementById('captured-black');
    this.moveListEl = document.getElementById('move-list');

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('start-btn').addEventListener('click', () => this.startGame());
    document.getElementById('white-btn').addEventListener('click', () => this.setColor('w'));
    document.getElementById('black-btn').addEventListener('click', () => this.setColor('b'));
    document.getElementById('resign-btn').addEventListener('click', () => this.resign());
    document.getElementById('undo-btn').addEventListener('click', () => this.undoMove());
    document.getElementById('draw-btn').addEventListener('click', () => this.offerDraw());
    document.getElementById('new-game-btn').addEventListener('click', () => this.showStartScreen());
    document.getElementById('play-again-btn').addEventListener('click', () => this.showStartScreen());
    document.getElementById('draw-accept').addEventListener('click', () => this.acceptDraw());
    document.getElementById('draw-decline').addEventListener('click', () => this.closeModal('draw-modal'));

    document.querySelectorAll('.promotion-choice').forEach?.(el => {
      el.addEventListener('click', () => {});
    });

    document.getElementById('promotion-choices').addEventListener('click', (e) => {
      const choice = e.target.closest('.promotion-choice');
      if (!choice) return;
      const piece = choice.dataset.piece;
      if (piece && this.pendingPromotion) {
        this.completePromotion(piece);
      }
    });
  }

  setColor(color) {
    this.playerColor = color;
    document.getElementById('white-btn').classList.toggle('active', color === 'w');
    document.getElementById('black-btn').classList.toggle('active', color === 'b');
  }

  startGame() {
    this.sound.init();
    const depth = parseInt(document.getElementById('difficulty').value);
    this.ai = new ChessAI(depth);
    this.chess.reset();
    this.selected = null;
    this.validMoves = [];
    this.lastMove = null;
    this.isComputerTurn = false;
    this.gameOver = false;
    this.moveNotations = [];
    this.undoStack = [];
    this.pendingPromotion = null;

    const isFlipped = this.playerColor === 'b';
    document.getElementById('top-avatar').textContent = isFlipped ? '⚪' : '⚫';
    document.getElementById('top-name').textContent = isFlipped ? 'You' : 'Computer';
    document.getElementById('bottom-avatar').textContent = isFlipped ? '⚫' : '⚪';
    document.getElementById('bottom-name').textContent = isFlipped ? 'Computer' : 'You';

    this.showScreen('game-screen');
    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();
    this.renderMoveHistory();
    this.updateUndoButton();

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
    if (this.gameOver || this.isComputerTurn || this.pendingPromotion) return;

    const sq = this.chess.getSquare(r, c);
    const move = this.validMoves.find(m => m.to[0] === r && m.to[1] === c);

    if (move && this.selected) {
      if (move.piece === 'p' && this.isPromotionMove(move)) {
        this.showPromotionDialog(move);
        return;
      }
      this.executeMove(move);
      return;
    }

    if (sq && sq.color === this.playerColor) {
      this.selected = [r, c];
      this.validMoves = this.chess.getLegalMoves(r, c);
      this.renderBoard();
      return;
    }

    this.selected = null;
    this.validMoves = [];
    this.renderBoard();
  }

  isPromotionMove(move) {
    if (move.piece !== 'p') return false;
    const promoRow = this.playerColor === 'w' ? 0 : 7;
    return move.to[0] === promoRow;
  }

  showPromotionDialog(move) {
    this.pendingPromotion = move;
    const color = move.color;
    const choices = document.getElementById('promotion-choices');
    choices.innerHTML = '';
    for (const piece of ['q', 'r', 'b', 'n']) {
      const btn = document.createElement('div');
      btn.className = 'promotion-choice';
      btn.dataset.piece = piece;
      btn.textContent = PIECE_SYMBOLS[color][piece];
      choices.appendChild(btn);
    }
    document.getElementById('promotion-modal').classList.add('active');
  }

  completePromotion(piece) {
    if (!this.pendingPromotion) return;
    const move = { ...this.pendingPromotion, special: { promotion: piece } };
    this.pendingPromotion = null;
    document.getElementById('promotion-modal').classList.remove('active');
    this.executeMove(move);
  }

  executeMove(move) {
    const notation = this.chess.toAlgebraic(move);
    this.chess.history.push(this.chess.serialize());
    this.chess.makeMoveRaw(move);
    this.chess.recordPosition();
    this.lastMove = move;
    this.selected = null;
    this.validMoves = [];

    this.undoStack.push({ fen: this.chess.serialize(), notation: null });

    this.playMoveSound(move);
    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();
    this.updateUndoButton();

    if (this.checkGameEnd()) return;

    if (this.chess.turn !== this.playerColor) {
      this.isComputerTurn = true;
      setTimeout(() => this.computerMove(), 300);
    }
  }

  playMoveSound(move) {
    if (move.special?.castling) {
      this.sound.play('castle');
    } else if (move.capture) {
      this.sound.play('capture');
    } else {
      this.sound.play('move');
    }

    const test = this.chess.clone();
    if (this.chess.isInCheck(this.chess.turn)) {
      setTimeout(() => this.sound.play('check'), 150);
    }
  }

  computerMove() {
    if (this.gameOver) return;
    const move = this.ai.getBestMove(this.chess);
    if (!move) {
      this.checkGameEnd();
      return;
    }

    const notation = this.chess.toAlgebraic(move);
    this.chess.history.push(this.chess.serialize());
    this.chess.makeMoveRaw(move);
    this.chess.recordPosition();
    this.lastMove = move;
    this.isComputerTurn = false;

    this.moveNotations.push({ white: null, black: null });
    const moveNum = this.moveNotations.length;
    const isWhiteTurnBefore = move.color === 'w';
    if (isWhiteTurnBefore) {
      this.moveNotations[moveNum - 1].white = notation;
    } else {
      if (!this.moveNotations[moveNum - 1]) {
        this.moveNotations.push({ white: null, black: null });
      }
      this.moveNotations[this.moveNotations.length - 1].black = notation;
    }

    this.playMoveSound(move);
    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();
    this.renderMoveHistory();
    this.updateUndoButton();
    this.checkGameEnd();
  }

  checkGameEnd() {
    const color = this.chess.turn;
    if (this.chess.isCheckmate(color)) {
      this.gameOver = true;
      const winner = color === 'w' ? 'Black' : 'White';
      this.sound.play('gameover');
      this.showEndScreen(`${winner} wins!`, 'Checkmate');
      return true;
    }
    if (this.chess.isStalemate(color)) {
      this.gameOver = true;
      this.sound.play('gameover');
      this.showEndScreen('Draw!', 'Stalemate');
      return true;
    }
    if (this.chess.isDraw()) {
      this.gameOver = true;
      this.sound.play('gameover');
      this.showEndScreen('Draw!', this.chess.halfMoves >= 100 ? '50-move rule' : 'Insufficient material / repetition');
      return true;
    }
    return false;
  }

  undoMove() {
    if (this.gameOver || this.isComputerTurn || this.chess.history.length < 2) return;

    if (this.playerColor === 'w') {
      this.chess.undo();
      this.chess.undo();
    } else {
      this.chess.undo();
      if (this.chess.history.length > 0 && this.chess.turn !== this.playerColor) {
        this.chess.undo();
      }
    }

    this.selected = null;
    this.validMoves = [];
    this.lastMove = null;

    if (this.moveNotations.length > 0) {
      const last = this.moveNotations[this.moveNotations.length - 1];
      if (last.black) {
        last.black = null;
      } else {
        this.moveNotations.pop();
      }
    }

    this.renderBoard();
    this.updateStatus();
    this.updateCaptured();
    this.renderMoveHistory();
    this.updateUndoButton();
  }

  updateUndoButton() {
    const btn = document.getElementById('undo-btn');
    btn.disabled = this.gameOver || this.isComputerTurn || this.chess.history.length < 2;
  }

  offerDraw() {
    if (this.gameOver || this.isComputerTurn) return;
    const score = Math.abs(this.chess.materialScore());
    const hasQueen = this.chess.board.some(r => r.some(sq => sq && sq.piece === 'q'));
    const drawChance = hasQueen ? (score < 200 ? 0.5 : 0.1) : (score < 100 ? 0.7 : 0.2);

    if (Math.random() < drawChance) {
      this.gameOver = true;
      this.sound.play('gameover');
      this.showEndScreen('Draw!', 'Computer accepted the draw');
    } else {
      this.statusEl.textContent = `${this.chess.turn === 'w' ? 'White' : 'Black'} to move — Draw declined`;
      setTimeout(() => this.updateStatus(), 2000);
    }
  }

  acceptDraw() {
    this.gameOver = true;
    this.closeModal('draw-modal');
    this.sound.play('gameover');
    this.showEndScreen('Draw!', 'Draw agreed');
  }

  closeModal(id) {
    document.getElementById(id).classList.remove('active');
  }

  resign() {
    if (this.gameOver) return;
    this.gameOver = true;
    const winner = this.playerColor === 'w' ? 'Black' : 'White';
    this.sound.play('gameover');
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
      status += ' — Check!';
    }
    this.statusEl.textContent = status;
  }

  updateCaptured() {
    const pieceOrder = { q: 0, r: 1, b: 2, n: 3, p: 4 };
    this.capturedWhiteEl.innerHTML = this.chess.captured.w
      .sort((a, b) => (pieceOrder[a] || 0) - (pieceOrder[b] || 0))
      .map(p => PIECE_SYMBOLS.b[p])
      .join('');
    this.capturedBlackEl.innerHTML = this.chess.captured.b
      .sort((a, b) => (pieceOrder[a] || 0) - (pieceOrder[b] || 0))
      .map(p => PIECE_SYMBOLS.w[p])
      .join('');
  }

  renderMoveHistory() {
    this.moveListEl.innerHTML = '';
    const moveNum = Math.ceil(this.moveNotations.length);
    let lastMoveIndex = -1;

    for (let i = 0; i < this.moveNotations.length; i++) {
      const entry = this.moveNotations[i];
      const row = document.createElement('div');
      row.className = 'move-row';

      const num = document.createElement('span');
      num.className = 'move-num';
      num.textContent = `${i + 1}.`;
      row.appendChild(num);

      const wSpan = document.createElement('span');
      wSpan.className = 'move-white';
      wSpan.textContent = entry.white || '';
      if (entry.white && i === this.moveNotations.length - 1 && !entry.black) {
        wSpan.classList.add('latest');
        lastMoveIndex = i;
      }
      row.appendChild(wSpan);

      const bSpan = document.createElement('span');
      bSpan.className = 'move-black';
      bSpan.textContent = entry.black || '';
      if (entry.black && i === this.moveNotations.length - 1) {
        bSpan.classList.add('latest');
        lastMoveIndex = i;
      }
      row.appendChild(bSpan);

      this.moveListEl.appendChild(row);
    }

    if (this.moveListEl.children.length > 0) {
      this.moveListEl.scrollTop = this.moveListEl.scrollHeight;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new GameController();
});
