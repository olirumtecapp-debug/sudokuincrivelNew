import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportPixDialog } from "./SupportPixDialog";
import { InstallAppDialog } from "./InstallAppDialog";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-card/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-8 text-center">
        <p className="text-sm font-medium text-foreground">
          Sudoku Sereno · Raciocínio, Lógica e Foco
        </p>
        <p className="text-xs text-muted-foreground">Versão 100% Gratuita · Jogue direto no navegador</p>
      </div>
    </footer>
  );
}
