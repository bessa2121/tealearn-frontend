import { Bell } from "lucide-react";
import { useLocation } from "react-router-dom";

import { MotionToggle } from "@/components/theme/MotionToggle";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";

import { MobileNav } from "./MobileNav";

/** Título exibido no topo de acordo com a rota atual. */
function getSectionTitle(pathname: string) {
  if (pathname === "/") return "Dashboard";
  if (pathname.startsWith("/materials/")) return "Detalhes do material";
  if (pathname.startsWith("/materials")) return "Materiais";
  if (pathname.startsWith("/adaptations")) return "IA Adaptativa";
  if (pathname.startsWith("/profile")) return "Perfil";

  return "TeaLearn";
}

export function Header() {
  const { pathname } = useLocation();

  return (
    <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNav />

        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold text-foreground">
            {getSectionTitle(pathname)}
          </h2>

          <p className="hidden truncate text-sm text-muted-foreground sm:block">
            Gerencie seus materiais adaptativos
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <MotionToggle />

        <ThemeToggle />

        <Button
          variant="outline"
          size="icon"
          className="size-10 rounded-2xl"
          aria-label="Notificações"
        >
          <Bell size={18} />
        </Button>

        <div className="hidden items-center gap-3 rounded-2xl bg-muted px-4 py-2 sm:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
            P
          </div>

          <div>
            <p className="text-sm font-medium text-foreground">Professor</p>
            <p className="text-xs text-muted-foreground">Educador</p>
          </div>
        </div>
      </div>
    </header>
  );
}
