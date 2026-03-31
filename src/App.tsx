/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Play, Trophy, ArrowLeft, Settings2, Sparkles } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';

const GRID_SIZE = 5;

const DIFFICULTY_CONFIG = {
  easy: { clicks: 5, label: 'Easy' },
  medium: { clicks: 12, label: 'Medium' },
  hard: { clicks: 25, label: 'Hard' },
};

export default function App() {
  const [grid, setGrid] = useState<boolean[][]>([]);
  const [initialGrid, setInitialGrid] = useState<boolean[][]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Initialize an empty grid
  const createEmptyGrid = useCallback(() => {
    return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(false));
  }, []);

  // Toggle a cell and its neighbors
  const toggleCell = useCallback((r: number, c: number, currentGrid: boolean[][]) => {
    const newGrid = currentGrid.map(row => [...row]);
    const coords = [
      [r, c],
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];

    coords.forEach(([row, col]) => {
      if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
        newGrid[row][col] = !newGrid[row][col];
      }
    });

    return newGrid;
  }, []);

  // Generate a solvable puzzle
  const generatePuzzle = useCallback((diff: Difficulty) => {
    let newGrid = createEmptyGrid();
    const clicks = DIFFICULTY_CONFIG[diff].clicks;

    // To ensure a solvable puzzle, we start with all lights off and simulate random clicks
    for (let i = 0; i < clicks; i++) {
      const r = Math.floor(Math.random() * GRID_SIZE);
      const c = Math.floor(Math.random() * GRID_SIZE);
      newGrid = toggleCell(r, c, newGrid);
    }

    // If by some miracle it's already solved, try again
    if (newGrid.every(row => row.every(cell => !cell))) {
      return generatePuzzle(diff);
    }

    setGrid(newGrid);
    setInitialGrid(newGrid.map(row => [...row]));
    setMoves(0);
    setIsWon(false);
    setGameStarted(true);
  }, [createEmptyGrid, toggleCell]);

  const handleCellClick = (r: number, c: number) => {
    if (isWon) return;
    const newGrid = toggleCell(r, c, grid);
    setGrid(newGrid);
    setMoves(prev => prev + 1);
  };

  const resetGame = () => {
    // Explicitly reset grid to initial state and moves to 0
    setGrid(initialGrid.map(row => [...row]));
    setMoves(0);
    setIsWon(false);
  };

  const startNewGame = () => {
    setDifficulty(null);
    setGameStarted(false);
    setIsWon(false);
  };

  // Check for win condition
  useEffect(() => {
    if (gameStarted && grid.length > 0) {
      const allOff = grid.every(row => row.every(cell => !cell));
      if (allOff) {
        setIsWon(true);
      }
    }
  }, [grid, gameStarted]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-orange-500/30 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        {!gameStarted ? (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md text-center space-y-12 z-10"
          >
            <div className="space-y-4">
              <motion.h1 
                className="text-7xl font-black tracking-tighter uppercase italic"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                Black<span className="text-orange-500">Out</span>
              </motion.h1>
              <p className="text-zinc-500 font-medium tracking-wide uppercase text-xs">
                Total darkness is the only goal
              </p>
            </div>

            <div className="grid gap-4">
              {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((level, idx) => (
                <motion.button
                  key={level}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + idx * 0.1 }}
                  onClick={() => {
                    setDifficulty(level);
                    generatePuzzle(level);
                  }}
                  className="group relative overflow-hidden bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl transition-all hover:border-orange-500/50 hover:bg-zinc-800/80"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="text-left">
                      <span className="block text-xl font-bold uppercase tracking-tight">
                        {DIFFICULTY_CONFIG[level].label}
                      </span>
                      <span className="text-xs text-zinc-500 font-mono">
                        {DIFFICULTY_CONFIG[level].clicks} random toggles
                      </span>
                    </div>
                    <Play className="w-5 h-5 text-zinc-600 group-hover:text-orange-500 transition-colors" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/5 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="w-full max-w-xl flex flex-col items-center gap-8 z-10"
          >
            {/* Header / Stats */}
            <div className="w-full flex items-center justify-between px-2">
              <button
                onClick={startNewGame}
                className="p-2 hover:bg-zinc-900 rounded-full transition-colors text-zinc-400 hover:text-white"
                title="Back to Menu"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              
              <div className="flex gap-8">
                <div className="text-center">
                  <span className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Moves</span>
                  <motion.span 
                    key={moves}
                    initial={{ scale: 1.2, color: '#f97316' }}
                    animate={{ scale: 1, color: '#ffffff' }}
                    className="text-2xl font-mono font-bold tabular-nums block"
                  >
                    {moves}
                  </motion.span>
                </div>
                <div className="text-center">
                  <span className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Level</span>
                  <span className="text-2xl font-bold uppercase tracking-tight text-orange-500">{difficulty}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => generatePuzzle(difficulty!)}
                  className="p-2 hover:bg-zinc-900 rounded-full transition-colors text-zinc-400 hover:text-white"
                  title="New Puzzle"
                >
                  <Sparkles className="w-6 h-6" />
                </button>
                <button
                  onClick={resetGame}
                  className="p-2 hover:bg-zinc-900 rounded-full transition-colors text-zinc-400 hover:text-white"
                  title="Reset Puzzle"
                >
                  <RotateCcw className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Grid Container */}
            <div className="relative p-4 bg-zinc-900/30 border border-zinc-800 rounded-[2rem] shadow-2xl backdrop-blur-sm">
              <div 
                className="grid gap-2 sm:gap-3"
                style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
              >
                {grid.map((row, r) =>
                  row.map((isLit, c) => (
                    <motion.button
                      key={`${r}-${c}`}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => handleCellClick(r, c)}
                      className={`
                        w-14 h-14 sm:w-20 sm:h-20 rounded-xl transition-all duration-300
                        ${isLit 
                          ? 'bg-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.4)] border-orange-400' 
                          : 'bg-zinc-800/50 border-zinc-700 hover:bg-zinc-700/50'}
                        border-2
                      `}
                    >
                      {isLit && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="w-full h-full bg-gradient-to-br from-white/20 to-transparent rounded-lg"
                        />
                      )}
                    </motion.button>
                  ))
                )}
              </div>

              {/* Win Overlay */}
              <AnimatePresence>
                {isWon && (
                  <motion.div
                    initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                    animate={{ opacity: 1, backdropFilter: 'blur(8px)' }}
                    className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 rounded-[2rem] text-center p-6"
                  >
                    <motion.div
                      initial={{ scale: 0.5, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="bg-orange-500 p-4 rounded-full inline-block shadow-[0_0_50px_rgba(249,115,22,0.6)]">
                        <Trophy className="w-12 h-12 text-white" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Victory!</h2>
                        <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                          Puzzle solved in <span className="text-white font-bold">{moves}</span> moves.
                        </p>
                      </div>
                      <div className="flex flex-col gap-3">
                        <button
                          onClick={() => generatePuzzle(difficulty!)}
                          className="bg-white text-black font-bold py-3 px-8 rounded-xl hover:bg-zinc-200 transition-colors uppercase tracking-tight"
                        >
                          Next Puzzle
                        </button>
                        <button
                          onClick={startNewGame}
                          className="text-zinc-400 hover:text-white font-bold py-2 transition-colors uppercase text-xs tracking-widest"
                        >
                          Main Menu
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Instructions */}
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 text-zinc-600 text-[10px] uppercase tracking-widest font-bold">
                <Settings2 className="w-3 h-3" />
                <span>Click a square to toggle it and its neighbors</span>
              </div>
              
              <button
                onClick={resetGame}
                className="flex items-center gap-2 text-zinc-500 hover:text-orange-500 transition-colors text-[10px] uppercase tracking-[0.2em] font-bold"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Current Puzzle
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
