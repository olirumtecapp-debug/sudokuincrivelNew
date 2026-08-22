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
