import type { Difficulty, Variant } from "./sudoku";
import { DIFFICULTIES, DIFFICULTY_LABEL } from "./sudoku";

const STATS_KEY = "sudoku:stats:v1";
const SAVE_KEY = "sudoku:save:v1";
const SETTINGS_KEY = "sudoku:settings:v1";
const DAILY_KEY = "sudoku:daily:v1";

export interface DifficultyStats {
  completed: number;
  totalSeconds: number;
  bestSeconds: number | null;
  flawless: number;
}

export interface Stats {
  perDifficulty: Record<Difficulty, DifficultyStats>;
  achievements: string[];
  dailyStreak: number;
  lastDaily: string | null;
  hintsUsed: number;
  notesUsed: number;
}

export const EMPTY_STATS: Stats = {
  perDifficulty: {
    facil: { completed: 0, totalSeconds: 0, bestSeconds: null, flawless: 0 },
    medio: { completed: 0, totalSeconds: 0, bestSeconds: null, flawless: 0 },
    dificil: { completed: 0, totalSeconds: 0, bestSeconds: null, flawless: 0 },
    especialista: { completed: 0, totalSeconds: 0, bestSeconds: null, flawless: 0 },
  },
  achievements: [],
  dailyStreak: 0,
  lastDaily: null,
  hintsUsed: 0,
  notesUsed: 0,
};

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "primeiro", title: "Primeiro passo", description: "Conclua o seu primeiro puzzle." },
  { id: "sem-erros", title: "Mente limpa", description: "Conclua um puzzle sem nenhum erro." },
  { id: "sem-dicas", title: "Por conta própria", description: "Conclua um puzzle sem usar dicas." },
  { id: "rapido", title: "Relâmpago sereno", description: "Conclua um puzzle fácil em menos de 5 minutos." },
  { id: "rascunho", title: "Estrategista", description: "Use o modo de anotações em um puzzle concluído." },
  { id: "especialista", title: "Especialista", description: "Conclua um puzzle no nível Especialista." },
  { id: "dez", title: "Dedicação", description: "Conclua 10 puzzles no total." },
  { id: "diario-7", title: "Sete dias serenos", description: "Complete o desafio diário 7 dias seguidos." },
];

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage indisponível */
  }
}

export function loadStats(): Stats {
  const stats = read<Stats>(STATS_KEY, EMPTY_STATS);
  return {
    ...EMPTY_STATS,
    ...stats,
    perDifficulty: { ...EMPTY_STATS.perDifficulty, ...stats.perDifficulty },
    achievements: stats.achievements ?? [],
  };
}

export function saveStats(stats: Stats) {
  write(STATS_KEY, stats);
}

export interface CompletionInfo {
  difficulty: Difficulty;
  seconds: number;
  mistakes: number;
  hints: number;
  usedNotes: boolean;
  daily: boolean;
  dayKey: string;
}

export function registerCompletion(info: CompletionInfo): { stats: Stats; unlocked: Achievement[] } {
  const stats = loadStats();
  const d = { ...stats.perDifficulty[info.difficulty] };
  d.completed += 1;
  d.totalSeconds += info.seconds;
  d.bestSeconds = d.bestSeconds === null ? info.seconds : Math.min(d.bestSeconds, info.seconds);
  if (info.mistakes === 0) d.flawless += 1;
  stats.perDifficulty = { ...stats.perDifficulty, [info.difficulty]: d };
  stats.hintsUsed += info.hints;
  if (info.usedNotes) stats.notesUsed += 1;

  if (info.daily) {
    const prev = stats.lastDaily;
    if (prev !== info.dayKey) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(
        yesterday.getDate(),
      ).padStart(2, "0")}`;
      stats.dailyStreak = prev === yKey ? stats.dailyStreak + 1 : 1;
      stats.lastDaily = info.dayKey;
    }
  }

  const totalCompleted = DIFFICULTIES.reduce((acc, k) => acc + stats.perDifficulty[k].completed, 0);
  const unlockedIds: string[] = [];
  const grant = (id: string) => {
    if (!stats.achievements.includes(id)) {
      stats.achievements.push(id);
      unlockedIds.push(id);
    }
  };

  grant("primeiro");
  if (info.mistakes === 0) grant("sem-erros");
  if (info.hints === 0) grant("sem-dicas");
  if (info.difficulty === "facil" && info.seconds < 300) grant("rapido");
  if (info.usedNotes) grant("rascunho");
  if (info.difficulty === "especialista") grant("especialista");
  if (totalCompleted >= 10) grant("dez");
  if (stats.dailyStreak >= 7) grant("diario-7");

  saveStats(stats);
  return {
    stats,
    unlocked: ACHIEVEMENTS.filter((a) => unlockedIds.includes(a.id)),
  };
}

/* --------------------------------- Save ---------------------------------- */

export interface SavedGame {
  variant: Variant;
  difficulty: Difficulty;
  daily: boolean;
  dayKey: string;
  puzzle: number[];
  solution: number[];
  values: number[];
  notes: number[][];
  seconds: number;
  mistakes: number;
  hintsLeft: number;
  hintsUsed: number;
  usedNotes: boolean;
}

export function loadSave(): SavedGame | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    return raw ? (JSON.parse(raw) as SavedGame) : null;
  } catch {
    return null;
  }
}

export function persistSave(game: SavedGame) {
  write(SAVE_KEY, game);
}

export function clearSave() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SAVE_KEY);
}

/* ------------------------------- Settings -------------------------------- */

export type FontScale = "pequeno" | "normal" | "grande";
export type ThemeMode = "claro" | "escuro" | "contraste";

export interface Settings {
  sound: boolean;
  timer: boolean;
  theme: ThemeMode;
  fontScale: FontScale;
  highlightPeers: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  timer: true,
  theme: "claro",
  fontScale: "normal",
  highlightPeers: true,
};

export function loadSettings(): Settings {
  return read<Settings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export function saveSettings(settings: Settings) {
  write(SETTINGS_KEY, settings);
}

/* --------------------------------- Daily --------------------------------- */

export function markDailyDone(dayKey: string) {
  write(DAILY_KEY, { dayKey });
}

export function isDailyDone(dayKey: string) {
  const value = read<{ dayKey: string | null }>(DAILY_KEY, { dayKey: null });
  return value.dayKey === dayKey;
}

export function averageLabel(s: DifficultyStats) {
  if (!s.completed) return "—";
  const avg = Math.round(s.totalSeconds / s.completed);
  const m = Math.floor(avg / 60);
  const sec = avg % 60;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
}

export { DIFFICULTY_LABEL };
