import { useEffect, useState } from "react";
import { Pause, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "tealearn-reduce-motion";

function readStoredPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * Liga/desliga as animações da interface. Útil para quem tem sensibilidade a
 * movimento (comum no TEA). A escolha fica salva no navegador.
 */
export function MotionToggle() {
  const [reduced, setReduced] = useState(readStoredPreference);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduced);

    try {
      localStorage.setItem(STORAGE_KEY, String(reduced));
    } catch {
      // Sem acesso ao localStorage: a preferência vale só nesta sessão.
    }
  }, [reduced]);

  const label = reduced ? "Ativar animações" : "Reduzir movimento";

  return (
    <Button
      variant="outline"
      size="icon"
      className="size-10 rounded-2xl"
      aria-label={label}
      aria-pressed={reduced}
      title={label}
      onClick={() => setReduced((current) => !current)}
    >
      {reduced ? <Pause size={18} /> : <Sparkles size={18} />}
    </Button>
  );
}
