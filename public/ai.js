class ChessAI {
  constructor(depth = 3) {
    this.maxDepth = depth;
    this.pieceValues = {
      p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000
    };
    // Simple piece-square tables (from white's perspective, flip for black)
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
    // Mobility bonus
    const whiteMoves = game.getAllLegalMoves('w').length;
    const blackMoves = game.getAllLegalMoves('b').length;
    score += (whiteMoves - blackMoves) * 5;

    return game.turn === 'w' ? score : -score;
  }

  getBestMove(game) {
    const moves = game.getAllLegalMoves(game.turn);
    if (moves.length === 0) return null;

    // Add some randomness for ~1000 ELO feel
    const randomFactor = 0.15;

    let bestMove = null;
    let bestScore = -Infinity;
    const color = game.turn;

    // Shuffle moves for variety
    for (let i = moves.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [moves[i], moves[j]] = [moves[j], moves[i]];
    }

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
    if (depth === 0) return this.evaluate(game);

    const moves = game.getAllLegalMoves(game.turn);
    if (moves.length === 0) {
      if (game.isInCheck(game.turn)) {
        return game.turn === aiColor ? -100000 + (this.maxDepth - depth) : 100000 - (this.maxDepth - depth);
      }
      return 0; // Stalemate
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
