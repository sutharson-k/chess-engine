class ChessAI {
  constructor(depth = 3) {
    this.maxDepth = depth;
    this.pieceValues = {
      p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000
    };
    this.pst = {
      p: [
        [0,  0,  0,  0,  0,  0,  0,  0],
        [50, 50, 50, 50, 50, 50, 50, 50],
        [10, 10, 20, 30, 30, 20, 10, 10],
        [5,  5, 10, 25, 25, 10,  5,  5],
        [0,  0,  0, 20, 20,  0,  0,  0],
        [5, -5,-10,  0,  0,-10, -5,  5],
        [5, 10, 10,-20,-20, 10, 10,  5],
        [0,  0,  0,  0,  0,  0,  0,  0]
      ],
      n: [
        [-50,-40,-30,-30,-30,-30,-40,-50],
        [-40,-20,  0,  0,  0,  0,-20,-40],
        [-30,  0, 10, 15, 15, 10,  0,-30],
        [-30,  5, 15, 20, 20, 15,  5,-30],
        [-30,  0, 15, 20, 20, 15,  0,-30],
        [-30,  5, 10, 15, 15, 10,  5,-30],
        [-40,-20,  0,  5,  5,  0,-20,-40],
        [-50,-40,-30,-30,-30,-30,-40,-50]
      ],
      b: [
        [-20,-10,-10,-10,-10,-10,-10,-20],
        [-10,  0,  0,  0,  0,  0,  0,-10],
        [-10,  0, 10, 10, 10, 10,  0,-10],
        [-10,  5,  5, 10, 10,  5,  5,-10],
        [-10,  0,  5, 10, 10,  5,  0,-10],
        [-10, 10, 10, 10, 10, 10, 10,-10],
        [-10,  5,  0,  0,  0,  0,  5,-10],
        [-20,-10,-10,-10,-10,-10,-10,-20]
      ],
      r: [
        [0,  0,  0,  0,  0,  0,  0,  0],
        [5, 10, 10, 10, 10, 10, 10,  5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [0,  0,  0,  5,  5,  0,  0,  0]
      ],
      q: [
        [-20,-10,-10, -5, -5,-10,-10,-20],
        [-10,  0,  0,  0,  0,  0,  0,-10],
        [-10,  0,  5,  5,  5,  5,  0,-10],
        [-5,  0,  5,  5,  5,  5,  0, -5],
        [0,  0,  5,  5,  5,  5,  0, -5],
        [-10,  5,  5,  5,  5,  5,  0,-10],
        [-10,  0,  5,  0,  0,  0,  0,-10],
        [-20,-10,-10, -5, -5,-10,-10,-20]
      ],
      k: [
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-20,-30,-30,-40,-40,-30,-30,-20],
        [-10,-20,-20,-20,-20,-20,-20,-10],
        [20, 20,  0,  0,  0,  0, 20, 20],
        [20, 30, 10,  0,  0, 10, 30, 20]
      ]
    };

    this.openingBook = this.buildOpeningBook();
  }

  buildOpeningBook() {
    const book = new Map();
    const startFEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
    book.set(startFEN, ['e2e4', 'd2d4', 'c2c4', 'g1f3']);
    book.set('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR', ['e7e5', 'c7c5', 'e7e6', 'c7c6']);
    book.set('rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR', ['d7d5', 'g8f6', 'e7e6']);
    book.set('rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR', ['e7e5', 'g8f6', 'c7c5']);
    book.set('rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R', ['d7d5', 'g8f6', 'e7e5']);
    book.set('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR', ['b1c3', 'g1f3', 'f2f4']);
    book.set('rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R', ['b8c6', 'd7d6', 'e7e6']);
    book.set('rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR', ['d2d4', 'g1f3', 'b1c3']);
    book.set('rnbqkbnr/pppp1ppp/4p3/8/4P3/5N2/PPPP1PPP/RNBQKB1R', ['d7d5', 'b8c6', 'f8b4']);
    book.set('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR', ['e4d5', 'b1c3', 'e4e5']);
    book.set('rnbqkbnr/ppp1pppp/8/3p4/4P3/5N2/PPPP1PPP/RNBQKB1R', ['e4d5', 'd2d4', 'b1c3']);
    return book;
  }

  evaluate(game) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = game.board[r][c];
        if (!sq) continue;
        const val = this.pieceValues[sq.piece];
        let pstVal = 0;
        if (this.pst[sq.piece]) {
          const table = this.pst[sq.piece];
          pstVal = sq.color === 'w' ? table[r][c] : table[7 - r][c];
        }
        const total = val + pstVal;
        score += sq.color === 'w' ? total : -total;
      }
    }
    const whiteMoves = game.getAllLegalMoves('w').length;
    const blackMoves = game.getAllLegalMoves('b').length;
    score += (whiteMoves - blackMoves) * 5;
    return game.turn === 'w' ? score : -score;
  }

  quiescence(game, alpha, beta, isMaximizing, aiColor, depth = 0) {
    const standPat = this.evaluate(game);
    if (depth > 6) return standPat;

    if (isMaximizing) {
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;
    } else {
      if (standPat <= alpha) return alpha;
      if (standPat < beta) beta = standPat;
    }

    const moves = game.getAllLegalMoves(game.turn);
    const captures = moves.filter(m => m.capture);
    captures.sort((a, b) => (this.pieceValues[b.capture] || 0) - (this.pieceValues[a.capture] || 0));

    if (isMaximizing) {
      for (const move of captures) {
        const test = game.clone();
        test.makeMoveRaw(move);
        const score = this.quiescence(test, alpha, beta, false, aiColor, depth + 1);
        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
      }
      return alpha;
    } else {
      for (const move of captures) {
        const test = game.clone();
        test.makeMoveRaw(move);
        const score = this.quiescence(test, alpha, beta, true, aiColor, depth + 1);
        if (score <= alpha) return alpha;
        if (score < beta) beta = score;
      }
      return beta;
    }
  }

  getBestMove(game) {
    const fenKey = game.toFEN().split(' ').slice(0, 4).join(' ');
    const bookMove = this.openingBook.get(fenKey);
    if (bookMove) {
      const moveStr = bookMove[Math.floor(Math.random() * bookMove.length)];
      const fromC = moveStr.charCodeAt(0) - 97;
      const fromR = 8 - parseInt(moveStr[1]);
      const toC = moveStr.charCodeAt(2) - 97;
      const toR = 8 - parseInt(moveStr[3]);
      const legal = game.getAllLegalMoves(game.turn);
      const found = legal.find(m =>
        m.from[0] === fromR && m.from[1] === fromC &&
        m.to[0] === toR && m.to[1] === toC
      );
      if (found) return found;
    }

    const moves = game.getAllLegalMoves(game.turn);
    if (moves.length === 0) return null;

    const randomFactor = this.maxDepth <= 2 ? 0.2 : this.maxDepth <= 3 ? 0.1 : 0.04;
    let bestMove = null;
    let bestScore = -Infinity;
    const color = game.turn;

    for (let i = moves.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [moves[i], moves[j]] = [moves[j], moves[i]];
    }

    moves.sort((a, b) => {
      let sa = 0, sb = 0;
      if (a.capture) sa += (this.pieceValues[a.capture] || 0) * 10 - (this.pieceValues[a.piece] || 0);
      if (b.capture) sb += (this.pieceValues[b.capture] || 0) * 10 - (this.pieceValues[b.piece] || 0);
      if (a.special?.promotion) sa += 800;
      if (b.special?.promotion) sb += 800;
      return sb - sa;
    });

    for (const move of moves) {
      const test = game.clone();
      test.makeMoveRaw(move);
      const score = this.minimax(test, this.maxDepth - 1, -Infinity, Infinity, false, color);
      const adjustedScore = score + (Math.random() * 50 - 25) * randomFactor;
      if (adjustedScore > bestScore) {
        bestScore = adjustedScore;
        bestMove = move;
      }
    }
    return bestMove;
  }

  minimax(game, depth, alpha, beta, isMaximizing, aiColor) {
    if (depth === 0) {
      return this.quiescence(game, alpha, beta, isMaximizing, aiColor);
    }

    const moves = game.getAllLegalMoves(game.turn);
    if (moves.length === 0) {
      if (game.isInCheck(game.turn)) {
        return game.turn === aiColor ? -100000 + (this.maxDepth - depth) : 100000 - (this.maxDepth - depth);
      }
      return 0;
    }

    if (game.isDraw()) return 0;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of moves) {
        const test = game.clone();
        test.makeMoveRaw(move);
        const eval_ = this.minimax(test, depth - 1, alpha, beta, false, aiColor);
        maxEval = Math.max(maxEval, eval_);
        alpha = Math.max(alpha, eval_);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of moves) {
        const test = game.clone();
        test.makeMoveRaw(move);
        const eval_ = this.minimax(test, depth - 1, alpha, beta, true, aiColor);
        minEval = Math.min(minEval, eval_);
        beta = Math.min(beta, eval_);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }
}

if (typeof module !== 'undefined') module.exports = ChessAI;
