# Chess Engine

A chess game engine with a simple UI and fast algorithm opponent.

## Features

- Basic chess game logic
- Simple text-based UI
- Fast algorithm opponent (not AI)
- Choose to play as White or Black

## Usage

```bash
cargo run
```

## Game Flow

1. Start the game
2. Choose to play as White or Black
3. Make moves (enter coordinates like "e2e4")
4. Opponent responds with fast algorithm moves
5. Game continues until checkmate or draw

## Algorithm

The opponent uses a simple fast algorithm:
- Evaluates all possible moves
- Selects the move with highest material gain
- No deep search or AI - just fast evaluation

## License

MIT License - see LICENSE file for details.