import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Award, Flame, Lock, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DIFFICULTIES, DIFFICULTY_LABEL, formatTime } from "@/game/sudoku";
import { ACHIEVEMENTS, EMPTY_STATS, averageLabel, loadStats, type Stats } from "@/game/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/estatisticas")({
  head: () => ({
    meta: [
      { title: "Estatísticas e conquistas — Sudoku Sereno" },
      {
        name: "description",
        content:
          "Acompanhe seu tempo médio por dificuldade, melhores tempos, puzzles concluídos, sequência do desafio diário e conquistas.",
      },
      { property: "og:title", content: "Estatísticas e conquistas do Sudoku" },
      {
        property: "og:description",
        content: "Tempo médio, melhores tempos, puzzles concluídos e conquistas desbloqueadas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Estatisticas,
});

function Estatisticas() {
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);

  useEffect(() => {
    setStats(loadStats());
  }, []);

  const total = DIFFICULTIES.reduce((acc, d) => acc + stats.perDifficulty[d].completed, 0);
  const flawless = DIFFICULTIES.reduce((acc, d) => acc + stats.perDifficulty[d].flawless, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Button asChild variant="ghost" size="sm" className="mb-4 gap-1">
        <Link to="/">
          <ArrowLeft className="size-4" />
          Início
        </Link>
      </Button>

      <h1 className="font-display text-3xl font-semibold">Estatísticas</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Tudo fica salvo neste dispositivo, sem cadastro nem envio de dados.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <SummaryCard icon={<Trophy className="size-5" />} label="Puzzles concluídos" value={String(total)} />
        <SummaryCard icon={<Award className="size-5" />} label="Sem nenhum erro" value={String(flawless)} />
        <SummaryCard
          icon={<Flame className="size-5" />}
          label="Sequência diária"
          value={`${stats.dailyStreak} dia(s)`}
        />
      </div>

      <Card className="mt-6 border-2">
        <CardHeader>
          <CardTitle className="font-display text-lg">Por dificuldade</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 font-medium">Nível</th>
                <th className="pb-2 font-medium">Concluídos</th>
                <th className="pb-2 font-medium">Tempo médio</th>
                <th className="pb-2 font-medium">Melhor tempo</th>
                <th className="pb-2 font-medium">Sem erros</th>
              </tr>
            </thead>
            <tbody>
              {DIFFICULTIES.map((d) => {
                const s = stats.perDifficulty[d];
                return (
                  <tr key={d} className="border-b last:border-0">
                    <td className="py-2 font-medium">{DIFFICULTY_LABEL[d]}</td>
                    <td className="num py-2">{s.completed}</td>
                    <td className="num py-2">{averageLabel(s)}</td>
                    <td className="num py-2">{s.bestSeconds === null ? "—" : formatTime(s.bestSeconds)}</td>
                    <td className="num py-2">{s.flawless}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <h2 className="mt-10 font-display text-2xl font-semibold">Conquistas</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const done = stats.achievements.includes(a.id);
          return (
            <div
              key={a.id}
              className={cn(
                "flex gap-3 rounded-xl border-2 p-4 transition-colors",
                done ? "border-success/40 bg-success/10" : "bg-muted/40",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg",
                  done ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Award className="size-5" /> : <Lock className="size-4" />}
              </span>
              <div>
                <p className="font-medium">{a.title}</p>
                <p className="text-sm text-muted-foreground">{a.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="border-2">
      <CardContent className="flex items-center gap-3 pt-6">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </span>
        <div>
          <p className="num font-display text-2xl font-semibold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
