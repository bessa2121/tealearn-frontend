import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-error";
import { renameAdaptation } from "@/services/modules/material.service";
import type { AdaptationHistory } from "@/types/material";

interface Props {
  materialId: number;
  adaptation: AdaptationHistory | null;
  onClose: () => void;
  onRenamed: (adaptation: AdaptationHistory) => void;
}

export function RenameAdaptationDialog({
  materialId,
  adaptation,
  onClose,
  onRenamed,
}: Props) {
  // O conteúdo só existe enquanto há uma adaptação selecionada; assim o
  // campo sempre começa com o título atual dela.
  return (
    <Dialog open={adaptation !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-3xl">
        {adaptation && (
          <RenameForm
            key={adaptation.id}
            materialId={materialId}
            adaptation={adaptation}
            onClose={onClose}
            onRenamed={onRenamed}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface RenameFormProps extends Omit<Props, "adaptation"> {
  adaptation: AdaptationHistory;
}

function RenameForm({
  materialId,
  adaptation,
  onClose,
  onRenamed,
}: RenameFormProps) {
  const [title, setTitle] = useState(adaptation.title ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = title.trim();

    if (trimmed.length < 3) {
      toast.error("O título precisa ter pelo menos 3 caracteres");
      return;
    }

    try {
      setSaving(true);

      const updated = await renameAdaptation(materialId, adaptation.id, trimmed);

      toast.success("Título atualizado!");
      onRenamed(updated);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(getApiErrorMessage(error, "Erro ao renomear adaptação"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Renomear adaptação</DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="adaptation-title">Título</Label>

          <Input
            id="adaptation-title"
            value={title}
            maxLength={150}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11 rounded-2xl"
          />
        </div>

        <Button
          type="submit"
          className="h-11 w-full rounded-2xl"
          disabled={saving}
        >
          {saving ? "Salvando..." : "Salvar título"}
        </Button>
      </form>
    </>
  );
}
