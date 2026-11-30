import { Loader2 } from "lucide-react";

export function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
      <div className="rounded-3xl bg-primary/10 p-5">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>

      <h2 className="text-xl font-semibold text-foreground">TeaLearn</h2>

      <p className="text-muted-foreground">Carregando...</p>
    </div>
  );
}
