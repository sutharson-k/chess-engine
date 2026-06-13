# ♔ Chess Engine

A fully functional chess game with an AI opponent that runs entirely in your browser. No internet required after loading.

## Features

- **Complete Chess Rules** — Castling, en passant, pawn promotion (choose piece), check, checkmate, stalemate, draw by repetition/50-move/insufficient material
- **AI Opponent** — Minimax with alpha-beta pruning, quiescence search, piece-square tables, and opening book
- **Three Difficulty Levels** — Easy (~800 ELO), Medium (~1000 ELO), Hard (~1400 ELO)
- **Move History** — Algebraic notation panel with latest-move highlighting
- **Undo Moves** — Take back your last move (and the computer's response)
- **Draw Offers** — Offer a draw; computer accepts based on material balance
- **Sound Effects** — Move, capture, check, castle, and game-over sounds via Web Audio API
- **Pawn Promotion** — Choose between Queen, Rook, Bishop, or Knight
- **Play as White or Black** — Board flips when playing Black

## Tech Stack

- **Backend:** Node.js + Express (serves static files)
- **Frontend:** Vanilla JavaScript (no frameworks)
- **AI Engine:** Minimax with alpha-beta pruning, quiescence search (6 ply), piece-square tables, move ordering, and opening book

## Quick Start

```bash
git clone https://github.com/sutharson-k/chess-engine.git
cd chess-engine
npm install
npm start
```

Open **http://localhost:3000**

## Project Structure

```
├── server.js           # Express server
├── package.json
├── public/
│   ├── index.html      # Game UI + modals
│   ├── style.css       # Responsive board styling
│   ├── chess.js        # Chess engine (rules, move gen, algebraic notation)
│   ├── ai.js           # AI opponent (minimax + quiescence + opening book)
│   └── game.js         # Game controller (UI, sounds, history, promotion)
└── README.md
```

## How to Play

1. Click **Start Game**
2. Select your color and difficulty
3. Click a piece to select — valid moves are highlighted
4. Click a highlighted square to move
5. Use **Undo** to take back moves, **Draw** to offer a draw, **Resign** to concede

## AI Algorithm

- **Search:** Minimax with alpha-beta pruning + quiescence search for tactical positions
- **Evaluation:** Material + piece-square tables + mobility bonus
- **Opening Book:** 11 common positions for strong early-game play
- **Move Ordering:** Captures and promotions searched first for better pruning
- **Controlled Randomness:** Scales with difficulty for human-like imperfections

## License

MIT
