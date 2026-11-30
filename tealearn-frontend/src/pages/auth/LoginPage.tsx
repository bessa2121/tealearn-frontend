import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Brand } from "@/components/common/Brand";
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
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md rounded-3xl shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-8 flex flex-col items-center text-center">
            <Brand size="lg" />

            <p className="mt-3 text-muted-foreground">Plataforma Adaptativa</p>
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
    </div>
  );
}
