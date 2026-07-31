import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportPixDialog } from "./SupportPixDialog";
import { InstallAppDialog } from "./InstallAppDialog";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-card/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">
          Jogue no smartphone, no computador ou no notebook — o mesmo endereço funciona em todos os aparelhos.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <InstallAppDialog />
          <SupportPixDialog>
            <Button variant="outline" className="gap-2">
              <Heart className="size-4 fill-destructive text-destructive" />
              Apoiar o projeto
            </Button>
          </SupportPixDialog>
        </div>
        <p className="text-xs text-muted-foreground">Só diversão · Sem apostas reais</p>
      </div>
    </footer>
  );
}
