const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// TIC-TAC-TOE (3001)
app.get('/api/games/tic-tac-toe/start', async (req, res) => {
  try {
    const ticRes = await fetch('http://tic-tac-toe:3001/start?' + new URLSearchParams(req.query));
    const data = await ticRes.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Tic-Tac-Toe service down', details: e.message});
  }
});

app.post('/api/games/tic-tac-toe/move', async (req, res) => {
  try {
    const ticRes = await fetch('http://tic-tac-toe:3001/move', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(req.body)
    });
    const data = await ticRes.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Tic-Tac-Toe move failed'});
  }
});

// NUMBER GUESS (3002)
app.get('/api/games/number-guess/start', async (req, res) => {
  try {
    const guessRes = await fetch('http://number-guess:3002/start?' + new URLSearchParams(req.query));
    const data = await guessRes.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Number Guess service down'});
  }
});

app.post('/api/games/number-guess/guess', async (req, res) => {
  try {
    const guessRes = await fetch('http://number-guess:3002/guess', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(req.body)
    });
    const data = await guessRes.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Number Guess failed'});
  }
});

// SUDOKU (3003)  
app.get('/api/games/sudoku/start', async (req, res) => {
  try {
    const sudokuRes = await fetch('http://sudoku:3003/start?' + new URLSearchParams(req.query));
    const data = await sudokuRes.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Sudoku service down'});
  }
});

app.post('/api/games/sudoku/fill', async (req, res) => {
  try {
    const sudokuRes = await fetch('http://sudoku:3003/fill', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(req.body)
    });
    const data = await sudokuRes.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Sudoku fill failed'});
  }
});

// 🔧 FIXED 2048 (CORRECT SERVICE NAME: game-2048:3004)
app.get('/api/games/2048/start', async (req, res) => {
  try {
    console.log('Forwarding 2048/start to game-2048:3004');
    const res2048 = await fetch('http://game-2048:3004/start?' + new URLSearchParams(req.query));
    const data = await res2048.json();
    console.log('2048/start success:', data.status);
    res.json(data);
  } catch(e) {
    console.error('2048/start error:', e.message);
    res.status(500).json({error: '2048 service down', details: e.message});
  }
});

app.post('/api/games/2048/move', async (req, res) => {
  try {
    console.log('Forwarding 2048/move:', req.body.direction);
    const res2048 = await fetch('http://game-2048:3004/move', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(req.body)
    });
    const data = await res2048.json();
    res.json(data);
  } catch(e) {
    console.error('2048/move error:', e.message);
    res.status(500).json({error: '2048 move failed', details: e.message});
  }
});

// NUMBER PUZZLE (3005)
app.get('/api/games/number-puzzle/start', async (req, res) => {
  try {
    const resPuzzle = await fetch('http://number-puzzle:3005/start?' + new URLSearchParams(req.query));
    const data = await resPuzzle.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Number Puzzle service down'});
  }
});

app.post('/api/games/number-puzzle/move', async (req, res) => {
  try {
    const resPuzzle = await fetch('http://number-puzzle:3005/move', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(req.body)
    });
    const data = await resPuzzle.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({error: 'Number Puzzle move failed'});
  }
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'API Gateway Healthy ✅', 
    games: ['tic-tac-toe', 'number-guess', 'sudoku', '2048', 'number-puzzle'],
    timestamp: new Date().toISOString()
  });
});

// SPA ROUTING (React/Vue/Angular style)
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API Gateway: http://localhost:${PORT} - 5 GAMES LIVE!`);
  console.log('✅ Services mapped: tic-tac-toe:3001, number-guess:3002, sudoku:3003, game-2048:3004, number-puzzle:3005');
});

