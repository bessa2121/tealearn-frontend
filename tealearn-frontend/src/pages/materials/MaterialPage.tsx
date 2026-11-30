import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  FileText,
  Loader2,
  Pencil,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { NativeSelect } from "@/components/common/NativeSelect";
import { PuzzlePiece } from "@/components/common/PuzzlePiece";
import { StatCard } from "@/components/common/StatCard";
import { CreateMaterialModal } from "@/components/materials/CreateMaterialModal";
import { EditMaterialDialog } from "@/components/materials/EditMaterialDialog";
import { UploadPdfModal } from "@/components/materials/UploadPdfModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getDashboardStats,
  type DashboardStats,
} from "@/services/modules/dashboard.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/date";
import { puzzleColorFor } from "@/lib/puzzle";
import {
  deleteMaterial,
  getMaterials,
} from "@/services/modules/material.service";
import type { Material } from "@/types/material";

interface Filters {
  search: string;
  type: string;
  status: string;
  date: string;
}

const EMPTY_FILTERS: Filters = {
  search: "",
  type: "",
  status: "",
  date: "",
};

const SEARCH_DEBOUNCE_MS = 400;

export function MaterialPage() {
  const navigate = useNavigate();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [openingMaterial, setOpeningMaterial] = useState<number | null>(null);
  const [editingMaterialId, setEditingMaterialId] = useState<number | null>(
    null
  );
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Identifica a última busca feita, para ignorar respostas antigas.
  const lastRequestId = useRef(0);

  function updateFilter(key: keyof Filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setDebouncedSearch("");
  }

  // Espera o usuário parar de digitar antes de buscar.
  useEffect(() => {
    const timeout = setTimeout(
      () => setDebouncedSearch(filters.search),
      SEARCH_DEBOUNCE_MS
    );

    return () => clearTimeout(timeout);
  }, [filters.search]);

  const loadData = useCallback(async () => {
    const requestId = ++lastRequestId.current;

    const params = {
      search: debouncedSearch || undefined,
      type: filters.type || undefined,
      status: filters.status || undefined,
      date: filters.date || undefined,
    };

    setLoading(true);

    const [materialsResult, statsResult] = await Promise.allSettled([
      getMaterials(params),
      getDashboardStats(params),
    ]);

    // Uma busca mais nova já foi disparada: descarta este resultado.
    if (requestId !== lastRequestId.current) return;

    if (materialsResult.status === "fulfilled") {
      setMaterials(materialsResult.value.content);
    } else {
      console.error("Erro ao carregar materiais:", materialsResult.reason);
      toast.error("Erro ao carregar materiais");
    }

    if (statsResult.status === "fulfilled") {
      setStats(statsResult.value.stats);
    } else {
      console.error("Erro ao carregar estatísticas:", statsResult.reason);
    }

    setLoading(false);
  }, [debouncedSearch, filters.type, filters.status, filters.date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openMaterial(materialId: number) {
    setOpeningMaterial(materialId);
    navigate(`/materials/${materialId}`);
  }

  async function handleDeleteMaterial() {
    if (!materialToDelete) return;

    try {
      setDeleting(true);

      await deleteMaterial(materialToDelete.id);

      toast.success("Material excluído");
      setMaterialToDelete(null);

      await loadData();
    } catch (error) {
      console.error(error);

      toast.error(getApiErrorMessage(error, "Erro ao excluir material"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Materiais Didáticos
          </h1>

          <p className="mt-2 text-muted-foreground">
            Gerencie conteúdos para adaptação TEA
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <UploadPdfModal onSuccess={loadData} />
          <CreateMaterialModal onSuccess={loadData} />
        </div>
      </div>

      {/* Filtros */}
      <Card className="rounded-3xl p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Buscar material..."
              aria-label="Buscar material"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="h-12 rounded-2xl pl-11"
            />
          </div>

          <NativeSelect
            aria-label="Filtrar por tipo"
            value={filters.type}
            onChange={(e) => updateFilter("type", e.target.value)}
          >
            <option value="">Todos tipos</option>
            <option value="pdf">PDF</option>
            <option value="text">Texto</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Filtrar por status"
            value={filters.status}
            onChange={(e) => updateFilter("status", e.target.value)}
          >
            <option value="">Todos status</option>
            <option value="adapted">Adaptados</option>
            <option value="notAdapted">Não adaptados</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Filtrar por data"
            value={filters.date}
            onChange={(e) => updateFilter("date", e.target.value)}
          >
            <option value="">Qualquer data</option>
            <option value="today">Hoje</option>
            <option value="week">Última semana</option>
            <option value="month">Último mês</option>
          </NativeSelect>

          <Button
            variant="outline"
            className="h-12 rounded-2xl px-6"
            onClick={clearFilters}
          >
            Limpar
          </Button>
        </div>
      </Card>

      {/* Estatísticas */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Materiais"
          value={stats?.totalMaterials}
          icon={BookOpen}
          tone="sky"
        />

        <StatCard
          title="PDFs enviados"
          value={stats?.pdfMaterials}
          icon={FileText}
          tone="violet"
        />

        <StatCard
          title="Materiais adaptados"
          value={stats?.adaptedMaterials}
          icon={Sparkles}
          tone="emerald"
        />

        <StatCard
          title="Total adaptações"
          value={stats?.totalAdaptations}
          icon={Sparkles}
          tone="amber"
        />
      </div>

      {/* Lista */}
      <Card className="rounded-3xl p-6 shadow-sm">
        <div className="mb-2">
          <h2 className="text-2xl font-semibold text-foreground">Materiais</h2>

          <p className="text-sm text-muted-foreground">
            Conteúdos enviados pelo professor
          </p>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-3xl border border-border bg-card p-4"
              >
                <Skeleton className="mb-4 h-24 rounded-2xl" />
                <Skeleton className="mb-3 h-5 w-40 rounded-xl" />
                <Skeleton className="h-4 w-28 rounded-xl" />
              </div>
            ))}
          </div>
        ) : materials.length === 0 ? (
          <EmptyState
            title="Nenhum material encontrado"
            description="Tente limpar os filtros ou envie um novo material para começar."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {materials.map((material, index) => {
              const color = puzzleColorFor(material.id);

              return (
                <div
                  key={material.id}
                  className="flex animate-fade-up flex-col rounded-3xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                  style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
                >
                  {/* Faixa colorida com uma peça de quebra-cabeça */}
                  <div
                    className="relative mb-4 flex h-24 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${color}26` }}
                  >
                    <PuzzlePiece color={color} className="h-14 w-14" />

                    <div className="absolute top-2 right-2 flex gap-1">
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon-sm"
                        aria-label={`Editar ${material.title}`}
                        title="Editar"
                        onClick={() => setEditingMaterialId(material.id)}
                      >
                        <Pencil />
                      </Button>

                      <Button
                        type="button"
                        variant="destructive"
                        size="icon-sm"
                        aria-label={`Excluir ${material.title}`}
                        title="Excluir"
                        onClick={() => setMaterialToDelete(material)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>

                  <h3 className="truncate font-semibold text-foreground">
                    {material.title}
                  </h3>

                  <p className="mt-1 mb-4 text-sm text-muted-foreground">
                    Criado em{" "}
                    {formatDate(material.createdAt)}
                  </p>

                  <Button
                    variant="outline"
                    className="mt-auto h-10 rounded-2xl"
                    disabled={openingMaterial === material.id}
                    onClick={() => openMaterial(material.id)}
                  >
                    {openingMaterial === material.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Abrindo...
                      </>
                    ) : (
                      "Ver detalhes"
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <EditMaterialDialog
        materialId={editingMaterialId}
        onClose={() => setEditingMaterialId(null)}
        onSaved={() => loadData()}
      />

      <ConfirmDialog
        open={materialToDelete !== null}
        onOpenChange={(open) => !open && setMaterialToDelete(null)}
        title="Excluir material?"
        description={`“${materialToDelete?.title ?? ""}” e todas as adaptações dele serão apagados. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir material"
        loading={deleting}
        onConfirm={handleDeleteMaterial}
      />
    </div>
  );
}
