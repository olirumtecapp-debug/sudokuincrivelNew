import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Maximize,
  Minimize,
  Pause,
  Play,
  RefreshCw,
  Settings2,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Board } from "@/components/sudoku/Board";
import { Numpad } from "@/components/sudoku/Numpad";
import { Controls } from "@/components/sudoku/Controls";
import { useSudokuGame } from "@/hooks/useSudokuGame";
import { useSettings } from "@/hooks/useSettings";
import { useFullscreen } from "@/hooks/useFullscreen";
import {
  DIFFICULTIES,
  DIFFICULTY_LABEL,
  formatTime,
  type Difficulty,
  type Variant,
} from "@/game/sudoku";
import type { FontScale, ThemeMode } from "@/game/storage";
import { cn } from "@/lib/utils";

interface JogarSearch {
  variante: Variant;
  nivel: Difficulty;
  diario: boolean;
  retomar: boolean;
}

export const Route = createFileRoute("/jogar")({
  validateSearch: (search: Record<string, unknown>): JogarSearch => ({
    variante: search.variante === "mini" ? "mini" : "classic",
    nivel: DIFFICULTIES.includes(search.nivel as Difficulty) ? (search.nivel as Difficulty) : "facil",
    diario: search.diario === true || search.diario === "true",
    retomar: search.retomar === true || search.retomar === "true",
  }),
  head: () => ({
    meta: [
      { title: "Jogar Sudoku — tabuleiro clássico e mini" },
      {
        name: "description",
        content:
          "Tabuleiro de Sudoku com validação em tempo real, anotações, dicas, desfazer e refazer, timer e pausa.",
      },
      { property: "og:title", content: "Jogar Sudoku online" },
      {
        property: "og:description",
        content: "Sudoku com anotações, dicas, timer e pausa. Jogue no celular ou no computador.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Jogar,
});

function Jogar() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { settings, update } = useSettings();
  const { isFullscreen, toggle, supported } = useFullscreen();
  const [nonce, setNonce] = useState(0);

  const config = useMemo(
    () => ({ variant: search.variante, difficulty: search.nivel, daily: search.diario }),
    [search.variante, search.nivel, search.diario],
  );

  const game = useSudokuGame(config, search.retomar && nonce === 0);

  const restart = () => {
    setNonce((n) => n + 1);
    navigate({
      to: "/jogar",
      search: { ...search, retomar: false },
      replace: true,
    });
    window.location.reload();
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4 sm:py-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="ghost" size="sm" className="gap-1">
          <Link to="/">
            <ArrowLeft className="size-4" />
            Início
          </Link>
        </Button>
        <Badge variant="secondary">{search.variante === "mini" ? "Mini 6x6" : "Clássico 9x9"}</Badge>
        <Badge variant="outline">{DIFFICULTY_LABEL[search.nivel]}</Badge>
        {search.diario && <Badge className="bg-amber-soft text-amber-soft-foreground">Desafio diário</Badge>}

        <div className="ml-auto flex items-center gap-1">
          {settings.timer && (
            <span className="num flex items-center gap-1 rounded-lg bg-muted px-2 py-1 text-sm font-medium">
              <Timer className="size-4 text-muted-foreground" />
              {formatTime(game.state?.seconds ?? 0)}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => game.setPaused((p) => !p)}
            aria-label={game.paused ? "Retomar" : "Pausar"}
            disabled={game.completed}
          >
            {game.paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => update({ sound: !settings.sound })}
            aria-label={settings.sound ? "Desativar som" : "Ativar som"}
          >
            {settings.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </Button>
          {supported && (
            <Button variant="ghost" size="icon" onClick={toggle} aria-label="Tela cheia">
              {isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </Button>
          )}
          <SettingsDialog />
          <Button variant="ghost" size="icon" onClick={restart} aria-label="Novo puzzle">
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      {game.loading || !game.state ? (
        <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground">
          <RefreshCw className="size-6 animate-spin" />
          <p>Gerando um puzzle único para você…</p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="mx-auto w-full max-w-[min(92vw,68vh)] lg:max-w-none">
            <Board
              spec={game.spec}
              values={game.state.values}
              givens={game.givens}
              notes={game.state.notes}
              solution={game.state.solution}
              selected={game.selected}
              onSelect={game.setSelected}
              highlighted={game.highlighted}
              conflicts={game.conflicts}
              highlightPeers={settings.highlightPeers}
              paused={game.paused && !game.completed}
              lastAction={game.lastAction}
              completed={game.completed}
            />
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Erros: {game.state.mistakes} · Dicas restantes: {game.state.hintsLeft}
              {game.noteMode && " · Modo anotações ativo"}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Controls
              noteMode={game.noteMode}
              onToggleNotes={() => game.setNoteMode((m) => !m)}
              onErase={game.erase}
              onUndo={game.undo}
              onRedo={game.redo}
              onHint={game.hint}
              canUndo={game.canUndo}
              canRedo={game.canRedo}
              hintsLeft={game.state.hintsLeft}
              cooldown={game.cooldown}
              disabled={game.paused || game.completed}
            />
            <Numpad
              size={game.spec.size}
              remaining={game.remaining}
              onInput={game.input}
              noteMode={game.noteMode}
              disabled={game.paused || game.completed}
            />
            <p className="hidden text-xs text-muted-foreground lg:block">
              Atalhos: 1–9 preenche · setas navegam · Backspace apaga · N notas · H dica · Z desfaz · Y refaz · P
              pausa.
            </p>
          </div>
        </div>
      )}

      <Dialog open={game.completed}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-2xl">
              <Check className="size-6 text-success" />
              Puzzle concluído!
            </DialogTitle>
            <DialogDescription>
              {DIFFICULTY_LABEL[search.nivel]} · {formatTime(game.state?.seconds ?? 0)} ·{" "}
              {game.state?.mistakes ?? 0} erro(s)
            </DialogDescription>
          </DialogHeader>

          {game.unlocked.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Conquistas desbloqueadas
              </p>
              {game.unlocked.map((a) => (
                <div key={a.id} className="rounded-lg border bg-muted/50 p-3 text-sm">
                  <p className="font-medium">{a.title}</p>
                  <p className="text-muted-foreground">{a.description}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Button onClick={restart} className="gap-2">
              <RefreshCw className="size-4" />
              Novo puzzle
            </Button>
            <Button asChild variant="outline">
              <Link to="/estatisticas">Ver estatísticas</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/">Voltar ao início</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SettingsDialog() {
  const { settings, update } = useSettings();
  const themes: { value: ThemeMode; label: string }[] = [
    { value: "claro", label: "Claro" },
    { value: "escuro", label: "Escuro" },
    { value: "contraste", label: "Alto contraste" },
  ];
  const scales: { value: FontScale; label: string }[] = [
    { value: "pequeno", label: "A-" },
    { value: "normal", label: "A" },
    { value: "grande", label: "A+" },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Ajustes">
          <Settings2 className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Ajustes</DialogTitle>
          <DialogDescription>Deixe o jogo do seu jeito.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium">Tema</p>
            <div className="grid grid-cols-3 gap-2">
              {themes.map((t) => (
                <Button
                  key={t.value}
                  size="sm"
                  variant={settings.theme === t.value ? "default" : "outline"}
                  onClick={() => update({ theme: t.value })}
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Tamanho dos números</p>
            <div className="grid grid-cols-3 gap-2">
              {scales.map((s) => (
                <Button
                  key={s.value}
                  size="sm"
                  variant={settings.fontScale === s.value ? "default" : "outline"}
                  onClick={() => update({ fontScale: s.value })}
                  className={cn(s.value === "grande" && "text-lg")}
                >
                  {s.label}
                </Button>
              ))}
            </div>
          </div>

          <ToggleRow
            id="timer"
            label="Mostrar timer"
            checked={settings.timer}
            onChange={(v) => update({ timer: v })}
          />
          <ToggleRow
            id="sound"
            label="Efeitos sonoros"
            checked={settings.sound}
            onChange={(v) => update({ sound: v })}
          />
          <ToggleRow
            id="peers"
            label="Destacar linha, coluna e bloco"
            checked={settings.highlightPeers}
            onChange={(v) => update({ highlightPeers: v })}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <Label htmlFor={id} className="text-sm font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
