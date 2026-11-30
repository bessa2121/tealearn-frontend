import { Outlet } from "react-router-dom";

import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

/**
 * Estrutura das páginas autenticadas: menu lateral + cabeçalho + conteúdo.
 * O espaçamento e a largura máxima do conteúdo ficam aqui, então as páginas
 * não precisam repetir `p-8` nem `min-h-screen`.
 */
export function ProtectedLayout() {
  return (
    <div className="flex h-dvh bg-background">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
