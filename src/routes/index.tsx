import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Grid3X3, Play, Sparkles, Smartphone, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DIFFICULTIES, DIFFICULTY_LABEL, todayKey, type Difficulty, type Variant } from "@/game/sudoku";
import { isDailyDone, loadSave, type SavedGame } from "@/game/storage";
import { ControlsCard, HowToPlayCard, ModesCard, TipsCard } from "@/components/site/InfoCards";
import { InstallAppDialog } from "@/components/site/InstallAppDialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sudoku Sereno — jogue Sudoku clássico e mini online" },
      {
        name: "description",
        content:
          "Sudoku moderno e relaxante com quatro níveis, mini 6x6, anotações, dicas, desafio diário e estatísticas. Jogue no celular ou no computador.",
      },
      { property: "og:title", content: "Sudoku Sereno — jogue Sudoku clássico e mini online" },
      {
        property: "og:description",
        content: "Sudoku moderno e relaxante com quatro níveis, mini 6x6, anotações, dicas, desafio diário e estatísticas. Jogue no celular ou no computador.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const DIFFICULTY_HINT: Record<Difficulty, string> = {
  facil: "Muitas pistas, ritmo tranquilo",
  medio: "Exige varredura e atenção",
  dificil: "Poucas pistas, técnicas combinadas",
  especialista: "Só para mentes teimosas",
};

function Home() {
  const [variant, setVariant] = useState<Variant>("classic");
  const [saved, setSaved] = useState<SavedGame | null>(null);
  const [dailyDone, setDailyDone] = useState(false);

  useEffect(() => {
    setSaved(loadSave());
    setDailyDone(isDailyDone(todayKey()));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="rise-in text-center">
        <Badge variant="secondary" className="mb-4 gap-1">
          <Sparkles className="size-3" />
          Puzzles únicos gerados na hora
        </Badge>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
          Sudoku para relaxar a mente
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Clássico 9x9 e Mini 6x6, quatro níveis de dificuldade, anotações, dicas e desafio diário. Sem cadastro,
          sem pressa.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild size="lg" className="gap-2">
            <Link to="/jogar" search={{ variante: variant, nivel: "facil", diario: false, retomar: false }}>
              <Play className="size-4" />
              Jogar agora
            </Link>
          </Button>
          {saved && (
            <Button asChild size="lg" variant="outline" className="gap-2">
              <Link
                to="/jogar"
                search={{
                  variante: saved.variant,
                  nivel: saved.difficulty,
                  diario: saved.daily,
                  retomar: true,
                }}
              >
                Continuar partida
              </Link>
            </Button>
          )}
        </div>
        <p className="mt-4 flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Smartphone className="size-3" /> Smartphone
          </span>
          <span className="inline-flex items-center gap-1">
            <Monitor className="size-3" /> PC e notebook
          </span>
        </p>
      </section>

      <section className="mt-12 grid gap-5 md:grid-cols-2">
        <ModesCard>
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Tabuleiro</p>
              <div className="grid grid-cols-2 gap-2">
                <VariantButton active={variant === "classic"} onClick={() => setVariant("classic")} title="Clássico" subtitle="9x9" />
                <VariantButton active={variant === "mini"} onClick={() => setVariant("mini")} title="Mini" subtitle="6x6" />
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Dificuldade</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DIFFICULTIES.map((d) => (
                  <Button
                    key={d}
                    asChild
                    variant="outline"
                    className="h-auto flex-col items-start gap-0.5 py-3 text-left"
                  >
                    <Link to="/jogar" search={{ variante: variant, nivel: d, diario: false, retomar: false }}>
                      <span className="font-display text-base font-semibold text-foreground">
                        {DIFFICULTY_LABEL[d]}
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">{DIFFICULTY_HINT[d]}</span>
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </ModesCard>

        <div className="space-y-5">
          <Card className="overflow-hidden border-2 shadow-[var(--shadow-card)]">
            <div className="h-1.5 w-full bg-amber-soft" />
            <CardContent className="flex flex-col gap-3 pt-5">
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-amber-soft text-amber-soft-foreground">
                  <CalendarDays className="size-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold">Desafio diário</p>
                  <p className="text-sm text-muted-foreground">
                    Um puzzle novo por dia, igual para todo mundo.
                  </p>
                </div>
              </div>
              {dailyDone ? (
                <p className="rounded-lg bg-success/15 p-3 text-center text-sm">
                  Desafio de hoje concluído. Volte amanhã!
                </p>
              ) : (
                <Button asChild variant="secondary" className="gap-2">
                  <Link to="/jogar" search={{ variante: "classic", nivel: "dificil", diario: true, retomar: false }}>
                    <CalendarDays className="size-4" />
                    Jogar o desafio de hoje
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2 shadow-[var(--shadow-card)]">
            <div className="h-1.5 w-full bg-sage" />
            <CardContent className="flex flex-col gap-3 pt-5">
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sage text-sage-foreground">
                  <Grid3X3 className="size-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold">Jogue onde quiser</p>
                  <p className="text-sm text-muted-foreground">
                    Funciona no smartphone, no PC e no notebook. Instale como app ou use em tela cheia.
                  </p>
                </div>
              </div>
              <InstallAppDialog variant="secondary" />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-3">
        <HowToPlayCard />
        <ControlsCard />
        <TipsCard />
      </section>
    </div>
  );
}

function VariantButton({
  active,
  onClick,
  title,
  subtitle,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl border-2 p-3 text-left transition-colors",
        active ? "border-primary bg-primary/10" : "border-border hover:bg-muted",
      )}
    >
      <p className="font-display font-semibold text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </button>
  );
}
