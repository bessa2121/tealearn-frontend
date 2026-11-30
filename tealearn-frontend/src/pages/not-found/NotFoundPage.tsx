import { Link } from "react-router-dom";

import { PuzzlePiece } from "@/components/common/PuzzlePiece";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <PuzzlePiece color="#8B5CF6" className="h-24 w-24 animate-float" />

      <h1 className="text-2xl font-semibold text-foreground">
        Ops, essa peça não está aqui
      </h1>

      <p className="max-w-sm text-muted-foreground">
        A página que você procura não existe ou foi movida. Vamos voltar ao
        início?
      </p>

      <Button asChild className="h-11 rounded-2xl px-6">
        <Link to="/">Voltar ao início</Link>
      </Button>
    </div>
  );
}
