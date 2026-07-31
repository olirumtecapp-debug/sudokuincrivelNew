import { BookOpen, Gamepad2, Keyboard, Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function InfoCard({
  icon,
  title,
  accent,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden border-2 shadow-[var(--shadow-card)]">
      <div className={cn("h-1.5 w-full", accent)} />
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-display text-lg">
          <span className={cn("flex size-9 items-center justify-center rounded-xl", accent)}>{icon}</span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">{children}</CardContent>
    </Card>
  );
}

export function HowToPlayCard() {
  return (
    <InfoCard
      icon={<BookOpen className="size-5 text-primary-foreground" />}
      title="Como jogar"
      accent="bg-primary text-primary-foreground"
    >
      <ul className="space-y-2">
        <li>Preencha as casas vazias com números de 1 a 9.</li>
        <li>Cada linha deve conter todos os números, sem repetir.</li>
        <li>Cada coluna também não pode ter números repetidos.</li>
        <li>Cada quadrado 3x3 precisa dos números completos, sem repetição.</li>
        <li>No Mini Sudoku 6x6 valem as mesmas regras, com números de 1 a 6.</li>
      </ul>
    </InfoCard>
  );
}

export function ControlsCard() {
  return (
    <InfoCard
      icon={<Keyboard className="size-5 text-sage-foreground" />}
      title="Controles"
      accent="bg-sage text-sage-foreground"
    >
      <ul className="space-y-2">
        <li>Toque numa casa e escolha o número no teclado da tela.</li>
        <li>
          No computador: teclas <b>1–9</b> para preencher, <b>setas</b> para navegar, <b>Backspace</b> para apagar.
        </li>
        <li>
          <b>N</b> ativa o modo de anotações, <b>H</b> pede uma dica.
        </li>
        <li>
          <b>Z</b> desfaz, <b>Y</b> refaz e <b>P</b> pausa a partida.
        </li>
      </ul>
    </InfoCard>
  );
}

export function TipsCard() {
  return (
    <InfoCard
      icon={<Lightbulb className="size-5 text-amber-soft-foreground" />}
      title="Dicas e estratégias"
      accent="bg-amber-soft text-amber-soft-foreground"
    >
      <ul className="space-y-2">
        <li>
          <b>Varredura:</b> escolha um número e procure onde ele só pode caber em cada bloco.
        </li>
        <li>
          <b>Candidato único:</b> se uma casa aceita apenas um número, ele é a resposta.
        </li>
        <li>
          <b>Posição única:</b> se um número só cabe numa casa da linha, coluna ou bloco, preencha.
        </li>
        <li>
          <b>Pares nus:</b> duas casas com os mesmos dois candidatos eliminam esses números das vizinhas.
        </li>
        <li>Use as anotações para não perder o raciocínio entre uma sessão e outra.</li>
      </ul>
    </InfoCard>
  );
}

export function ModesCard({ children }: { children: React.ReactNode }) {
  return (
    <InfoCard
      icon={<Gamepad2 className="size-5 text-accent-foreground" />}
      title="Modos de jogo"
      accent="bg-accent text-accent-foreground"
    >
      {children}
    </InfoCard>
  );
}
