import { Eraser, Lightbulb, Pencil, Redo2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ControlsProps {
  noteMode: boolean;
  onToggleNotes: () => void;
  onErase: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  canUndo: boolean;
  canRedo: boolean;
  hintsLeft: number;
  cooldown: number;
  disabled: boolean;
}

export function Controls({
  noteMode,
  onToggleNotes,
  onErase,
  onUndo,
  onRedo,
  onHint,
  canUndo,
  canRedo,
  hintsLeft,
  cooldown,
  disabled,
}: ControlsProps) {
  const hintDisabled = disabled || hintsLeft <= 0 || cooldown > 0;

  return (
    <div className="grid grid-cols-5 gap-2">
      <ControlButton label="Desfazer" onClick={onUndo} disabled={disabled || !canUndo}>
        <Undo2 className="size-5" />
      </ControlButton>
      <ControlButton label="Refazer" onClick={onRedo} disabled={disabled || !canRedo}>
        <Redo2 className="size-5" />
      </ControlButton>
      <ControlButton label="Apagar" onClick={onErase} disabled={disabled}>
        <Eraser className="size-5" />
      </ControlButton>
      <ControlButton label={noteMode ? "Notas ON" : "Notas"} onClick={onToggleNotes} disabled={disabled} active={noteMode}>
        <Pencil className="size-5" />
      </ControlButton>
      <ControlButton
        label={cooldown > 0 ? `${cooldown}s` : `Dica (${hintsLeft})`}
        onClick={onHint}
        disabled={hintDisabled}
      >
        <Lightbulb className="size-5" />
      </ControlButton>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      onClick={onClick}
      disabled={disabled}
      className={cn("h-16 flex-col gap-1 px-1 text-[11px] font-medium transition-transform active:scale-95")}
    >
      {children}
      <span className="truncate">{label}</span>
    </Button>
  );
}
