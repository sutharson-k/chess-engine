# ♔ Offline Chess

A fully functional chess game you can play against the computer in your browser. No internet connection required after loading — the AI runs entirely in your browser using a fast minimax algorithm.

![Chess Screenshot](screenshot.png)

## Features

- **Complete Chess Rules** — All piece movements, castling, en passant, pawn promotion (auto-queen), check, checkmate, stalemate, and draw detection
- **Offline AI Opponent** — No external APIs or internet needed. The computer opponent uses a minimax algorithm with alpha-beta pruning and piece-square tables
- **Three Difficulty Levels**
  - Easy (~800 ELO) — depth 2 search
  - Medium (~1000 ELO) — depth 3 search  
  - Hard (~1200 ELO) — depth 4 search
- **Play as White or Black** — Choose your side; board flips when playing Black
- **Visual Game Board** — Clean, responsive design with move highlights, check indicators, captured pieces display, and last-move tracking
- **Game Status** — Real-time turn indicator, check warnings, and end-game results

## Tech Stack

- **Backend:** Node.js + Express (serves static files)
- **Frontend:** Vanilla JavaScript (no frameworks)
- **AI Engine:** Minimax with alpha-beta pruning, piece-square tables, and controlled randomness for human-like ~1000 ELO play

## Project Structure

```
.
├── server.js           # Express server
├── package.json        # Dependencies
├── public/
│   ├── index.html      # Game UI
│   ├── style.css       # Board styling & responsive design
│   ├── chess.js        # Chess engine (rules, move generation, validation)
│   ├── ai.js           # Computer opponent (minimax + evaluation)
│   └── game.js         # Game controller (UI interaction, flow)
└── README.md
```

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)

### Install & Run

```bash
# Clone the repository
git clone https://github.com/sutharson-k/chess-engine.git
cd chess-engine

# Install dependencies
npm install

# Start the server
npm start
```

Open your browser and navigate to: **http://localhost:3000**

## How to Play

1. Click **Start Game** on the welcome screen
2. Select your color (White or Black) and difficulty level
3. Click a piece to select it — valid moves will be highlighted
4. Click a highlighted square to move
5. The computer responds automatically
6. Game ends on checkmate, stalemate, or draw

## AI Algorithm

The computer opponent uses a **minimax search with alpha-beta pruning**:

- **Evaluation Function:** Material balance (pawn=100, knight=320, bishop=330, rook=500, queen=900) plus piece-square tables for positional awareness
- **Search Depth:** Configurable 2-4 ply depending on difficulty
- **Controlled Randomness:** Small random adjustments to move selection create human-like imperfections at lower depths (~1000 ELO feel)
- **No Neural Networks:** Pure algorithmic play — works 100% offline

## Browser Compatibility

Works in all modern browsers:
- Chrome / Edge
- Firefox
- Safari

## License

MIT License

## Contributing

Feel free to fork and improve! Some ideas:
- Add move history / PGN export
- Implement undo/redo
- Add sound effects
- Support under-promotion (knight, rook, bishop)
- Add opening book for stronger early game
