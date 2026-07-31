import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface NumpadProps {
  size: number;
  remaining: Record<number, number>;
  onInput: (value: number) => void;
  noteMode: boolean;
  disabled: boolean;
}

export function Numpad({ size, remaining, onInput, noteMode, disabled }: NumpadProps) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${size > 6 ? 5 : 3}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: size }, (_, i) => i + 1).map((n) => {
        const done = (remaining[n] ?? 0) <= 0;
        return (
          <Button
            key={n}
            variant={noteMode ? "outline" : "secondary"}
            disabled={disabled}
            onClick={() => onInput(n)}
            className={cn(
              "num h-14 flex-col gap-0 text-2xl font-semibold transition-transform active:scale-95",
              noteMode && "border-dashed text-lg",
              done && "opacity-40",
            )}
          >
            {n}
            <span className="text-[10px] font-normal text-muted-foreground">
              {done ? "ok" : `${remaining[n] ?? 0}`}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
