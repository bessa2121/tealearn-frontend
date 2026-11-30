import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Brand } from "@/components/common/Brand";
import { PuzzleDecor } from "@/components/common/PuzzleDecor";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { loginService } from "@/services/modules/auth.service";

const loginSchema = z.object({
  email: z.string().email("Digite um e-mail válido"),
  password: z.string().min(6, "Senha inválida"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    try {
      setLoading(true);

      const response = await loginService(data);

      login(response.token);

      toast.success("Login realizado com sucesso!");

      navigate("/");
    } catch {
      toast.error("E-mail ou senha inválidos");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Painel de boas-vindas (apenas telas grandes) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-primary/15 via-accent/50 to-secondary/50 p-12 lg:flex">
        <PuzzleDecor />

        <Brand size="lg" className="relative z-10" />

        <div className="relative z-10 max-w-md space-y-4">
          <h2 className="text-4xl font-bold text-foreground">
            Cada aluno aprende do seu jeito.
          </h2>

          <p className="text-lg text-muted-foreground">
            Adapte materiais com calma e cuidado, no nível de apoio que cada
            estudante com TEA precisa.
          </p>
        </div>

        <p className="relative z-10 text-sm text-muted-foreground">
          TeaLearn — feito com calma
        </p>
      </aside>

      {/* Formulário */}
      <main className="flex items-center justify-center bg-background px-4 py-8">
        <Card className="w-full max-w-md animate-fade-up rounded-3xl shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-8 text-center">
              <Brand size="lg" className="mb-6 justify-center lg:hidden" />

              <h1 className="text-2xl font-semibold text-foreground">
                Que bom ter você por aqui
              </h1>

              <p className="mt-2 text-muted-foreground">
                Entre para continuar adaptando seus materiais.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>

                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Digite seu e-mail"
                  aria-invalid={!!errors.email}
                  className="h-12 rounded-2xl"
                  {...register("email")}
                />

                {errors.email && (
                  <span role="alert" className="text-sm text-destructive">
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>

                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  aria-invalid={!!errors.password}
                  className="h-12 rounded-2xl"
                  {...register("password")}
                />

                {errors.password && (
                  <span role="alert" className="text-sm text-destructive">
                    {errors.password.message}
                  </span>
                )}
              </div>

              <Button
                type="submit"
                className="h-12 w-full rounded-2xl"
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
