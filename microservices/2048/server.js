const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const games = {};

function createEmptyBoard() {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
}

function addRandomTile(board) {
  const emptyCells = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board[i][j] === 0) {
        emptyCells.push([i, j]);
      }
    }
  }
  
  if (emptyCells.length > 0) {
    const [randomI, randomJ] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[randomI][randomJ] = Math.random() < 0.9 ? 2 : 4;
  }
}

function slideRow(row) {
  // Remove zeros
  let newRow = row.filter(cell => cell !== 0);
  
  // Merge same numbers
  for (let i = 0; i < newRow.length - 1; i++) {
    if (newRow[i] === newRow[i + 1]) {
      newRow[i] *= 2;
      newRow[i + 1] = 0;
      i++; // Skip next after merge
    }
  }
  
  // Remove zeros again
  newRow = newRow.filter(cell => cell !== 0);
  
  // Pad with zeros
  while (newRow.length < 4) {
    newRow.push(0);
  }
  
  return newRow;
}

function moveLeft(board) {
  return board.map(row => slideRow([...row]));
}

function moveRight(board) {
  const reversedRows = board.map(row => [...row].reverse());
  const moved = reversedRows.map(row => slideRow(row));
  return moved.map(row => [...row].reverse());
}

function moveUp(board) {
  const transposed = [];
  for (let i = 0; i < 4; i++) {
    transposed[i] = [];
    for (let j = 0; j < 4; j++) {
      transposed[i][j] = board[j][i];
    }
  }
  return moveLeft(transposed);
}

function moveDown(board) {
  const transposed = [];
  for (let i = 0; i < 4; i++) {
    transposed[i] = [];
    for (let j = 0; j < 4; j++) {
      transposed[i][j] = board[j][i];
    }
  }
  return moveRight(transposed);
}

// START GAME
app.get('/start', (req, res) => {
  try {
    const { user } = req.query;
    
    if (!user || typeof user !== 'string') {
      return res.status(400).json({ error: 'User parameter required' });
    }

    const board = createEmptyBoard();
    addRandomTile(board);
    addRandomTile(board);
    
    games[user] = {
      board: JSON.parse(JSON.stringify(board)), // Deep copy
      score: 0,
      status: 'Slide tiles with arrow buttons!'
    };
    
    console.log(`2048 started for user: ${user}`);
    res.json(games[user]);
  } catch (error) {
    console.error('START ERROR:', error);
    res.status(500).json({ error: 'Failed to start 2048', details: error.message });
  }
});

// MAKE MOVE
app.post('/move', (req, res) => {
  try {
    const { user, direction } = req.body;
    
    if (!user || !direction) {
      return res.status(400).json({ success: false, error: 'User and direction required' });
    }
    
    const game = games[user];
    if (!game) {
      return res.status(400).json({ success: false, error: 'Game not started' });
    }
    
    if (!['left', 'right', 'up', 'down'].includes(direction)) {
      return res.status(400).json({ success: false, error: 'Invalid direction' });
    }

    const oldBoard = JSON.parse(JSON.stringify(game.board));
    let newBoard;

    switch (direction) {
      case 'left': newBoard = moveLeft(game.board); break;
      case 'right': newBoard = moveRight(game.board); break;
      case 'up': newBoard = moveUp(game.board); break;
      case 'down': newBoard = moveDown(game.board); break;
    }

    // Check if board changed
    if (JSON.stringify(oldBoard) !== JSON.stringify(newBoard)) {
      game.board = newBoard;
      game.score += newBoard.flat().reduce((sum, cell) => sum + (cell || 0), 0) - 
                   oldBoard.flat().reduce((sum, cell) => sum + (cell || 0), 0);
      
      addRandomTile(game.board);
      
      const flatBoard = game.board.flat();
      const has2048 = flatBoard.includes(2048);
      const isGameOver = flatBoard.every(cell => cell !== 0) && !has2048;
      
      game.status = has2048 ? '🎉 You reached 2048! Keep playing!' : 
                   isGameOver ? '💀 Game Over!' : `Score: ${game.score}`;
      
      console.log(`2048 move ${direction} for ${user}, score: ${game.score}`);
      res.json({ success: true, game: games[user] });
    } else {
      res.json({ success: false, message: 'No change' });
    }
  } catch (error) {
    console.error('MOVE ERROR:', error);
    res.status(500).json({ success: false, error: 'Move failed', details: error.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: '2048 OK', port: 3004, games: Object.keys(games).length });
});

const PORT = 3004;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🎮 2048 Service running on port ${PORT}`);
});

