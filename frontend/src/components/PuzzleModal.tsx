"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Undo2, Trophy, Check } from "lucide-react";
import { api } from "@/lib/api";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui";
import toast from "react-hot-toast";

export interface Puzzle {
  slug: string;
  title: string;
  subtitle?: string;
  rules?: string;
  icon?: string;
  color?: string;
  followers?: number;
  completedBy?: string[];
  completed?: boolean;
  followed?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  puzzle: Puzzle | null;
  onCompleted?: (puzzle: Puzzle) => void;
}

export default function PuzzleModal({ open, onClose, puzzle, onCompleted }: Props) {
  const [solved, setSolved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setSolved(false);
  }, [open, puzzle?.slug]);

  const complete = async () => {
    if (!puzzle || solved || saving) return;
    setSolved(true);
    setSaving(true);
    try {
      await api.post(`/api/puzzles/${puzzle.slug}/complete`);
      onCompleted?.(puzzle);
      toast.success(`${puzzle.title} решена! 🎉`);
    } catch {
      toast.error("Не удалось сохранить результат");
    } finally {
      setSaving(false);
    }
  };

  if (!puzzle) return null;

  return (
    <Modal open={open} onClose={onClose} title={puzzle.title} size="md">
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3 rounded-xl bg-bg-card-hover border border-border">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-premium flex items-center justify-center text-xl shrink-0 shadow-glow">
            {puzzle.icon || "🧩"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text-primary">{puzzle.subtitle}</p>
            <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">{puzzle.rules}</p>
          </div>
        </div>

        {solved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-300"
          >
            <Trophy size={20} />
            <div>
              <p className="text-sm font-semibold">Головоломка решена!</p>
              <p className="text-xs opacity-80">Результат сохранён в вашем профиле.</p>
            </div>
          </motion.div>
        )}

        {puzzle.slug === "zip" && <ZipGame onSolve={complete} solved={solved} />}
        {puzzle.slug === "sumbreak" && <SumbreakGame onSolve={complete} solved={solved} />}
        {puzzle.slug === "patches" && <PatchesGame onSolve={complete} solved={solved} />}
        {puzzle.slug === "minisudoku" && <SudokuGame onSolve={complete} solved={solved} />}

        {!["zip", "sumbreak", "patches", "minisudoku"].includes(puzzle.slug) && (
          <div className="text-sm text-text-muted text-center py-6">
            Эта головоломка скоро появится.
            <div className="mt-3">
              <Button size="sm" onClick={complete}>Отметить решённой</Button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-text-muted pt-2 border-t border-border">
          <span>👥 {puzzle.followers || 0} играют</span>
          <span>🏆 {(puzzle.completedBy || []).length} решили</span>
        </div>
      </div>
    </Modal>
  );
}

/* ===================== ZIP ===================== */

const ZIP_SIZE = 5;
const ZIP_CHECKPOINTS: Record<string, number> = {
  "0,4": 1,
  "1,0": 2,
  "4,4": 3,
  "4,0": 4,
};
const ZIP_START = [0, 4] as const;
const ZIP_END = [4, 0] as const;

function ZipGame({ onSolve, solved }: { onSolve: () => void; solved: boolean }) {
  const [path, setPath] = useState<number[][]>([[0, 4]]);
  const [message, setMessage] = useState("");

  const visited = useMemo(
    () => new Set(path.map(([r, c]) => `${r},${c}`)),
    [path]
  );

  const reset = () => {
    setPath([[0, 4]]);
    setMessage("");
  };

  const undo = () => {
    if (path.length > 1) setPath((p) => p.slice(0, -1));
    setMessage("");
  };

  const clickCell = (r: number, c: number) => {
    if (solved) return;
    setMessage("");
    const key = `${r},${c}`;
    if (visited.has(key)) {
      setMessage("Эта клетка уже пройдена.");
      return;
    }
    const [lr, lc] = path[path.length - 1];
    if (Math.abs(lr - r) + Math.abs(lc - c) !== 1) {
      setMessage("Нужно двигаться только на соседнюю клетку.");
      return;
    }

    const cp = ZIP_CHECKPOINTS[key];
    if (cp) {
      const expected = Object.values(ZIP_CHECKPOINTS)
        .filter((n) => !visited.has(
          Object.keys(ZIP_CHECKPOINTS).find((k) => ZIP_CHECKPOINTS[k] === n) || ""
        ))
        .sort((a, b) => a - b)[0];
      if (cp !== expected) {
        setMessage(`Сначала посетите контрольную точку ${expected}.`);
        return;
      }
    }

    const next = [...path, [r, c]];
    setPath(next);

    if (
      next.length === ZIP_SIZE * ZIP_SIZE &&
      r === ZIP_END[0] &&
      c === ZIP_END[1]
    ) {
      onSolve();
    }
  };

  const pathIndex = (r: number, c: number) =>
    path.findIndex(([pr, pc]) => pr === r && pc === c);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-text-muted">
        <span>Пройдено клеток: <b className="text-text-primary">{path.length}</b> / {ZIP_SIZE * ZIP_SIZE}</span>
        <div className="flex gap-2">
          <button onClick={undo} className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-bg-card-hover text-text-secondary">
            <Undo2 size={13} /> Назад
          </button>
          <button onClick={reset} className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-bg-card-hover text-text-secondary">
            <RotateCcw size={13} /> Сбросить
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5 mx-auto max-w-xs">
        {Array.from({ length: ZIP_SIZE * ZIP_SIZE }).map((_, i) => {
          const r = Math.floor(i / ZIP_SIZE);
          const c = i % ZIP_SIZE;
          const cp = ZIP_CHECKPOINTS[`${r},${c}`];
          const idx = pathIndex(r, c);
          const inPath = idx >= 0;
          const isHead = idx === path.length - 1;
          return (
            <button
              key={i}
              onClick={() => clickCell(r, c)}
              className={`relative aspect-square rounded-lg border text-sm font-bold transition-all duration-150 ${
                inPath
                  ? "bg-gradient-to-br from-brand to-[#378fe9] border-brand text-white shadow-sm scale-[0.98]"
                  : "bg-bg-card-hover border-border text-text-muted hover:border-brand/50 hover:bg-brand/5"
              } ${isHead ? "ring-2 ring-brand/40 ring-offset-1 ring-offset-bg-card" : ""}`}
            >
              {cp ? (
                <span
                  className={`flex items-center justify-center w-full h-full text-xs font-extrabold ${
                    inPath ? "text-white" : "text-brand"
                  }`}
                >
                  {cp}
                </span>
              ) : inPath ? (
                <span className="block w-2 h-2 rounded-full bg-white/80 mx-auto" />
              ) : null}
            </button>
          );
        })}
      </div>

      {message && (
        <p className="text-xs text-amber-600 dark:text-amber-400 text-center">{message}</p>
      )}
      <p className="text-[11px] text-text-muted text-center">
        Начните с клетки 1 и пройдите все клетки по порядку до 4, не повторяя клетки.
      </p>
    </div>
  );
}

/* ===================== SUMBREAK ===================== */

const SUM_TARGET = 15;
const SUM_GRID = [
  [2, 5, 9, 1],
  [7, 3, 6, 8],
  [4, 10, 1, 5],
  [6, 2, 8, 3],
];

function SumbreakGame({ onSolve, solved }: { onSolve: () => void; solved: boolean }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const total = useMemo(() => {
    let sum = 0;
    selected.forEach((key) => {
      const [r, c] = key.split(",").map(Number);
      sum += SUM_GRID[r][c];
    });
    return sum;
  }, [selected]);

  const toggle = (r: number, c: number) => {
    if (solved) return;
    const key = `${r},${c}`;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        return next;
      }
      const value = SUM_GRID[r][c];
      if (total + value > SUM_TARGET) return prev;
      next.add(key);
      const newTotal = total + value;
      if (newTotal === SUM_TARGET) {
        setTimeout(onSolve, 120);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-text-secondary">
          Сумма:{" "}
          <span className={`font-bold text-lg ${total === SUM_TARGET ? "text-green-600" : "text-brand"}`}>
            {total}
          </span>{" "}
          / {SUM_TARGET}
        </div>
        <button
          onClick={() => setSelected(new Set())}
          className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-bg-card-hover text-xs text-text-secondary"
        >
          <RotateCcw size={13} /> Сбросить
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 mx-auto max-w-xs">
        {SUM_GRID.flatMap((row, r) =>
          row.map((value, c) => {
            const key = `${r},${c}`;
            const active = selected.has(key);
            const tooBig = !active && total + value > SUM_TARGET;
            return (
              <button
                key={key}
                onClick={() => toggle(r, c)}
                className={`aspect-square rounded-xl border text-lg font-bold transition-all ${
                  active
                    ? "bg-gradient-to-br from-green-500 to-emerald-600 border-green-600 text-white scale-95 shadow-sm"
                    : tooBig
                    ? "bg-bg-card-hover/50 border-border text-text-muted/50"
                    : "bg-bg-card-hover border-border text-text-primary hover:border-green-500/60 hover:bg-green-500/10"
                }`}
              >
                {value}
              </button>
            );
          })
        )}
      </div>
      <p className="text-[11px] text-text-muted text-center">
        Выберите числа, сумма которых равна {SUM_TARGET}. Каждое число можно использовать один раз.
      </p>
    </div>
  );
}

/* ===================== PATCHES ===================== */

const PATCH_COLORS = [
  { name: "Синий", value: "#3b82f6" },
  { name: "Фиолетовый", value: "#8b5cf6" },
  { name: "Янтарный", value: "#f59e0b" },
  { name: "Изумрудный", value: "#10b981" },
];
const PATCH_TARGET = [
  [0, 1, 1, 2],
  [0, 1, 2, 2],
  [3, 0, 2, 1],
  [3, 3, 0, 1],
];

function PatchesGame({ onSolve, solved }: { onSolve: () => void; solved: boolean }) {
  const [grid, setGrid] = useState<(number | null)[]>(
    Array(16).fill(null)
  );
  const [color, setColor] = useState(0);

  const correct = grid.reduce<number>(
    (count, cell, i) =>
      count +
      (cell === PATCH_TARGET[Math.floor(i / 4)][i % 4] ? 1 : 0),
    0
  );

  const paint = (i: number) => {
    if (solved) return;
    setGrid((prev) => {
      const next = [...prev];
      next[i] = color;
      if (next.every((cell, idx) => cell === PATCH_TARGET[Math.floor(idx / 4)][idx % 4])) {
        setTimeout(onSolve, 120);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {PATCH_COLORS.map((c, i) => (
            <button
              key={c.value}
              onClick={() => setColor(i)}
              title={c.name}
              className={`w-8 h-8 rounded-lg transition-all ${
                color === i ? "ring-2 ring-offset-2 ring-offset-bg-card ring-brand scale-110" : "opacity-80 hover:opacity-100"
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>
        <button
          onClick={() => setGrid(Array(16).fill(null))}
          className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-bg-card-hover text-xs text-text-secondary"
        >
          <RotateCcw size={13} /> Сбросить
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5 justify-center">
        <div>
          <p className="text-[11px] text-text-muted mb-1 text-center">Ваше одеяло</p>
          <div className="grid grid-cols-4 gap-1.5 p-2 rounded-xl bg-bg-card-hover border border-border">
            {grid.map((cell, i) => (
              <button
                key={i}
                onClick={() => paint(i)}
                className="w-11 h-11 rounded-lg border border-border/70 transition-all hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: cell === null ? "var(--color-bg-card)" : PATCH_COLORS[cell].value,
                }}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] text-text-muted mb-1 text-center">Образец</p>
          <div className="grid grid-cols-4 gap-1 p-2 rounded-xl bg-bg-card-hover/60 border border-border">
            {PATCH_TARGET.flat().map((cell, i) => (
              <div
                key={i}
                className="w-6 h-6 rounded"
                style={{ backgroundColor: PATCH_COLORS[cell].value, opacity: 0.85 }}
              />
            ))}
          </div>
          <p className="text-[11px] text-text-muted mt-2 text-center">
            Совпадений: <b className="text-text-primary">{correct}</b> / 16
          </p>
        </div>
      </div>
      <p className="text-[11px] text-text-muted text-center">
        Выберите цвет и раскрасьте клетки так, чтобы получился узор с образца.
      </p>
    </div>
  );
}

/* ===================== MINI SUDOKU ===================== */

const SUDOKU_SOLUTION = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2],
];
const SUDOKU_PUZZLE = [
  [1, 0, 3, 0, 5, 6],
  [4, 0, 6, 1, 0, 3],
  [0, 3, 1, 0, 6, 4],
  [5, 0, 4, 2, 0, 1],
  [3, 1, 0, 6, 4, 0],
  [0, 4, 5, 0, 1, 2],
];

function sudokuValid(grid: number[][]): boolean {
  const digits = [1, 2, 3, 4, 5, 6];
  for (let r = 0; r < 6; r++) {
    if (!digits.every((d) => grid[r].includes(d))) return false;
  }
  for (let c = 0; c < 6; c++) {
    if (!digits.every((d) => grid.some((row) => row[c] === d))) return false;
  }
  for (let br = 0; br < 6; br += 2) {
    for (let bc = 0; bc < 6; bc += 3) {
      const block: number[] = [];
      for (let r = br; r < br + 2; r++) {
        for (let c = bc; c < bc + 3; c++) block.push(grid[r][c]);
      }
      if (!digits.every((d) => block.includes(d))) return false;
    }
  }
  return true;
}

function hasConflict(grid: number[][], r: number, c: number): boolean {
  const v = grid[r][c];
  if (!v) return false;
  for (let i = 0; i < 6; i++) {
    if (i !== c && grid[r][i] === v) return true;
    if (i !== r && grid[i][c] === v) return true;
  }
  const br = Math.floor(r / 2) * 2;
  const bc = Math.floor(c / 3) * 3;
  for (let rr = br; rr < br + 2; rr++) {
    for (let cc = bc; cc < bc + 3; cc++) {
      if ((rr !== r || cc !== c) && grid[rr][cc] === v) return true;
    }
  }
  return false;
}

function SudokuGame({ onSolve, solved }: { onSolve: () => void; solved: boolean }) {
  const [grid, setGrid] = useState<number[][]>(() =>
    SUDOKU_PUZZLE.map((row) => [...row])
  );
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const isGiven = (r: number, c: number) => SUDOKU_PUZZLE[r][c] !== 0;

  const place = (value: number) => {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (isGiven(r, c)) return;
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = next[r][c] === value ? 0 : value;
      if (sudokuValid(next)) {
        setTimeout(onSolve, 120);
      }
      return next;
    });
  };

  const reset = () => {
    setGrid(SUDOKU_PUZZLE.map((row) => [...row]));
    setSelected(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">Выберите клетку и цифру 1–6</span>
        <button
          onClick={reset}
          className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-bg-card-hover text-xs text-text-secondary"
        >
          <RotateCcw size={13} /> Сбросить
        </button>
      </div>

      <div className="mx-auto w-fit grid grid-cols-6 gap-0.5 p-1.5 rounded-xl bg-bg-card-hover border border-border">
        {grid.flatMap((row, r) =>
          row.map((value, c) => {
            const given = isGiven(r, c);
            const active = selected?.[0] === r && selected?.[1] === c;
            const conflict = hasConflict(grid, r, c);
            const blockBorderRight = c === 2;
            const blockBorderBottom = r === 1 || r === 3;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => !given && setSelected([r, c])}
                className={`w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-base font-bold rounded-md border transition-all ${
                  given
                    ? "bg-bg-card text-text-primary border-border cursor-default"
                    : active
                    ? "bg-brand/10 border-brand text-brand ring-1 ring-brand"
                    : "bg-bg-card border-border text-brand hover:bg-brand/5"
                } ${conflict ? "!text-red-500 !border-red-400 !bg-red-50 dark:!bg-red-500/10" : ""} ${
                  blockBorderRight ? "mr-0.5" : ""
                } ${blockBorderBottom ? "mb-0.5" : ""}`}
              >
                {value || ""}
              </button>
            );
          })
        )}
      </div>

      <div className="flex justify-center gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button
            key={n}
            onClick={() => place(n)}
            disabled={!selected || solved}
            className="w-10 h-10 rounded-lg bg-bg-card-hover border border-border text-base font-bold text-text-primary hover:bg-brand hover:text-white hover:border-brand transition-colors disabled:opacity-40"
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => selected && place(0)}
          disabled={!selected || solved}
          className="w-10 h-10 rounded-lg bg-bg-card-hover border border-border text-xs font-medium text-text-secondary hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-40"
        >
          <Check size={14} className="mx-auto" />
        </button>
      </div>
      <p className="text-[11px] text-text-muted text-center">
        В каждой строке, столбце и блоке 2×3 должны быть цифры от 1 до 6 без повторов.
      </p>
    </div>
  );
}
