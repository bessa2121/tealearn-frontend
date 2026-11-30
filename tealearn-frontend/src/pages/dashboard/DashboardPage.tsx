import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Brain,
  FileBarChart,
  FileText,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { StatCard } from "@/components/common/StatCard";
import { CreateMaterialModal } from "@/components/materials/CreateMaterialModal";
import { UploadPdfModal } from "@/components/materials/UploadPdfModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getDashboardStats,
  type DashboardResponse,
} from "@/services/modules/dashboard.service";

export function DashboardPage() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setDashboard(await getDashboardStats());
    } catch (error) {
      console.error(error);

      toast.error("Erro ao carregar o painel");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = dashboard?.stats;
  const recentMaterials = dashboard?.recentMaterials ?? [];
  const userName = dashboard?.user?.name;

  // `undefined` faz o StatCard exibir o skeleton enquanto carrega.
  const statCards = [
    {
      title: "Materiais",
      value: loading ? undefined : (stats?.totalMaterials ?? 0),
      icon: BookOpen,
      tone: "sky",
    },
    {
      title: "Adaptações",
      value: loading ? undefined : (stats?.totalAdaptations ?? 0),
      icon: Brain,
      tone: "violet",
    },
    {
      title: "PDFs enviados",
      value: loading ? undefined : (stats?.pdfMaterials ?? 0),
      icon: FileText,
      tone: "emerald",
    },
    {
      title: "Materiais adaptados",
      value: loading ? undefined : (stats?.adaptedMaterials ?? 0),
      icon: TrendingUp,
      tone: "amber",
    },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-linear-to-r from-primary/15 via-accent/40 to-accent p-6 sm:p-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Bem-vindo{userName ? `, ${userName}` : ""} 👋
          </h1>

          <p className="mt-3 text-lg text-muted-foreground">
            Plataforma de aprendizagem adaptativa para estudantes com TEA.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <CreateMaterialModal onSuccess={loadDashboard} />
            <UploadPdfModal onSuccess={loadDashboard} />
          </div>
        </div>
      </section>

      {/* Estatísticas */}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
            tone={card.tone}
            interactive
          />
        ))}
      </section>

      {/* Materiais recentes + ações rápidas */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-3xl p-6 shadow-sm lg:col-span-2">
          <div className="mb-2 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Materiais recentes
              </h2>

              <p className="text-sm text-muted-foreground">
                Últimos conteúdos adicionados
              </p>
            </div>

            <Button
              variant="outline"
              className="h-10 rounded-2xl"
              onClick={() => navigate("/materials")}
            >
              Ver todos
            </Button>
          </div>

          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-[76px] rounded-3xl" />
              ))
            ) : recentMaterials.length === 0 ? (
              <p className="py-6 text-center text-muted-foreground">
                Nenhum material cadastrado ainda
              </p>
            ) : (
              recentMaterials.map((material) => (
                <Link
                  key={material.id}
                  to={`/materials/${material.id}`}
                  className="group flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {material.title}
                    </p>

                    <span className="text-sm text-muted-foreground">
                      {material.adapted
                        ? "✓ Adaptado"
                        : "Pendente de adaptação"}
                    </span>
                  </div>

                  <BookOpen className="shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="rounded-3xl p-6 shadow-sm">
          <div className="mb-3">
            <h2 className="text-xl font-semibold text-foreground">
              Ações rápidas
            </h2>

            <p className="text-sm text-muted-foreground">
              Acesse rapidamente
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              variant="secondary"
              className="h-14 justify-start rounded-3xl"
              onClick={() => navigate("/materials?generate=true")}
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Gerar Adaptação IA
            </Button>

            <Button
              variant="outline"
              disabled
              className="h-14 justify-start rounded-3xl"
            >
              <FileBarChart className="mr-2 h-5 w-5" />
              Relatórios
              <span className="ml-auto text-xs">Em breve</span>
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
