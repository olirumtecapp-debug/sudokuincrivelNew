import { useEffect, useState } from "react";
import { Check, Copy, Download, Laptop, Monitor, Smartphone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

export function InstallAppDialog({ variant = "outline" }: { variant?: "outline" | "default" | "secondary" }) {
  const { canInstall, install, installed, isIOS } = useInstallPrompt();
  const [address, setAddress] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setAddress(window.location.origin);
  }, []);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      /* clipboard bloqueado */
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant} className="gap-2">
          <Download className="size-4" />
          Instalar app
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Jogue no celular e no computador</DialogTitle>
          <DialogDescription>
            O Sudoku funciona direto no navegador e também pode ser instalado como aplicativo, abrindo em tela
            cheia e sem barra de endereço.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border bg-muted/50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Endereço do jogo</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border bg-card px-3 py-2 text-sm">{address || "—"}</code>
            <Button variant="secondary" size="icon" onClick={copyAddress} aria-label="Copiar endereço">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Abra este endereço no navegador do computador ou do celular para jogar em qualquer aparelho.
          </p>
        </div>

        {installed ? (
          <p className="rounded-lg bg-success/15 p-3 text-center text-sm">App já instalado neste dispositivo.</p>
        ) : canInstall ? (
          <Button onClick={install} className="w-full gap-2">
            <Download className="size-4" />
            Instalar agora
          </Button>
        ) : null}

        <div className="space-y-3 text-sm">
          <Step
            icon={<Monitor className="size-4" />}
            title="Windows, Mac ou Linux (Chrome / Edge)"
            text="Clique no ícone de instalar na barra de endereço, ou menu ⋮ → Instalar Sudoku / Adicionar à área de trabalho."
          />
          <Step
            icon={<Smartphone className="size-4" />}
            title="Android (Chrome)"
            text="Toque em ⋮ → Instalar aplicativo / Adicionar à tela inicial."
          />
          <Step
            icon={<Smartphone className="size-4" />}
            title="iPhone e iPad (Safari)"
            text="Toque em Compartilhar → Adicionar à Tela de Início → Adicionar."
          />
          <Step
            icon={<Laptop className="size-4" />}
            title="Prefere não instalar?"
            text="Sem problema: use o botão de tela cheia dentro do jogo para uma experiência sem distrações."
          />
        </div>

        {isIOS && (
          <p className="text-center text-xs text-muted-foreground">
            No iPhone a instalação é feita apenas pelo Safari, usando o botão Compartilhar.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Step({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-xl border p-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        {icon}
      </span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
