import { cn } from "@/lib/utils";
import type { BoardSpec } from "@/game/sudoku";

interface BoardProps {
  spec: BoardSpec;
  values: number[];
  givens: boolean[];
  notes: number[][];
  solution: number[];
  selected: number | null;
  onSelect: (index: number) => void;
  highlighted: Set<number>;
  conflicts: Set<number>;
  highlightPeers: boolean;
  paused: boolean;
  lastAction: { index: number; kind: "ok" | "erro" | "dica" } | null;
  completed: boolean;
}

export function Board({
  spec,
  values,
  givens,
  notes,
  solution,
  selected,
  onSelect,
  highlighted,
  conflicts,
  highlightPeers,
  paused,
  lastAction,
  completed,
}: BoardProps) {
  const { size, boxW, boxH } = spec;
  const selectedValue = selected !== null ? values[selected] : 0;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border-2 border-grid-line-strong bg-card p-1 shadow-[var(--shadow-soft)] transition-all",
        completed && "ring-4 ring-success/40",
      )}
      style={{ aspectRatio: "1 / 1" }}
    >
      <div
        className="grid h-full w-full gap-px"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        aria-hidden={paused}
      >
        {values.map((value, index) => {
          const r = Math.floor(index / size);
          const c = index % size;
          const isGiven = givens[index];
          const isSelected = selected === index;
          const isPeer = highlightPeers && highlighted.has(index);
          const isSame = highlightPeers && value !== 0 && value === selectedValue && !isSelected;
          const isWrong = value !== 0 && !isGiven && (value !== solution[index] || conflicts.has(index));
          const animate = lastAction?.index === index ? lastAction.kind : null;

          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Linha ${r + 1}, coluna ${c + 1}${value ? `, valor ${value}` : ", vazia"}`}
              className={cn(
                "num relative flex items-center justify-center rounded-[3px] bg-cell font-medium text-foreground transition-colors duration-150 outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring",
                isGiven && "bg-cell-given font-semibold",
                isPeer && !isSelected && "bg-cell-peer",
                isSame && "bg-cell-same",
                isWrong && "bg-cell-error text-cell-error-foreground",
                isSelected && "bg-cell-selected",
                animate === "ok" && "grid-cell-pop",
                animate === "erro" && "grid-cell-shake",
                animate === "dica" && "grid-cell-pop bg-cell-hint",
                c % boxW === 0 && c !== 0 && "border-l-2 border-l-grid-line-strong",
                r % boxH === 0 && r !== 0 && "border-t-2 border-t-grid-line-strong",
              )}
              style={{
                fontSize: `calc(${100 / size}cqw * 0.5)`,
              }}
            >
              {value !== 0 ? (
                <span
                  className="leading-none"
                  style={{ fontSize: `calc(min(4.2vh, 5vw) * var(--cell-font-scale) * ${9 / size})` }}
                >
                  {value}
                </span>
              ) : notes[index]?.length ? (
                <span
                  className="grid h-full w-full p-[6%] text-muted-foreground"
                  style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
                >
                  {Array.from({ length: 9 }, (_, i) => i + 1)
                    .filter((n) => n <= size)
                    .map((n) => (
                      <span
                        key={n}
                        className="flex items-center justify-center leading-none"
                        style={{ fontSize: `calc(min(1.5vh, 1.8vw) * var(--cell-font-scale))` }}
                      >
                        {notes[index].includes(n) ? n : ""}
                      </span>
                    ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {paused && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-card/95 backdrop-blur-sm">
          <p className="font-display text-2xl font-semibold">Jogo pausado</p>
          <p className="text-sm text-muted-foreground">Respire fundo. O tabuleiro espera por você.</p>
        </div>
      )}
    </div>
  );
}
