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
          
          </SupportPixDialog>
        </div>
      </div>
    </header>
  );
}
