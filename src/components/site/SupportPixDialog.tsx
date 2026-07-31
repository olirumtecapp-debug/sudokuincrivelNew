import { useState, type ReactNode } from "react";
import { Check, Copy, Heart } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const PIX_CODE =
  "00020101021126580014br.gov.bcb.pix0136ccc2fd5a-cc51-4626-ac9b-8010315042f55204000053039865802BR5924MURILO FERREIRA DA SILVA6009SAO PAULO622905251KYF6GJBG4K0TVYH7QKHP9TSD63042519";

export function SupportPixDialog({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PIX_CODE);
    } catch {
      const el = document.createElement("textarea");
      el.value = PIX_CODE;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 4000);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children ?? (
          <Button variant="outline" className="gap-2">
            <Heart className="size-4 fill-destructive text-destructive" />
            Apoiar o projeto
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="size-5 fill-destructive text-destructive" />
            Apoiar o projeto
          </DialogTitle>
          <DialogDescription>
            O jogo é e sempre será gratuito. Se ele te trouxe alguns minutos de calma, você pode ajudar com
            qualquer valor via PIX.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border bg-muted/50 p-4">
          <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <span className="text-muted-foreground">Banco</span>
            <span className="font-medium">Banco C6</span>
            <span className="text-muted-foreground">Favorecido</span>
            <span className="font-medium">Murilo Ferreira da Silva</span>
            <span className="text-muted-foreground">Cidade</span>
            <span className="font-medium">São Paulo</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">PIX copia e cola</p>
          <p className="max-h-24 overflow-y-auto break-all rounded-lg border bg-card p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
            {PIX_CODE}
          </p>
          <Button onClick={copy} className="w-full gap-2">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Código PIX copiado!" : "Copiar código PIX"}
          </Button>
          {copied && (
            <p className="rise-in rounded-lg bg-success/15 p-3 text-center text-sm text-foreground">
              Código PIX copiado! <br />
              <span className="text-muted-foreground">Banco C6 · Murilo Ferreira da Silva</span>
            </p>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">Só diversão · Sem apostas reais</p>
      </DialogContent>
    </Dialog>
  );
}
