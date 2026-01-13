const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let games = {};

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function isSolved(board) {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board[i][j] !== ((i * 4 + j + 1) % 16)) return false;
    }
  }
  return true;
}

function findZero(board) {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board[i][j] === 0) return [i, j];
    }
  }
}

app.get('/start', (req, res) => {
  const { user } = req.query;
  let tiles = Array.from({ length: 16 }, (_, i) => i + 1);
  tiles[15] = 0; // Empty tile (16 position)
  shuffle(tiles);
  const board = [
    tiles.slice(0,4), 
    tiles.slice(4,8), 
    tiles.slice(8,12), 
    tiles.slice(12,16)
  ];
  games[user] = { board, moves: 0, status: 'Slide tiles to solve 1-15 puzzle!' };
  res.json(games[user]);
});

app.post('/move', (req, res) => {
  const { user, position } = req.body; // position: [row, col]
  const game = games[user];
  if (!game) return res.json({ success: false, error: 'Game not started' });

  const [zeroRow, zeroCol] = findZero(game.board);
  const [row, col] = position;
  const rowDiff = Math.abs(row - zeroRow);
  const colDiff = Math.abs(col - zeroCol);

  if ((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)) {
    // Valid move - swap with zero
    game.board[zeroRow][zeroCol] = game.board[row][col];
    game.board[row][col] = 0;
    game.moves++;
    
    const solved = isSolved(game.board);
    game.status = solved ? '🎉 Puzzle Solved in ' + game.moves + ' moves!' : `Moves: ${game.moves}`;
    res.json({ success: true, game });
  } else {
    res.json({ success: false, error: 'Invalid move - tile must be adjacent to empty space' });
  }
});

app.get('/health', (req, res) => res.json({ status: 'Number Puzzle OK', port: 3005 }));
app.listen(3005, '0.0.0.0', () => console.log('🔢 Number Puzzle: 3005'));

