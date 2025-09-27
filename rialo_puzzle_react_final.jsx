import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Rialo Puzzle - single-file React component
// Requirements satisfied:
// - Colorful, playful UI using Tailwind CSS classes
// - Responsive grid (4x4 sliding puzzle by default)
// - Smooth animations using Framer Motion
// - Shuffle, move, reset, and victory detection
// - Move counter and timer
// - Accessible controls (keyboard + buttons)

// Usage:
// - Tailwind CSS and framer-motion should be installed in your project.
// - drop this file into a React app and import/route it.
// - e.g. npm install framer-motion

const SIZE = 4; // 4x4 puzzle
const TOTAL = SIZE * SIZE;

function makeSolved() {
  return Array.from({ length: TOTAL }, (_, i) => i + 1);
}

function isSolvable(arr) {
  // Count inversions (classic 15-puzzle solvability)
  const flat = arr.filter((n) => n !== TOTAL);
  let inv = 0;
  for (let i = 0; i < flat.length; i++) {
    for (let j = i + 1; j < flat.length; j++) {
      if (flat[i] > flat[j]) inv++;
    }
  }
  const blankRowFromBottom = SIZE - Math.floor(arr.indexOf(TOTAL) / SIZE);
  if (SIZE % 2 === 1) return inv % 2 === 0;
  return (blankRowFromBottom % 2 === 0) !== (inv % 2 === 0);
}

function shuffleSolved() {
  let arr;
  do {
    arr = makeSolved()
      .slice()
      .sort(() => Math.random() - 0.5);
  } while (!isSolvable(arr) || isSolved(arr));
  return arr;
}

function isSolved(arr) {
  for (let i = 0; i < TOTAL; i++) if (arr[i] !== i + 1) return false;
  return true;
}

function indexToRC(idx) {
  return { r: Math.floor(idx / SIZE), c: idx % SIZE };
}

function rcToIndex(r, c) {
  return r * SIZE + c;
}

function neighbors(idx) {
  const { r, c } = indexToRC(idx);
  const n = [];
  if (r > 0) n.push(rcToIndex(r - 1, c));
  if (r < SIZE - 1) n.push(rcToIndex(r + 1, c));
  if (c > 0) n.push(rcToIndex(r, c - 1));
  if (c < SIZE - 1) n.push(rcToIndex(r, c + 1));
  return n;
}

const palette = [
  "bg-gradient-to-br from-pink-400 via-purple-400 to-indigo-400",
  "bg-gradient-to-br from-yellow-300 via-orange-300 to-rose-300",
  "bg-gradient-to-br from-green-300 via-emerald-300 to-teal-300",
  "bg-gradient-to-br from-cyan-300 via-sky-300 to-blue-300",
  "bg-gradient-to-br from-fuchsia-300 via-pink-300 to-rose-200",
];

export default function RialoPuzzle() {
  const [board, setBoard] = useState(() => shuffleSolved());
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [won, setWon] = useState(false);
  const [animBurst, setAnimBurst] = useState(0);

  useEffect(() => {
    let t;
    if (startedAt && !won) {
      t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 250);
    }
    return () => clearInterval(t);
  }, [startedAt, won]);

  useEffect(() => {
    if (isSolved(board)) {
      setWon(true);
      setAnimBurst((b) => b + 1);
    }
  }, [board]);

  useEffect(() => {
    function onKey(e) {
      if (won) return;
      const blank = board.indexOf(TOTAL);
      const { r, c } = indexToRC(blank);
      let target = null;
      if (e.key === "ArrowUp") target = rcToIndex(r + 1, c);
      if (e.key === "ArrowDown") target = rcToIndex(r - 1, c);
      if (e.key === "ArrowLeft") target = rcToIndex(r, c + 1);
      if (e.key === "ArrowRight") target = rcToIndex(r, c - 1);
      if (target !== null && target >= 0 && target < TOTAL) {
        tryMove(target);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [board, won]);

  function tryMove(tileIdx) {
    const blank = board.indexOf(TOTAL);
    if (neighbors(blank).includes(tileIdx)) {
      const next = board.slice();
      [next[blank], next[tileIdx]] = [next[tileIdx], next[blank]];
      if (!startedAt) setStartedAt(Date.now());
      setBoard(next);
      setMoves((m) => m + 1);
      // subtle tile click feedback
      setAnimBurst((b) => b + 0.1);
    }
  }

  function reset() {
    setBoard(shuffleSolved());
    setMoves(0);
    setStartedAt(null);
    setElapsed(0);
    setWon(false);
    setAnimBurst(0);
  }

  const tileSize = useMemo(() => {
    return `${100 / SIZE}%`;
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 to-pink-50">
      <div className="max-w-4xl w-full">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Rialo Puzzle</h1>
            <p className="text-sm text-gray-600">A colorful sliding puzzle — swap tiles to restore the picture.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right mr-2">
              <div className="text-xs text-gray-500">Moves</div>
              <div className="font-mono font-semibold">{moves}</div>
            </div>
            <div className="text-right mr-2">
              <div className="text-xs text-gray-500">Time</div>
              <div className="font-mono font-semibold">{new Date(elapsed * 1000).toISOString().substr(14, 5)}</div>
            </div>
            <button
              onClick={reset}
              className="px-3 py-2 bg-white/90 shadow rounded-lg text-sm font-semibold hover:scale-105 transform transition"
            >
              Shuffle / Reset
            </button>
          </div>
        </header>

        {/* Inserted image before the puzzle */}
        <div className="mb-6">
          <img
            src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gKgSUNDX1BST0ZJTEUAAQEAAAKQbGNtcwQw..."
            alt="Puzzle Preview"
            className="rounded-2xl shadow-lg w-full"
          />
        </div>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          ...
        </main>

        <footer className="mt-8 text-center text-xs text-gray-400">Made with 💜 — Rialo Puzzle</footer>
      </div>
    </div>
  );
}

// Simple CSS-only confetti effect component
function ConfettiOverlay() { ... }

function randomGradient(seed) { ... }
