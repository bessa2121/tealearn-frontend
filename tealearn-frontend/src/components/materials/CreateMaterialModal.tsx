import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createMaterial } from "@/services/modules/material.service";

interface Props {
  onSuccess: () => void;
}

export function CreateMaterialModal({ onSuccess }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Digite um título");
      return;
    }

    if (!text.trim()) {
      toast.error("Digite o conteúdo");
      return;
    }

    try {
      setLoading(true);

      await createMaterial({ title, text });

      setTitle("");
      setText("");
      setOpen(false);

      toast.success("Material criado!");

      onSuccess();
    } catch (error) {
      console.error(error);

      toast.error("Erro ao criar material");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 rounded-2xl px-5">Novo Material</Button>
      </DialogTrigger>

      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>Criar Material</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="material-title">Título</Label>

            <Input
              id="material-title"
              placeholder="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-11 rounded-2xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="material-text">Conteúdo</Label>

            <Textarea
              id="material-text"
              placeholder="Digite o conteúdo do material..."
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="rounded-2xl"
            />
          </div>

          <Button
            type="submit"
            className="h-11 w-full rounded-2xl"
            disabled={loading}
          >
            {loading ? "Criando..." : "Criar material"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
