import { Outlet, useLocation } from "react-router-dom";

import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

/**
 * Estrutura das páginas autenticadas: menu lateral + cabeçalho + conteúdo.
 * O espaçamento e a largura máxima do conteúdo ficam aqui, então as páginas
 * não precisam repetir `p-8` nem `min-h-screen`.
 */
export function ProtectedLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex h-dvh bg-background">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {/* `key` faz a página entrar com um fade suave a cada troca de rota */}
            <div key={pathname} className="animate-fade-up">
              <Outlet />
            </div>

            <footer className="mt-12 pb-2 text-center text-xs text-muted-foreground">
              © TeaLearn — feito com calma
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
}
