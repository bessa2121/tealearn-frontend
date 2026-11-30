import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  getMaterialById,
  updateMaterial,
} from "@/services/modules/material.service";
import type { MaterialDetails } from "@/types/material";

interface Props {
  /** Id do material a editar. `null` mantém o diálogo fechado. */
  materialId: number | null;
  onClose: () => void;
  onSaved: (material: MaterialDetails) => void;
}

export function EditMaterialDialog({ materialId, onClose, onSaved }: Props) {
  return (
    <Dialog open={materialId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-3xl">
        {materialId !== null && (
          <EditForm
            key={materialId}
            materialId={materialId}
            onClose={onClose}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface EditFormProps {
  materialId: number;
  onClose: () => void;
  onSaved: (material: MaterialDetails) => void;
}

function EditForm({ materialId, onClose, onSaved }: EditFormProps) {
  const [original, setOriginal] = useState<MaterialDetails | null>(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Guarda o onClose mais recente sem refazer a busca a cada renderização.
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    let ignore = false;

    getMaterialById(materialId, { silent: true })
      .then((material) => {
        if (ignore) return;

        setOriginal(material);
        setTitle(material.title);
        setText(material.originalText);
      })
      .catch((error) => {
        console.error(error);

        if (ignore) return;

        toast.error("Erro ao carregar o material");
        onCloseRef.current();
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [materialId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!original) return;

    const trimmedTitle = title.trim();

    if (trimmedTitle.length < 3) {
      toast.error("O título precisa ter pelo menos 3 caracteres");
      return;
    }

    if (text.trim().length < 10) {
      toast.error("O conteúdo precisa ter pelo menos 10 caracteres");
      return;
    }

    try {
      setSaving(true);

      // Só envia o texto se ele realmente mudou.
      const updated = await updateMaterial(materialId, {
        title: trimmedTitle,
        text: text !== original.originalText ? text : undefined,
      });

      toast.success("Material atualizado!");
      onSaved(updated);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(getApiErrorMessage(error, "Erro ao atualizar material"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Editar material</DialogTitle>
      </DialogHeader>

      {loading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-10 text-muted-foreground"
        >
          <Loader2 className="h-5 w-5 animate-spin" />
          Carregando material...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-material-title">Título</Label>

            <Input
              id="edit-material-title"
              value={title}
              maxLength={150}
              onChange={(e) => setTitle(e.target.value)}
              className="h-11 rounded-2xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-material-text">Conteúdo</Label>

            <Textarea
              id="edit-material-text"
              rows={10}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="rounded-2xl"
            />

            <p className="text-xs text-muted-foreground">
              Alterar o conteúdo não muda as adaptações que já foram geradas.
            </p>
          </div>

          <Button
            type="submit"
            className="h-11 w-full rounded-2xl"
            disabled={saving}
          >
            {saving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>
      )}
    </>
  );
}
