import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  File,
  FileText,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

import { StatCard } from "@/components/common/StatCard";
import { SupportLevelPicker } from "@/components/materials/SupportLevelPicker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  adaptMaterial,
  generatePdf,
  getAdaptationHistory,
  getMaterialById,
} from "@/services/modules/material.service";
import type { AdaptationHistory, MaterialDetails } from "@/types/material";

const REVOKE_URL_DELAY_MS = 5000;

export function MaterialDetailsPage() {
  const { id } = useParams();
  const materialId = Number(id);

  const navigate = useNavigate();

  const [material, setMaterial] = useState<MaterialDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const [history, setHistory] = useState<AdaptationHistory[]>([]);
  const [selectedAdaptationId, setSelectedAdaptationId] = useState<
    number | null
  >(null);

  const [supportLevel, setSupportLevel] = useState(1);
  const [adapting, setAdapting] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [previewingPdf, setPreviewingPdf] = useState(false);

  const adaptedCardRef = useRef<HTMLDivElement>(null);

  // O texto adaptado exibido é o da versão selecionada no histórico.
  const adaptedText =
    history.find((item) => item.id === selectedAdaptationId)?.adaptedText ??
    "";

  useEffect(() => {
    let ignore = false;

    async function loadMaterial() {
      try {
        const materialResponse = await getMaterialById(materialId);
        if (ignore) return;

        setMaterial(materialResponse);

        const historyResponse = await getAdaptationHistory(materialId);
        if (ignore) return;

        setHistory(historyResponse);
        setSelectedAdaptationId(historyResponse[0]?.id ?? null);
      } catch (error) {
        console.error(error);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadMaterial();

    return () => {
      ignore = true;
    };
  }, [materialId]);

  async function handleAdapt() {
    try {
      setAdapting(true);

      // 1. cria a adaptação
      await adaptMaterial(materialId, supportLevel);

      // 2. busca o histórico atualizado e seleciona a versão mais recente
      const historyResponse = await getAdaptationHistory(materialId);
      const latest = historyResponse[0];

      setHistory(historyResponse);

      if (latest) {
        setSelectedAdaptationId(latest.id);

        setMaterial((current) =>
          current
            ? {
                ...current,
                adaptationsCount: historyResponse.length,
                hasAdaptation: true,
                latestAdaptationPreview: latest.preview,
              }
            : current
        );

        adaptedCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }

      toast.success("Material adaptado com sucesso!");
    } catch (error) {
      console.error(error);

      toast.error("Erro ao adaptar material");
    } finally {
      setAdapting(false);
    }
  }

  /** Gera o PDF da versão selecionada (ou do original, se não houver). */
  function requestPdf() {
    return generatePdf(materialId, selectedAdaptationId ?? undefined);
  }

  async function handleGeneratePdf() {
    try {
      setGeneratingPdf(true);

      const blob = await requestPdf();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${material?.title ?? "material"}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => window.URL.revokeObjectURL(url), REVOKE_URL_DELAY_MS);

      toast.success("PDF gerado com sucesso!");
    } catch (error) {
      console.error(error);

      toast.error("Erro ao gerar PDF");
    } finally {
      setGeneratingPdf(false);
    }
  }

  async function handlePreviewPdf() {
    // A janela é aberta antes da requisição (ainda dentro do clique do
    // usuário) para que o navegador não bloqueie o pop-up.
    const previewWindow = window.open("", "_blank");

    if (!previewWindow) {
      toast.error("O navegador bloqueou a abertura do PDF.");
      return;
    }

    try {
      setPreviewingPdf(true);

      const blob = await requestPdf();
      const url = window.URL.createObjectURL(blob);

      previewWindow.location.href = url;

      setTimeout(() => window.URL.revokeObjectURL(url), REVOKE_URL_DELAY_MS);

      toast.success("PDF aberto!");
    } catch (error) {
      console.error(error);

      previewWindow.close();
      toast.error("Erro ao abrir PDF");
    } finally {
      setPreviewingPdf(false);
    }
  }

  if (loading) {
    return (
      <div>
        <Skeleton className="mb-6 h-10 w-40 rounded-2xl" />
        <Skeleton className="mb-3 h-12 w-96 max-w-full rounded-2xl" />
        <Skeleton className="mb-8 h-5 w-52 rounded-2xl" />

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-3xl" />
          ))}
        </div>

        <Skeleton className="h-[500px] rounded-3xl" />
      </div>
    );
  }

  if (!material) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-muted-foreground">Material não encontrado</p>

        <Button
          variant="outline"
          className="rounded-2xl"
          onClick={() => navigate("/materials")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-6">
        <div className="min-w-0">
          <Button
            variant="outline"
            className="mb-5 h-10 rounded-2xl"
            onClick={() => navigate("/materials")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          <h1 className="text-3xl font-bold break-words text-foreground sm:text-4xl">
            {material.title}
          </h1>

          <p className="mt-2 text-muted-foreground">
            Criado em{" "}
            {new Date(material.createdAt).toLocaleDateString("pt-BR")}
          </p>

          {material.fileName && (
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <File className="h-4 w-4 shrink-0" />
              <span className="truncate">{material.fileName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Adaptação */}
      <Card className="rounded-3xl border-none p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold text-foreground">
          Adaptar este material
        </h2>

        <p className="-mt-2 text-sm text-muted-foreground">
          Escolha o nível de apoio do aluno e a IA prepara uma versão adaptada.
          Você pode adaptar quantas vezes quiser.
        </p>

        <SupportLevelPicker
          value={supportLevel}
          onChange={setSupportLevel}
          disabled={adapting}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button
            className="h-12 rounded-2xl px-6"
            onClick={handleAdapt}
            disabled={adapting}
          >
            {adapting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Adaptando...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-5 w-5" />
                Adaptar Material
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            className="h-12 rounded-2xl px-6"
            onClick={handlePreviewPdf}
            disabled={previewingPdf}
          >
            {previewingPdf ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Abrindo...
              </>
            ) : (
              "Visualizar PDF"
            )}
          </Button>

          <Button
            variant="outline"
            className="h-12 rounded-2xl px-6"
            onClick={handleGeneratePdf}
            disabled={generatingPdf}
          >
            {generatingPdf ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Gerando...
              </>
            ) : (
              "PDF"
            )}
          </Button>
        </div>
      </Card>

      {/* Resumo */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Texto"
          value={material.textLength}
          icon={FileText}
          tone="sky"
        />

        <StatCard
          title="Adaptações"
          value={material.adaptationsCount}
          icon={Sparkles}
          tone="violet"
        />

        <Card className="rounded-3xl border-none p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Status</p>

          <h2 className="mt-2 text-xl font-bold text-foreground">
            {material.hasAdaptation ? "Adaptado" : "Sem adaptação"}
          </h2>
        </Card>

        <Card className="rounded-3xl border-none p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Última adaptação</p>

          <p className="mt-2 line-clamp-3 text-sm text-foreground">
            {material.latestAdaptationPreview ?? "Nenhuma adaptação ainda"}
          </p>
        </Card>
      </div>

      {/* Original x Adaptado, lado a lado em telas grandes */}
      <div className="grid gap-8 xl:grid-cols-2">
        <Card className="rounded-3xl border-none p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold text-foreground">
            Conteúdo Original
          </h2>

          <div className="max-h-[600px] overflow-y-auto rounded-2xl bg-muted p-6 whitespace-pre-wrap text-foreground">
            {material.originalText}
          </div>
        </Card>

        <Card
          ref={adaptedCardRef}
          className="scroll-mt-4 rounded-3xl border-none p-6 shadow-sm sm:p-8"
        >
          <h2 className="text-2xl font-semibold text-foreground">
            Conteúdo Adaptado
          </h2>

          {adapting ? (
            <div
              role="status"
              className="flex flex-col items-center gap-3 rounded-2xl bg-muted p-10 text-center"
            >
              <Sparkles className="h-10 w-10 animate-breathe text-primary" />

              <p className="font-medium text-foreground">
                Adaptando o material com cuidado...
              </p>

              <p className="text-sm text-muted-foreground">
                Isso pode levar alguns instantes. Você não precisa fazer nada.
              </p>
            </div>
          ) : adaptedText ? (
            <div className="max-h-[600px] overflow-y-auto rounded-2xl bg-emerald-50 p-6 whitespace-pre-wrap text-foreground dark:bg-emerald-500/10">
              {adaptedText}
            </div>
          ) : (
            <p className="rounded-2xl bg-muted p-6 text-muted-foreground">
              Nenhuma adaptação selecionada. Escolha o nível de suporte e
              clique em &quot;Adaptar Material&quot;.
            </p>
          )}
        </Card>
      </div>

      {/* Histórico */}
      <Card className="rounded-3xl border-none p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold text-foreground">
          Histórico de Adaptações
        </h2>

        {history.length === 0 ? (
          <p className="text-muted-foreground">Nenhuma adaptação ainda</p>
        ) : (
          <div className="space-y-4">
            {history.map((item) => {
              const selected = selectedAdaptationId === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedAdaptationId(item.id)}
                  className={
                    selected
                      ? "block w-full rounded-3xl border border-primary bg-primary/5 p-5 text-left ring-2 ring-primary/20 transition"
                      : "block w-full rounded-3xl border border-border bg-card p-5 text-left transition hover:border-primary/40 hover:bg-primary/5"
                  }
                >
                  <h3 className="font-semibold text-foreground">
                    {item.promptVersion}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString("pt-BR")}
                  </p>

                  <p className="mt-3 line-clamp-3 text-sm text-foreground">
                    {item.preview}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
