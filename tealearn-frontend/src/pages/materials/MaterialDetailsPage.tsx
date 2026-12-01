import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  File,
  FileText,
  Loader2,
  Pencil,
  Sparkles,
  Trash2,
  TriangleAlert,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { StatCard } from "@/components/common/StatCard";
import { EditMaterialDialog } from "@/components/materials/EditMaterialDialog";
import { RenameAdaptationDialog } from "@/components/materials/RenameAdaptationDialog";
import { SupportLevelBadge } from "@/components/materials/SupportLevelBadge";
import { SupportLevelPicker } from "@/components/materials/SupportLevelPicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import {
  adaptMaterial,
  deleteAdaptation,
  deleteMaterial,
  generatePdf,
  getAdaptation,
  getAdaptationHistory,
  getMaterialById,
} from "@/services/modules/material.service";
import type { AdaptationHistory, MaterialDetails } from "@/types/material";

const REVOKE_URL_DELAY_MS = 5000;
const POLL_INTERVAL_MS = 3000;
const SLOW_ADAPTATION_MS = 90_000;
const MAX_POLL_FAILURES = 3;

/** Título exibido; adaptações antigas podem não ter título salvo. */
function adaptationTitle(item: AdaptationHistory) {
  if (item.title) return item.title;

  return item.supportLevel
    ? `Adaptação — Nível ${item.supportLevel}`
    : "Adaptação";
}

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
  const [startingAdaptation, setStartingAdaptation] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [previewingPdf, setPreviewingPdf] = useState(false);

  const [editingMaterial, setEditingMaterial] = useState(false);
  const [confirmDeleteMaterial, setConfirmDeleteMaterial] = useState(false);
  const [deletingMaterial, setDeletingMaterial] = useState(false);

  const [renamingAdaptation, setRenamingAdaptation] =
    useState<AdaptationHistory | null>(null);
  const [adaptationToDelete, setAdaptationToDelete] =
    useState<AdaptationHistory | null>(null);
  const [deletingAdaptation, setDeletingAdaptation] = useState(false);

  const adaptedCardRef = useRef<HTMLDivElement>(null);

  const selectedAdaptation =
    history.find((item) => item.id === selectedAdaptationId) ?? null;

  const latestCompleted =
    history.find((item) => item.status === "COMPLETED") ?? null;

  const adapting = startingAdaptation || processingId !== null;

  // Carrega o material e o histórico. Se havia uma adaptação em andamento
  // (ex.: a página foi recarregada), volta a acompanhá-la.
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

        const inProgress = historyResponse.find(
          (item) => item.status === "PROCESSING"
        );

        setSelectedAdaptationId(
          inProgress?.id ?? historyResponse[0]?.id ?? null
        );

        if (inProgress) setProcessingId(inProgress.id);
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

  // Acompanha a adaptação em segundo plano, sem bloquear a tela.
  useEffect(() => {
    if (processingId === null) return;

    const adaptationId = processingId;
    const startedAt = Date.now();

    let cancelled = false;
    let failures = 0;
    let timer: number | undefined;

    const ticker = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    async function finish(adaptation: AdaptationHistory) {
      setProcessingId(null);

      try {
        const [historyResponse, materialResponse] = await Promise.all([
          getAdaptationHistory(materialId, { silent: true }),
          getMaterialById(materialId, { silent: true }),
        ]);

        if (cancelled) return;

        setHistory(historyResponse);
        setMaterial(materialResponse);
      } catch (error) {
        console.error(error);
      }

      if (cancelled) return;

      if (adaptation.status === "COMPLETED") {
        setSelectedAdaptationId(adaptation.id);

        adaptedCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        toast.success("Material adaptado com sucesso!");
      } else {
        toast.error(adaptation.errorMessage ?? "Erro ao adaptar material");
      }
    }

    async function poll() {
      try {
        const adaptation = await getAdaptation(materialId, adaptationId);

        if (cancelled) return;

        failures = 0;

        if (adaptation.status === "PROCESSING") {
          timer = window.setTimeout(poll, POLL_INTERVAL_MS);
          return;
        }

        await finish(adaptation);
      } catch (error) {
        if (cancelled) return;

        console.error(error);

        failures += 1;

        if (failures >= MAX_POLL_FAILURES) {
          setProcessingId(null);
          toast.error(
            "Não foi possível acompanhar a adaptação. Atualize a página."
          );
          return;
        }

        timer = window.setTimeout(poll, POLL_INTERVAL_MS);
      }
    }

    timer = window.setTimeout(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearInterval(ticker);
    };
  }, [processingId, materialId]);

  async function handleAdapt() {
    try {
      setStartingAdaptation(true);
      setElapsedSeconds(0);

      const started = await adaptMaterial(materialId, supportLevel);

      setHistory((current) => [started, ...current]);
      setSelectedAdaptationId(started.id);
      setProcessingId(started.id);

      adaptedCardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (error) {
      console.error(error);

      toast.error(getApiErrorMessage(error, "Erro ao iniciar a adaptação"));
    } finally {
      setStartingAdaptation(false);
    }
  }

  /** Atualiza contadores do material depois de excluir/alterar adaptações. */
  async function refreshMaterial() {
    try {
      setMaterial(await getMaterialById(materialId, { silent: true }));
    } catch (error) {
      console.error(error);
    }
  }

  async function handleDeleteAdaptation() {
    if (!adaptationToDelete) return;

    const target = adaptationToDelete;

    try {
      setDeletingAdaptation(true);

      await deleteAdaptation(materialId, target.id);

      const remaining = history.filter((item) => item.id !== target.id);

      setHistory(remaining);

      if (processingId === target.id) setProcessingId(null);

      if (selectedAdaptationId === target.id) {
        setSelectedAdaptationId(remaining[0]?.id ?? null);
      }

      setAdaptationToDelete(null);

      toast.success("Adaptação excluída");

      await refreshMaterial();
    } catch (error) {
      console.error(error);

      toast.error(getApiErrorMessage(error, "Erro ao excluir adaptação"));
    } finally {
      setDeletingAdaptation(false);
    }
  }

  async function handleDeleteMaterial() {
    try {
      setDeletingMaterial(true);

      await deleteMaterial(materialId);

      toast.success("Material excluído");
      navigate("/materials");
    } catch (error) {
      console.error(error);

      toast.error(getApiErrorMessage(error, "Erro ao excluir material"));
      setDeletingMaterial(false);
    }
  }

  /** Gera o PDF da versão selecionada (ou da mais recente concluída). */
  function requestPdf() {
    const adaptationId =
      selectedAdaptation?.status === "COMPLETED"
        ? selectedAdaptation.id
        : undefined;

    return generatePdf(materialId, adaptationId);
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

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-bold break-words text-foreground sm:text-4xl">
                {material.title}
              </h1>

              <p className="mt-2 text-muted-foreground">
                Criado em {formatDateTime(material.createdAt)}
              </p>

              {material.fileName && (
                <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <File className="h-4 w-4 shrink-0" />
                  <span className="truncate">{material.fileName}</span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                variant="outline"
                className="h-10 rounded-2xl px-4"
                onClick={() => setEditingMaterial(true)}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </Button>

              <Button
                variant="destructive"
                className="h-10 rounded-2xl px-4"
                onClick={() => setConfirmDeleteMaterial(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </Button>
            </div>
          </div>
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
            disabled={previewingPdf || !latestCompleted}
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
            disabled={generatingPdf || !latestCompleted}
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
            {adapting
              ? "Adaptando..."
              : material.hasAdaptation
                ? "Adaptado"
                : "Sem adaptação"}
          </h2>
        </Card>

        <Card className="rounded-3xl border-none p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Última adaptação</p>

          {latestCompleted ? (
            <>
              <p className="mt-2 line-clamp-1 text-sm font-medium text-foreground">
                {adaptationTitle(latestCompleted)}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <SupportLevelBadge level={latestCompleted.supportLevel} />

                <span className="text-xs text-muted-foreground">
                  {formatDateTime(latestCompleted.createdAt)}
                </span>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-foreground">
              Nenhuma adaptação ainda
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
          <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
            {history.map((item) => {
              const selected = selectedAdaptationId === item.id;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-2 rounded-3xl border p-3 transition sm:p-4",
                    selected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-card hover:border-primary/40 hover:bg-primary/5"
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedAdaptationId(item.id);

                      adaptedCardRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                    className="min-w-0 flex-1 rounded-2xl p-2 text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <h3 className="font-semibold break-words text-foreground">
                      {adaptationTitle(item)}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <SupportLevelBadge level={item.supportLevel} />

                      {item.status === "PROCESSING" && (
                        <Badge variant="secondary">
                          <Loader2 className="animate-spin" />
                          Gerando
                        </Badge>
                      )}

                      {item.status === "FAILED" && (
                        <Badge variant="destructive">Falhou</Badge>
                      )}

                      <span className="text-sm text-muted-foreground">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>

                    {item.status === "COMPLETED" && (
                      <p className="mt-3 line-clamp-3 text-sm text-foreground">
                        {item.preview}
                      </p>
                    )}
                  </button>

                  <div className="flex shrink-0 gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Renomear ${adaptationTitle(item)}`}
                      title="Renomear"
                      onClick={() => setRenamingAdaptation(item)}
                    >
                      <Pencil />
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:text-destructive"
                      aria-label={`Excluir ${adaptationTitle(item)}`}
                      title="Excluir"
                      onClick={() => setAdaptationToDelete(item)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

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
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Conteúdo Adaptado
            </h2>

            {selectedAdaptation && (
              <div className="min-w-0">
                <p className="font-medium break-words text-foreground">
                  {adaptationTitle(selectedAdaptation)}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <SupportLevelBadge
                    level={selectedAdaptation.supportLevel}
                    withDescription
                  />

                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(selectedAdaptation.createdAt)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {selectedAdaptation?.status === "PROCESSING" ? (
            <div
              role="status"
              className="flex flex-col items-center gap-3 rounded-2xl bg-muted p-10 text-center"
            >
              <Sparkles className="h-10 w-10 animate-breathe text-primary" />

              <p className="font-medium text-foreground">
                Adaptando o material com cuidado...
              </p>

              <p className="text-sm text-muted-foreground">
                Pode levar de 10 a 60 segundos, dependendo do tamanho do texto.
                Você pode continuar usando o sistema; a adaptação aparece aqui
                quando ficar pronta. ({elapsedSeconds}s)
              </p>

              {elapsedSeconds * 1000 > SLOW_ADAPTATION_MS && (
                <p className="text-sm text-muted-foreground">
                  Está demorando mais que o normal. Se não terminar logo, a
                  falha aparece aqui e você pode tentar de novo.
                </p>
              )}
            </div>
          ) : selectedAdaptation?.status === "FAILED" ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl bg-destructive/10 p-6 text-destructive"
            >
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />

              <div>
                <p className="font-medium">A adaptação não foi concluída</p>

                <p className="mt-1 text-sm">
                  {selectedAdaptation.errorMessage ??
                    "Tente adaptar novamente em instantes."}
                </p>
              </div>
            </div>
          ) : selectedAdaptation ? (
            <div className="max-h-[600px] overflow-y-auto rounded-2xl bg-emerald-50 p-6 whitespace-pre-wrap text-foreground dark:bg-emerald-500/10">
              {selectedAdaptation.adaptedText}
            </div>
          ) : (
            <p className="rounded-2xl bg-muted p-6 text-muted-foreground">
              Nenhuma adaptação selecionada. Escolha o nível de suporte e
              clique em &quot;Adaptar Material&quot;.
            </p>
          )}
        </Card>
      </div>

      <EditMaterialDialog
        materialId={editingMaterial ? materialId : null}
        onClose={() => setEditingMaterial(false)}
        onSaved={setMaterial}
      />

      <RenameAdaptationDialog
        materialId={materialId}
        adaptation={renamingAdaptation}
        onClose={() => setRenamingAdaptation(null)}
        onRenamed={(updated) =>
          setHistory((current) =>
            current.map((item) => (item.id === updated.id ? updated : item))
          )
        }
      />

      <ConfirmDialog
        open={confirmDeleteMaterial}
        onOpenChange={setConfirmDeleteMaterial}
        title="Excluir material?"
        description={`“${material.title}” e todas as adaptações dele serão apagados. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir material"
        loading={deletingMaterial}
        onConfirm={handleDeleteMaterial}
      />

      <ConfirmDialog
        open={adaptationToDelete !== null}
        onOpenChange={(open) => !open && setAdaptationToDelete(null)}
        title="Excluir adaptação?"
        description={`“${adaptationToDelete ? adaptationTitle(adaptationToDelete) : ""}” será removida do histórico. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir adaptação"
        loading={deletingAdaptation}
        onConfirm={handleDeleteAdaptation}
      />
    </div>
  );
}