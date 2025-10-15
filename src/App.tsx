import React, { useState, useEffect, useMemo, useRef } from "react";
import { Sun, Moon } from "lucide-react";
import "./App.css";

type Level = {
  id: number;
  title: string;
  description: string;
  rule: (index: number, row: number, col: number) => boolean;
};

const LEVELS: Level[] = [
  { id: 1, title: "Even indices", description: "Flash squares where index % 2 === 0", rule: (index) => index % 2 === 0 },
  { id: 2, title: "Diagonals", description: "Flash squares where (row === col) or (row + col === 4)", rule: (_, row, col) => row === col || row + col === 4 },
  { id: 3, title: "Prime indices", description: "Flash squares whose index is a prime number", rule: (index) => isPrime(index) },
  {
    id: 4,
    title: "Center cluster",
    description: "Flash center and its 4 direct neighbors",
    rule: (index, row, col) => {
      const center = { r: 2, c: 2 };
      return (
        (row === center.r && col === center.c) ||
        (row === center.r - 1 && col === center.c) ||
        (row === center.r + 1 && col === center.c) ||
        (row === center.r && col === center.c - 1) ||
        (row === center.r && col === center.c + 1)
      );
    },
  },
  { id: 5, title: "(row + col) % 3 === 0", description: "Use (row + col) % 3 === 0 to decide flashing squares", rule: (_, row, col) => (row + col) % 3 === 0 },
];

function isPrime(n: number) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function playSound(type: "click" | "success" | "fail") {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.connect(g);
  g.connect(ctx.destination);
  switch (type) {
    case "click": o.frequency.value = 600; g.gain.value = 0.05; break;
    case "success": o.frequency.value = 900; g.gain.value = 0.1; break;
    case "fail": o.frequency.value = 300; g.gain.value = 0.1; break;
  }
  o.start(); o.stop(ctx.currentTime + 0.1);
}

type GridProps = {
  gridSize: number;
  flashMap: boolean[];
  selected: boolean[];
  onToggle: (i: number) => void;
  showFeedback: boolean;
  correctMap: boolean[] | null;
};

function Grid({ gridSize, flashMap, selected, onToggle, showFeedback, correctMap }: GridProps) {
  return (
    <div className="grid">
      {Array.from({ length: gridSize * gridSize }).map((_, i) => {
        let className = "cell";
        if (flashMap[i]) className += " flash-on";
        if (selected[i]) className += " selected";
        if (showFeedback && correctMap) {
          className += correctMap[i] ? " feedback-correct" : selected[i] ? " feedback-wrong" : "";
        }
        return (
          <div key={i} className={className} onClick={() => onToggle(i)}>
            {i}
          </div>
        );
      })}
    </div>
  );
}

function generateHint(level: Level): string {
  switch (level.id) {
    case 1: return "Hint: Focus on even-indexed cells (0,2,4...)";
    case 2: return "Hint: Focus on diagonal cells from corner to corner";
    case 3: return "Hint: Focus on prime-numbered cells (2,3,5...)";
    case 4: return "Hint: Focus on the center cell and its direct neighbors";
    case 5: return "Hint: Select cells where (row+col) is divisible by 3";
    default: return "Hint: Observe carefully!";
  }
}

export default function App() {
  const GRID_SIZE = 5;
  const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;
  const [levelIdx, setLevelIdx] = useState(0);
  const [isFlashing, setIsFlashing] = useState(true);
  const [flashMap, setFlashMap] = useState<boolean[]>(new Array(TOTAL_CELLS).fill(false));
  const [selected, setSelected] = useState<boolean[]>(new Array(TOTAL_CELLS).fill(false));
  const [showFeedback, setShowFeedback] = useState(false);
  const [correctMap, setCorrectMap] = useState<boolean[] | null>(null);
  const [score, setScore] = useState(0);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [levelTime, setLevelTime] = useState(10);
  const [message, setMessage] = useState("");
  const [hint, setHint] = useState<string | null>(null);

  const flashIntervalRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const level = LEVELS[levelIdx];

  const answerMap = useMemo(() => {
    const map = new Array(TOTAL_CELLS).fill(false);
    for (let i = 0; i < TOTAL_CELLS; i++) {
      const row = Math.floor(i / GRID_SIZE);
      const col = i % GRID_SIZE;
      map[i] = level.rule(i, row, col);
    }
    return map;
  }, [levelIdx]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.style.setProperty("--bg", "#0f172a");
      root.style.setProperty("--card", "#0b1220");
      root.style.setProperty("--flash", "#00ffff");
      root.style.setProperty("--selected", "#facc15");
      root.style.setProperty("--correct", "#10b981");
      root.style.setProperty("--wrong", "#ef4444");
      root.style.setProperty("--text", "#e6eef6");
    } else {
      root.style.setProperty("--bg", "#f5f5f5");
      root.style.setProperty("--card", "#ffffff");
      root.style.setProperty("--flash", "#00b3ff");
      root.style.setProperty("--selected", "#f59e0b");
      root.style.setProperty("--correct", "#16a34a");
      root.style.setProperty("--wrong", "#dc2626");
      root.style.setProperty("--text", "#111827");
    }
  }, [theme]);

  useEffect(() => {
    setIsFlashing(true);
    setShowFeedback(false);
    setCorrectMap(null);
    setHint(null);
    setSelected(new Array(TOTAL_CELLS).fill(false));
    setLevelTime(10);
    setMessage("");

    let on = true;
    setFlashMap(new Array(TOTAL_CELLS).fill(false));

    flashIntervalRef.current = window.setInterval(() => {
      setFlashMap(answerMap.map((v) => (on ? v : false)));
      on = !on;
    }, 600);

    flashTimerRef.current = window.setInterval(() => {
      setLevelTime((t) => t - 1);
    }, 1000);

    const stopTimeout = window.setTimeout(() => {
      if (flashIntervalRef.current) clearInterval(flashIntervalRef.current);
      if (flashTimerRef.current) clearInterval(flashTimerRef.current);
      setFlashMap(new Array(TOTAL_CELLS).fill(false));
      setIsFlashing(false);
    }, 10000);

    return () => {
      if (flashIntervalRef.current) clearInterval(flashIntervalRef.current);
      if (flashTimerRef.current) clearInterval(flashTimerRef.current);
      clearTimeout(stopTimeout);
    };
  }, [levelIdx]);

  const toggleSelection = (i: number) => {
    if (isFlashing || showFeedback) return;
    playSound("click");
    setSelected((s) => { const copy = [...s]; copy[i] = !copy[i]; return copy; });
  };

  const submit = () => {
    if (isFlashing) return;
    const isExactMatch = selected.every((v, i) => v === answerMap[i]);
    if (isExactMatch) {
      playSound("success");
      setMessage("✅ CONGRATULATIONS! Pattern decoded. Next level!");
      setScore((s) => s + 10);
      setTimeout(() => { if (levelIdx < LEVELS.length - 1) setLevelIdx((idx) => idx + 1); }, 2500);
    } else {
      playSound("fail");
      setMessage("❌ Pattern Incorrect. Observe carefully next time!");
      setCorrectMap(answerMap.map((v, i) => (v === selected[i])));
      setShowFeedback(true);
      setTimeout(() => { setSelected(new Array(TOTAL_CELLS).fill(false)); setShowFeedback(false); setMessage(""); }, 5000);
    }
  };

  const revealHint = () => setHint(generateHint(level));

  return (
    <div className="app">
      <div className="theme-icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
        {theme === "dark" ? <Sun size={22} /> : <Moon size={22} />}
      </div>

      <h1 className="game-title">✨Flashing Squares✨</h1>

      <div className="top-bar">
        <div className="stat">🏁 Level: {level.id}</div>
        <div className="stat">⭐ Score: {score}</div>
        <div className="stat">{isFlashing ? `⏳ ${levelTime}s Flashing` : "🎯 Your Turn"}</div>
      </div>

      <div className="card">
        <div className="grid-wrapper">
          <Grid gridSize={5} flashMap={flashMap} selected={selected} onToggle={toggleSelection} showFeedback={showFeedback} correctMap={correctMap} />
          <div className="controls-panel">
            <div className="level-title">{level.title}</div>
            <div className="level-desc">{level.description}</div>
            <div className="buttons">
              <button className="btn" onClick={submit} disabled={isFlashing || showFeedback}>Submit</button>
              <button className="btn" onClick={() => setSelected(new Array(TOTAL_CELLS).fill(false))} disabled={isFlashing}>Reset</button>
              <button className="btn" onClick={revealHint} disabled={isFlashing}>Hint</button>
            </div>
            {hint && <div className="hint">{hint}</div>}
            {message && <div className="message">{message}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
