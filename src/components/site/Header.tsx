import { Link } from "@tanstack/react-router";
import { BarChart3, Grid3X3, Heart, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportPixDialog } from "./SupportPixDialog";
import { InstallAppDialog } from "./InstallAppDialog";
import { useFullscreen } from "@/hooks/useFullscreen";

export function Header() {
  const { isFullscreen, toggle, supported } = useFullscreen();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Grid3X3 className="size-5" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Sudoku</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 sm:flex">
          <Button asChild variant="ghost" size="sm">
            <Link to="/jogar">Jogar</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/estatisticas">Estatísticas</Link>
          </Button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {supported && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
              title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
            >
              {isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </Button>
          )}
          <Button asChild variant="ghost" size="icon" className="sm:hidden" aria-label="Estatísticas">
            <Link to="/estatisticas">
              <BarChart3 className="size-4" />
            </Link>
          </Button>
          <div className="hidden md:block">
            <InstallAppDialog />
          </div>
          <SupportPixDialog>
            <Button variant="secondary" size="icon" aria-label="Apoiar o projeto" title="Apoiar o projeto">
              <Heart className="size-4 fill-destructive text-destructive" />
            </Button>
          </SupportPixDialog>
        </div>
      </div>
    </header>
  );
}
