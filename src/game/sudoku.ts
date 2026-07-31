// Pure Sudoku engine: generation, solving, validation.
// Supports classic 9x9 (3x3 boxes) and mini 6x6 (3 wide x 2 tall boxes).

export type Variant = "classic" | "mini";
export type Difficulty = "facil" | "medio" | "dificil" | "especialista";

export interface BoardSpec {
  size: number;
  boxW: number;
  boxH: number;
}

export const SPECS: Record<Variant, BoardSpec> = {
  classic: { size: 9, boxW: 3, boxH: 3 },
  mini: { size: 6, boxW: 3, boxH: 2 },
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
  especialista: "Especialista",
};

export const DIFFICULTIES: Difficulty[] = ["facil", "medio", "dificil", "especialista"];

/** Target number of given clues per variant/difficulty. */
const CLUES: Record<Variant, Record<Difficulty, number>> = {
  classic: { facil: 42, medio: 34, dificil: 29, especialista: 24 },
  mini: { facil: 20, medio: 16, dificil: 13, especialista: 11 },
};

export const HINT_ALLOWANCE: Record<Difficulty, number> = {
  facil: 5,
  medio: 4,
  dificil: 3,
  especialista: 2,
};

export type Grid = number[]; // 0 = empty

/* ---------------------------------- RNG ---------------------------------- */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromString(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle<T>(arr: T[], rnd: () => number) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ------------------------------- Geometry -------------------------------- */

export function boxIndex(spec: BoardSpec, index: number) {
  const r = Math.floor(index / spec.size);
  const c = index % spec.size;
  return Math.floor(r / spec.boxH) * (spec.size / spec.boxW) + Math.floor(c / spec.boxW);
}

export function peersOf(spec: BoardSpec, index: number): number[] {
  const { size } = spec;
  const r = Math.floor(index / size);
  const c = index % size;
  const br = Math.floor(r / spec.boxH) * spec.boxH;
  const bc = Math.floor(c / spec.boxW) * spec.boxW;
  const set = new Set<number>();
  for (let i = 0; i < size; i++) {
    set.add(r * size + i);
    set.add(i * size + c);
  }
  for (let dr = 0; dr < spec.boxH; dr++) {
    for (let dc = 0; dc < spec.boxW; dc++) set.add((br + dr) * size + bc + dc);
  }
  set.delete(index);
  return [...set];
}

export function isPlacementValid(spec: BoardSpec, grid: Grid, index: number, value: number) {
  if (value === 0) return true;
  for (const p of peersOf(spec, index)) if (grid[p] === value) return false;
  return true;
}

/** Indices whose current value conflicts with a peer. */
export function findConflicts(spec: BoardSpec, grid: Grid): Set<number> {
  const bad = new Set<number>();
  for (let i = 0; i < grid.length; i++) {
    const v = grid[i];
    if (!v) continue;
    for (const p of peersOf(spec, i)) {
      if (grid[p] === v) {
        bad.add(i);
        bad.add(p);
      }
    }
  }
  return bad;
}

/* -------------------------------- Solving -------------------------------- */

function solve(spec: BoardSpec, grid: Grid, rnd: () => number, limit = 2): number {
  const { size } = spec;
  let best = -1;
  let bestCandidates: number[] | null = null;

  for (let i = 0; i < grid.length; i++) {
    if (grid[i] !== 0) continue;
    const used = new Set<number>();
    for (const p of peersOf(spec, i)) if (grid[p]) used.add(grid[p]);
    const cands: number[] = [];
    for (let v = 1; v <= size; v++) if (!used.has(v)) cands.push(v);
    if (cands.length === 0) return 0;
    if (!bestCandidates || cands.length < bestCandidates.length) {
      best = i;
      bestCandidates = cands;
      if (cands.length === 1) break;
    }
  }

  if (best === -1 || !bestCandidates) return 1; // solved

  let count = 0;
  for (const v of shuffle([...bestCandidates], rnd)) {
    grid[best] = v;
    count += solve(spec, grid, rnd, limit - count);
    grid[best] = 0;
    if (count >= limit) break;
  }
  return count;
}

export function solveGrid(spec: BoardSpec, grid: Grid): Grid | null {
  const work = [...grid];
  const rnd = mulberry32(12345);
  const found = solveOnce(spec, work, rnd);
  return found ? work : null;
}

function solveOnce(spec: BoardSpec, grid: Grid, rnd: () => number): boolean {
  const { size } = spec;
  let best = -1;
  let bestCandidates: number[] | null = null;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] !== 0) continue;
    const used = new Set<number>();
    for (const p of peersOf(spec, i)) if (grid[p]) used.add(grid[p]);
    const cands: number[] = [];
    for (let v = 1; v <= size; v++) if (!used.has(v)) cands.push(v);
    if (cands.length === 0) return false;
    if (!bestCandidates || cands.length < bestCandidates.length) {
      best = i;
      bestCandidates = cands;
      if (cands.length === 1) break;
    }
  }
  if (best === -1 || !bestCandidates) return true;
  for (const v of shuffle([...bestCandidates], rnd)) {
    grid[best] = v;
    if (solveOnce(spec, grid, rnd)) return true;
    grid[best] = 0;
  }
  return false;
}

function countSolutions(spec: BoardSpec, grid: Grid) {
  const rnd = mulberry32(7);
  return solve(spec, [...grid], rnd, 2);
}

/* ------------------------------ Generation ------------------------------- */

function fullGrid(spec: BoardSpec, rnd: () => number): Grid {
  const grid: Grid = new Array(spec.size * spec.size).fill(0);
  solveOnce(spec, grid, rnd);
  return grid;
}

export interface Puzzle {
  spec: BoardSpec;
  variant: Variant;
  difficulty: Difficulty;
  puzzle: Grid;
  solution: Grid;
  givens: boolean[];
}

export function generatePuzzle(
  variant: Variant,
  difficulty: Difficulty,
  seed = Math.floor(Math.random() * 2 ** 31),
): Puzzle {
  const spec = SPECS[variant];
  const rnd = mulberry32(seed);
  const solution = fullGrid(spec, rnd);
  const puzzle = [...solution];
  const targetClues = CLUES[variant][difficulty];
  const total = spec.size * spec.size;

  const order = shuffle(
    Array.from({ length: total }, (_, i) => i),
    rnd,
  );
  let clues = total;

  for (const idx of order) {
    if (clues <= targetClues) break;
    const backup = puzzle[idx];
    if (backup === 0) continue;
    puzzle[idx] = 0;
    if (countSolutions(spec, puzzle) !== 1) {
      puzzle[idx] = backup;
    } else {
      clues--;
    }
  }

  return {
    spec,
    variant,
    difficulty,
    puzzle,
    solution,
    givens: puzzle.map((v) => v !== 0),
  };
}

export function dailySeed(date = new Date()) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return seedFromString(`sudoku-diario-${key}`);
}

export function todayKey(date = new Date()) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function isComplete(grid: Grid, solution: Grid) {
  for (let i = 0; i < grid.length; i++) if (grid[i] !== solution[i]) return false;
  return true;
}

export function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
