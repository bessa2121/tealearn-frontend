import { useState } from "react";
import { Upload } from "lucide-react";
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
import { uploadMaterialPdf } from "@/services/modules/material.service";

interface Props {
  onSuccess: () => void;
}

export function UploadPdfModal({ onSuccess }: Props) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleUpload() {
    if (!file) return;

    try {
      setLoading(true);

      await uploadMaterialPdf(file);

      setFile(null);
      setOpen(false);

      toast.success("PDF enviado com sucesso!");

      onSuccess();
    } catch (error) {
      console.error(error);

      toast.error("Erro ao enviar PDF");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        variant="outline"
        className="h-11 rounded-2xl px-5"
        onClick={() => setOpen(true)}
      >
        <Upload className="mr-2 h-4 w-4" />
        Enviar PDF
      </Button>

      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>Upload de PDF</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pdf-file">Arquivo PDF</Label>

            <Input
              id="pdf-file"
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="h-11 cursor-pointer rounded-2xl py-2"
            />
          </div>

          {file && (
            <p className="truncate text-sm text-muted-foreground">
              {file.name}
            </p>
          )}

          <Button
            className="h-11 w-full rounded-2xl"
            disabled={loading || !file}
            onClick={handleUpload}
          >
            {loading ? "Enviando PDF..." : "Enviar PDF"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
