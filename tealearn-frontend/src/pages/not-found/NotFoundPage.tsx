import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">
        Página não encontrada
      </h1>

      <Button asChild className="h-11 rounded-2xl px-6">
        <Link to="/">Voltar ao início</Link>
      </Button>
    </div>
  );
}
