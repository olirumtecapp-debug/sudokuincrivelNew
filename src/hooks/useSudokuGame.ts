import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DIFFICULTY_LABEL,
  HINT_ALLOWANCE,
  SPECS,
  dailySeed,
  findConflicts,
  generatePuzzle,
  peersOf,
  todayKey,
  type Difficulty,
  type Variant,
} from "@/game/sudoku";
import {
  clearSave,
  loadSave,
  markDailyDone,
  persistSave,
  registerCompletion,
  type Achievement,
  type SavedGame,
} from "@/game/storage";
import { playSfx } from "@/lib/sound";
import { useSettings } from "./useSettings";

export interface GameConfig {
  variant: Variant;
  difficulty: Difficulty;
  daily: boolean;
}

interface Snapshot {
  values: number[];
  notes: number[][];
}

const HINT_COOLDOWN = 45; // segundos

export function useSudokuGame(config: GameConfig, resume: boolean) {
  const { settings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<SavedGame | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [noteMode, setNoteMode] = useState(false);
  const [unlocked, setUnlocked] = useState<Achievement[]>([]);
  const [lastAction, setLastAction] = useState<{ index: number; kind: "ok" | "erro" | "dica" } | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const stateRef = useRef<SavedGame | null>(null);
  const undoStack = useRef<Snapshot[]>([]);
  const redoStack = useRef<Snapshot[]>([]);
  const [historyTick, setHistoryTick] = useState(0);

  const spec = SPECS[config.variant];

  /* ------------------------------ inicialização ----------------------------- */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setCompleted(false);
    setSelected(null);
    undoStack.current = [];
    redoStack.current = [];

    const dayKey = todayKey();

    const build = () => {
      if (resume) {
        const saved = loadSave();
        if (saved && saved.variant === config.variant && saved.difficulty === config.difficulty && saved.daily === config.daily) {
          if (!cancelled) {
            setState(saved);
            setLoading(false);
          }
          return;
        }
      }
      const seed = config.daily ? dailySeed() : undefined;
      const generated = generatePuzzle(config.variant, config.difficulty, seed);
      const size = SPECS[config.variant].size;
      const fresh: SavedGame = {
        variant: config.variant,
        difficulty: config.difficulty,
        daily: config.daily,
        dayKey,
        puzzle: generated.puzzle,
        solution: generated.solution,
        values: [...generated.puzzle],
        notes: Array.from({ length: size * size }, () => [] as number[]),
        seconds: 0,
        mistakes: 0,
        hintsLeft: HINT_ALLOWANCE[config.difficulty],
        hintsUsed: 0,
        usedNotes: false,
      };
      if (!cancelled) {
        setState(fresh);
        persistSave(fresh);
        setLoading(false);
      }
    };

    const timer = window.setTimeout(build, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.variant, config.difficulty, config.daily, resume]);

  /* ---------------------------------- timer --------------------------------- */
  useEffect(() => {
    if (!state || paused || completed || loading) return;
    const id = window.setInterval(() => {
      setState((prev) => (prev ? { ...prev, seconds: prev.seconds + 1 } : prev));
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [state, paused, completed, loading]);

  /* -------------------------------- autosave -------------------------------- */
  useEffect(() => {
    if (!state || completed) return;
    persistSave(state);
  }, [state, completed]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const conflicts = useMemo(() => (state ? findConflicts(spec, state.values) : new Set<number>()), [state, spec]);

  const givens = useMemo(() => (state ? state.puzzle.map((v) => v !== 0) : []), [state]);

  const remaining = useMemo(() => {
    if (!state) return {} as Record<number, number>;
    const counts: Record<number, number> = {};
    for (let v = 1; v <= spec.size; v++) counts[v] = spec.size;
    state.values.forEach((v) => {
      if (v) counts[v] -= 1;
    });
    return counts;
  }, [state, spec.size]);

  const highlighted = useMemo(() => {
    if (selected === null) return new Set<number>();
    return new Set(peersOf(spec, selected));
  }, [selected, spec]);

  const pushHistory = useCallback((snapshot: Snapshot) => {
    undoStack.current.push(snapshot);
    if (undoStack.current.length > 200) undoStack.current.shift();
    redoStack.current = [];
    setHistoryTick((t) => t + 1);
  }, []);

  const finish = useCallback(
    (finalState: SavedGame) => {
      setCompleted(true);
      playSfx("win", settings.sound);
      clearSave();
      if (finalState.daily) markDailyDone(finalState.dayKey);
      const result = registerCompletion({
        difficulty: finalState.difficulty,
        seconds: finalState.seconds,
        mistakes: finalState.mistakes,
        hints: finalState.hintsUsed,
        usedNotes: finalState.usedNotes,
        daily: finalState.daily,
        dayKey: finalState.dayKey,
      });
      setUnlocked(result.unlocked);
    },
    [settings.sound],
  );

  const applyValue = useCallback(
    (index: number, value: number) => {
      const prev = stateRef.current;
      if (!prev || prev.puzzle[index] !== 0 || completed) return;
      pushHistory({ values: [...prev.values], notes: prev.notes.map((n) => [...n]) });

      const values = [...prev.values];
      const notes = prev.notes.map((n) => [...n]);
      let mistakes = prev.mistakes;

      if (values[index] === value) {
        values[index] = 0;
        playSfx("erase", settings.sound);
      } else {
        values[index] = value;
        notes[index] = [];
        if (prev.solution[index] === value) {
          playSfx("place", settings.sound);
          setLastAction({ index, kind: "ok" });
          for (const p of peersOf(spec, index)) {
            notes[p] = notes[p].filter((n) => n !== value);
          }
        } else {
          mistakes += 1;
          playSfx("error", settings.sound);
          setLastAction({ index, kind: "erro" });
        }
      }

      const next = { ...prev, values, notes, mistakes };
      stateRef.current = next;
      setState(next);
      if (next.values.every((v, i) => v === next.solution[i])) {
        window.setTimeout(() => finish(next), 140);
      }
    },
    [completed, pushHistory, settings.sound, spec, finish],
  );

  const applyNote = useCallback(
    (index: number, value: number) => {
      const prev = stateRef.current;
      if (!prev || prev.puzzle[index] !== 0 || completed) return;
      pushHistory({ values: [...prev.values], notes: prev.notes.map((n) => [...n]) });
      const notes = prev.notes.map((n) => [...n]);
      const values = [...prev.values];
      values[index] = 0;
      notes[index] = notes[index].includes(value)
        ? notes[index].filter((n) => n !== value)
        : [...notes[index], value].sort((a, b) => a - b);
      playSfx("note", settings.sound);
      const next = { ...prev, values, notes, usedNotes: true };
      stateRef.current = next;
      setState(next);
    },
    [completed, pushHistory, settings.sound],
  );

  const input = useCallback(
    (value: number) => {
      if (selected === null || paused || completed) return;
      if (noteMode) applyNote(selected, value);
      else applyValue(selected, value);
    },
    [selected, noteMode, applyNote, applyValue, paused, completed],
  );

  const erase = useCallback(() => {
    if (selected === null || paused || completed) return;
    const prev = stateRef.current;
    if (!prev || prev.puzzle[selected] !== 0) return;
    pushHistory({ values: [...prev.values], notes: prev.notes.map((n) => [...n]) });
    const values = [...prev.values];
    const notes = prev.notes.map((n) => [...n]);
    values[selected] = 0;
    notes[selected] = [];
    playSfx("erase", settings.sound);
    const next = { ...prev, values, notes };
    stateRef.current = next;
    setState(next);
  }, [selected, paused, completed, pushHistory, settings.sound]);

  const undo = useCallback(() => {
    const snap = undoStack.current.pop();
    if (!snap) return;
    setState((prev) => {
      if (!prev) return prev;
      redoStack.current.push({ values: [...prev.values], notes: prev.notes.map((n) => [...n]) });
      return { ...prev, values: snap.values, notes: snap.notes };
    });
    setHistoryTick((t) => t + 1);
  }, []);

  const redo = useCallback(() => {
    const snap = redoStack.current.pop();
    if (!snap) return;
    setState((prev) => {
      if (!prev) return prev;
      undoStack.current.push({ values: [...prev.values], notes: prev.notes.map((n) => [...n]) });
      return { ...prev, values: snap.values, notes: snap.notes };
    });
    setHistoryTick((t) => t + 1);
  }, []);

  const hint = useCallback(() => {
    if (!state || completed || paused) return;
    if (state.hintsLeft <= 0 || cooldown > 0) return;
    const empties = state.values
      .map((v, i) => ({ v, i }))
      .filter(({ v, i }) => state.puzzle[i] === 0 && v !== state.solution[i]);
    if (empties.length === 0) return;
    const target =
      selected !== null && state.puzzle[selected] === 0 && state.values[selected] !== state.solution[selected]
        ? selected
        : empties[Math.floor(Math.random() * empties.length)].i;

    pushHistory({ values: [...state.values], notes: state.notes.map((n) => [...n]) });
    setState((prev) => {
      if (!prev) return prev;
      const values = [...prev.values];
      const notes = prev.notes.map((n) => [...n]);
      values[target] = prev.solution[target];
      notes[target] = [];
      const next = { ...prev, values, notes, hintsLeft: prev.hintsLeft - 1, hintsUsed: prev.hintsUsed + 1 };
      if (next.values.every((v, i) => v === next.solution[i])) {
        window.setTimeout(() => finish(next), 120);
      }
      return next;
    });
    setSelected(target);
    setLastAction({ index: target, kind: "dica" });
    setCooldown(HINT_COOLDOWN);
    playSfx("hint", settings.sound);
  }, [state, completed, paused, cooldown, selected, pushHistory, settings.sound, finish]);

  const move = useCallback(
    (dr: number, dc: number) => {
      setSelected((prev) => {
        const size = spec.size;
        if (prev === null) return 0;
        const r = Math.min(size - 1, Math.max(0, Math.floor(prev / size) + dr));
        const c = Math.min(size - 1, Math.max(0, (prev % size) + dc));
        return r * size + c;
      });
    },
    [spec.size],
  );

  /* -------------------------------- teclado --------------------------------- */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const key = event.key;
      if (/^[1-9]$/.test(key)) {
        const value = Number(key);
        if (value <= spec.size) {
          event.preventDefault();
          input(value);
        }
        return;
      }
      switch (key) {
        case "ArrowUp":
          event.preventDefault();
          move(-1, 0);
          break;
        case "ArrowDown":
          event.preventDefault();
          move(1, 0);
          break;
        case "ArrowLeft":
          event.preventDefault();
          move(0, -1);
          break;
        case "ArrowRight":
          event.preventDefault();
          move(0, 1);
          break;
        case "Backspace":
        case "Delete":
        case "0":
          event.preventDefault();
          erase();
          break;
        case "n":
        case "N":
          setNoteMode((m) => !m);
          break;
        case "h":
        case "H":
          hint();
          break;
        case "z":
        case "Z":
          undo();
          break;
        case "y":
        case "Y":
          redo();
          break;
        case "p":
        case "P":
          setPaused((p) => !p);
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input, move, erase, hint, undo, redo, spec.size]);

  useEffect(() => {
    if (!lastAction) return;
    const id = window.setTimeout(() => setLastAction(null), 500);
    return () => window.clearTimeout(id);
  }, [lastAction]);

  return {
    spec,
    loading,
    state,
    selected,
    setSelected,
    paused,
    setPaused,
    completed,
    noteMode,
    setNoteMode,
    conflicts,
    givens,
    highlighted,
    remaining,
    input,
    erase,
    undo,
    redo,
    hint,
    cooldown,
    unlocked,
    lastAction,
    canUndo: undoStack.current.length > 0,
    canRedo: redoStack.current.length > 0,
    historyTick,
    difficultyLabel: DIFFICULTY_LABEL[config.difficulty],
  };
}
