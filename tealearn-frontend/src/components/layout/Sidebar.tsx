import { BookOpen, LayoutDashboard, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";

import { Brand } from "@/components/common/Brand";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

// As rotas /adaptations e /profile já existem em AppRoutes; basta
// adicionar os itens aqui quando forem liberadas no menu.
const MENU_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: BookOpen, label: "Materiais", path: "/materials" },
];

interface SidebarContentProps {
  /** Chamado ao navegar/sair (usado para fechar o menu no celular). */
  onNavigate?: () => void;
}

/** Conteúdo do menu lateral, compartilhado entre desktop e mobile. */
export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const { logout } = useAuth();

  function handleLogout() {
    onNavigate?.();
    logout();
  }

  return (
    <div className="flex h-full flex-col px-5 py-6">
      {/* Logo */}
      <div className="mb-10">
        <Brand />

        <p className="mt-1 text-sm text-muted-foreground">
          Plataforma Adaptativa
        </p>
      </div>

      {/* Menu */}
      <nav className="flex flex-1 flex-col gap-2" aria-label="Menu principal">
        {MENU_ITEMS.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
      >
        <LogOut size={18} />
        Sair
      </button>
    </div>
  );
}

/** Menu lateral fixo (visível apenas em telas grandes). */
export function Sidebar() {
  return (
    <aside className="hidden h-screen w-72 shrink-0 border-r border-border bg-card lg:block">
      <SidebarContent />
    </aside>
  );
}
