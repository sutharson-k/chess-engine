class Chess {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = this.createBoard();
    this.turn = 'w';
    this.castling = { w: { k: true, q: true }, b: { k: true, q: true } };
    this.enPassant = null;
    this.halfMoves = 0;
    this.fullMoves = 1;
    this.history = [];
    this.captured = { w: [], b: [] };
    this.positionHistory = [];
    this.recordPosition();
  }

  createBoard() {
    const backRank = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    const board = [];
    for (let r = 0; r < 8; r++) {
      const row = [];
      for (let c = 0; c < 8; c++) {
        if (r === 0) row.push({ piece: backRank[c], color: 'b' });
        else if (r === 1) row.push({ piece: 'p', color: 'b' });
        else if (r === 6) row.push({ piece: 'p', color: 'w' });
        else if (r === 7) row.push({ piece: backRank[c], color: 'w' });
        else row.push(null);
      }
      board.push(row);
    }
    return board;
  }

  clone() {
    const c = new Chess();
    c.board = this.board.map(r => r.map(sq => sq ? { ...sq } : null));
    c.turn = this.turn;
    c.castling = JSON.parse(JSON.stringify(this.castling));
    c.enPassant = this.enPassant ? [...this.enPassant] : null;
    c.halfMoves = this.halfMoves;
    c.fullMoves = this.fullMoves;
    c.captured = { w: [...this.captured.w], b: [...this.captured.b] };
    c.positionHistory = [...this.positionHistory];
    return c;
  }

  inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  getSquare(r, c) {
    if (!this.inBounds(r, c)) return null;
    return this.board[r][c];
  }

  findKing(color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = this.board[r][c];
        if (sq && sq.piece === 'k' && sq.color === color) return [r, c];
      }
    }
    return null;
  }

  isAttacked(r, c, byColor) {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = this.board[row][col];
        if (!sq || sq.color !== byColor) continue;
        if (this.canAttack(row, col, r, c)) return true;
      }
    }
    return false;
  }

  canAttack(fromR, fromC, toR, toC) {
    const piece = this.board[fromR][fromC].piece;
    const dr = toR - fromR;
    const dc = toC - fromC;

    switch (piece) {
      case 'p': {
        const dir = this.board[fromR][fromC].color === 'w' ? -1 : 1;
        return dr === dir && Math.abs(dc) === 1;
      }
      case 'n':
        return Math.abs(dr) === 2 && Math.abs(dc) === 1 || Math.abs(dr) === 1 && Math.abs(dc) === 2;
      case 'b':
        return Math.abs(dr) === Math.abs(dc) && this.clearPath(fromR, fromC, toR, toC);
      case 'r':
        return (dr === 0 || dc === 0) && this.clearPath(fromR, fromC, toR, toC);
      case 'q':
        return (Math.abs(dr) === Math.abs(dc) || dr === 0 || dc === 0) && this.clearPath(fromR, fromC, toR, toC);
      case 'k':
        return Math.abs(dr) <= 1 && Math.abs(dc) <= 1;
    }
    return false;
  }

  clearPath(r1, c1, r2, c2) {
    const dr = Math.sign(r2 - r1);
    const dc = Math.sign(c2 - c1);
    let r = r1 + dr, c = c1 + dc;
    while (r !== r2 || c !== c2) {
      if (this.board[r][c]) return false;
      r += dr;
      c += dc;
    }
    return true;
  }

  isInCheck(color) {
    const king = this.findKing(color);
    if (!king) return false;
    return this.isAttacked(king[0], king[1], color === 'w' ? 'b' : 'w');
  }

  getLegalMoves(r, c) {
    const sq = this.board[r][c];
    if (!sq || sq.color !== this.turn) return [];
    const moves = [];
    const pseudo = this.getPseudoMoves(r, c);
    for (const m of pseudo) {
      const test = this.clone();
      test.makeMoveRaw(m);
      if (!test.isInCheck(sq.color)) moves.push(m);
    }
    return moves;
  }

  getPseudoMoves(r, c) {
    const sq = this.board[r][c];
    if (!sq) return [];
    const moves = [];
    const color = sq.color;
    const piece = sq.piece;

    const add = (toR, toC, special = null) => {
      if (!this.inBounds(toR, toC)) return;
      const target = this.board[toR][toC];
      if (!target || target.color !== color) {
        moves.push({ from: [r, c], to: [toR, toC], piece, color, capture: target ? target.piece : null, special });
      }
    };

    if (piece === 'p') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const promoRow = color === 'w' ? 0 : 7;

      if (this.inBounds(r + dir, c) && !this.board[r + dir][c]) {
        const promo = r + dir === promoRow;
        add(r + dir, c, promo ? { promotion: 'q' } : null);
        if (r === startRow && !this.board[r + 2 * dir][c]) {
          add(r + 2 * dir, c, { doublePush: true });
        }
      }
      for (const dc of [-1, 1]) {
        const tc = c + dc;
        if (!this.inBounds(r + dir, tc)) continue;
        const target = this.board[r + dir][tc];
        if (target && target.color !== color) {
          const promo = r + dir === promoRow;
          add(r + dir, tc, promo ? { promotion: 'q' } : null);
        }
        if (this.enPassant && this.enPassant[0] === r + dir && this.enPassant[1] === tc) {
          moves.push({ from: [r, c], to: [r + dir, tc], piece, color, capture: 'p', special: { enPassant: true } });
        }
      }
    } else if (piece === 'n') {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        add(r + dr, c + dc);
      }
    } else if (piece === 'b' || piece === 'r' || piece === 'q') {
      const dirs = piece === 'b' ? [[-1,-1],[-1,1],[1,-1],[1,1]] :
                   piece === 'r' ? [[-1,0],[1,0],[0,-1],[0,1]] :
                   [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
      for (const [dr, dc] of dirs) {
        let tr = r + dr, tc = c + dc;
        while (this.inBounds(tr, tc)) {
          const target = this.board[tr][tc];
          if (!target) {
            moves.push({ from: [r, c], to: [tr, tc], piece, color, capture: null });
          } else {
            if (target.color !== color) {
              moves.push({ from: [r, c], to: [tr, tc], piece, color, capture: target.piece });
            }
            break;
          }
          tr += dr;
          tc += dc;
        }
      }
    } else if (piece === 'k') {
      for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
        add(r + dr, c + dc);
      }
      if (!this.isInCheck(color)) {
        const row = color === 'w' ? 7 : 0;
        if (this.castling[color].k && this.board[row][5] === null && this.board[row][6] === null &&
            !this.isAttacked(row, 5, color === 'w' ? 'b' : 'w') && !this.isAttacked(row, 6, color === 'w' ? 'b' : 'w')) {
          moves.push({ from: [r, c], to: [row, 6], piece, color, capture: null, special: { castling: 'k' } });
        }
        if (this.castling[color].q && this.board[row][3] === null && this.board[row][2] === null && this.board[row][1] === null &&
            !this.isAttacked(row, 3, color === 'w' ? 'b' : 'w') && !this.isAttacked(row, 2, color === 'w' ? 'b' : 'w')) {
          moves.push({ from: [r, c], to: [row, 2], piece, color, capture: null, special: { castling: 'q' } });
        }
      }
    }
    return moves;
  }

  makeMoveRaw(move) {
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const piece = this.board[fr][fc];
    if (!piece) return false;

    if (move.capture) {
      this.captured[piece.color].push(move.capture);
    }

    this.board[tr][tc] = piece;
    this.board[fr][fc] = null;

    if (move.special) {
      if (move.special.promotion) {
        piece.piece = move.special.promotion;
      }
      if (move.special.enPassant) {
        const capR = piece.color === 'w' ? tr + 1 : tr - 1;
        this.captured[piece.color].push(this.board[capR][tc].piece);
        this.board[capR][tc] = null;
      }
      if (move.special.castling) {
        const row = piece.color === 'w' ? 7 : 0;
        if (move.special.castling === 'k') {
          this.board[row][5] = this.board[row][7];
          this.board[row][7] = null;
        } else {
          this.board[row][3] = this.board[row][0];
          this.board[row][0] = null;
        }
      }
      if (move.special.doublePush) {
        this.enPassant = [piece.color === 'w' ? tr + 1 : tr - 1, tc];
      } else {
        this.enPassant = null;
      }
    } else {
      this.enPassant = null;
    }

    if (piece.piece === 'k') {
      this.castling[piece.color].k = false;
      this.castling[piece.color].q = false;
    }
    if (piece.piece === 'r') {
      const row = piece.color === 'w' ? 7 : 0;
      if (fr === row && fc === 0) this.castling[piece.color].q = false;
      if (fr === row && fc === 7) this.castling[piece.color].k = false;
    }

    this.turn = this.turn === 'w' ? 'b' : 'w';
    this.halfMoves++;
    if (this.turn === 'w') this.fullMoves++;
    return true;
  }

  makeMove(move) {
    const legal = this.getLegalMoves(move.from[0], move.from[1]);
    const found = legal.find(m => m.to[0] === move.to[0] && m.to[1] === move.to[1]);
    if (!found) return false;
    this.history.push(this.serialize());
    this.makeMoveRaw(found);
    this.recordPosition();
    return true;
  }

  recordPosition() {
    this.positionHistory.push(this.toFEN());
  }

  getAllLegalMoves(color) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = this.board[r][c];
        if (sq && sq.color === color) {
          moves.push(...this.getLegalMoves(r, c));
        }
      }
    }
    return moves;
  }

  isCheckmate(color) {
    return this.isInCheck(color) && this.getAllLegalMoves(color).length === 0;
  }

  isStalemate(color) {
    return !this.isInCheck(color) && this.getAllLegalMoves(color).length === 0;
  }

  isDraw() {
    if (this.halfMoves >= 100) return true;
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = this.board[r][c];
        if (sq) pieces.push(sq.piece);
      }
    }
    if (pieces.length === 2) return true;
    if (pieces.length === 3 && (pieces.includes('b') || pieces.includes('n'))) return true;
    if (this.isThreefoldRepetition()) return true;
    return false;
  }

  isThreefoldRepetition() {
    const currentFEN = this.toFEN();
    let count = 0;
    for (const pos of this.positionHistory) {
      if (pos === currentFEN) {
        count++;
        if (count >= 3) return true;
      }
    }
    return false;
  }

  toAlgebraic(move) {
    if (move.special && move.special.castling) {
      return move.special.castling === 'k' ? 'O-O' : 'O-O-O';
    }

    const files = 'abcdefgh';
    const ranks = '87654321';
    const pieceNames = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: '' };
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    let notation = '';

    if (move.piece !== 'p') {
      notation += pieceNames[move.piece];
      const allMoves = this.getAllLegalMoves(move.color);
      const disambig = allMoves.filter(m =>
        m.piece === move.piece &&
        m.to[0] === tr && m.to[1] === tc &&
        (m.from[0] !== fr || m.from[1] !== fc)
      );
      if (disambig.length > 0) {
        const sameFile = disambig.some(m => m.from[1] === fc);
        const sameRank = disambig.some(m => m.from[0] === fr);
        if (!sameFile) {
          notation += files[fc];
        } else if (!sameRank) {
          notation += ranks[fr];
        } else {
          notation += files[fc] + ranks[fr];
        }
      }
    } else if (move.capture) {
      notation += files[fc];
    }

    if (move.capture) {
      notation += 'x';
    }

    notation += files[tc] + ranks[tr];

    if (move.special && move.special.promotion) {
      notation += '=' + pieceNames[move.special.promotion];
    }

    const test = this.clone();
    test.makeMoveRaw(move);
    const opp = move.color === 'w' ? 'b' : 'w';
    if (test.isCheckmate(opp)) {
      notation += '#';
    } else if (test.isInCheck(opp)) {
      notation += '+';
    }

    return notation;
  }

  serialize() {
    return JSON.stringify({
      board: this.board,
      turn: this.turn,
      castling: this.castling,
      enPassant: this.enPassant,
      halfMoves: this.halfMoves,
      fullMoves: this.fullMoves,
      captured: this.captured,
      positionHistory: this.positionHistory
    });
  }

  deserialize(data) {
    const d = JSON.parse(data);
    this.board = d.board;
    this.turn = d.turn;
    this.castling = d.castling;
    this.enPassant = d.enPassant;
    this.halfMoves = d.halfMoves;
    this.fullMoves = d.fullMoves;
    this.captured = d.captured;
    this.positionHistory = d.positionHistory || [];
  }

  undo() {
    if (this.history.length === 0) return false;
    this.deserialize(this.history.pop());
    return true;
  }

  toFEN() {
    let fen = '';
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      for (let c = 0; c < 8; c++) {
        const sq = this.board[r][c];
        if (!sq) {
          empty++;
        } else {
          if (empty > 0) { fen += empty; empty = 0; }
          fen += sq.color === 'w' ? sq.piece.toUpperCase() : sq.piece;
        }
      }
      if (empty > 0) fen += empty;
      if (r < 7) fen += '/';
    }
    return fen;
  }

  materialScore() {
    const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = this.board[r][c];
        if (!sq) continue;
        const v = values[sq.piece] || 0;
        score += sq.color === 'w' ? v : -v;
      }
    }
    return score;
  }
}

if (typeof module !== 'undefined') module.exports = Chess;
