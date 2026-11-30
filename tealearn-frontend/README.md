# TeaLearn — Frontend

Interface web da plataforma **TeaLearn**, voltada à adaptação de materiais didáticos para estudantes com TEA (Transtorno do Espectro Autista). Projeto de TCC.

## Tecnologias

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + componentes shadcn/ui (Radix)
- React Router, React Hook Form + Zod, Axios, Sonner (notificações), next-themes (tema claro/escuro)

## Como executar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # verificação de tipos + build de produção
npm run lint     # análise estática (ESLint)
```

### Variáveis de ambiente

| Variável       | Descrição                                      |
| -------------- | ---------------------------------------------- |
| `VITE_API_URL` | URL base da API (backend), **com** `https://`. |

Defina em `.env` (desenvolvimento) e `.env.production` (produção).

## Estrutura de `src/`

```
components/
  common/     componentes reutilizáveis (Brand, StatCard, NativeSelect, loaders)
  layout/     Sidebar, MobileNav e Header
  materials/  modais de criação de material e upload de PDF
  theme/      alternador de tema
  ui/         componentes base do shadcn/ui (gerados)
contexts/     AuthContext e LoadingContext
layouts/      ProtectedLayout (estrutura das páginas autenticadas)
pages/        auth, dashboard, materials, adaptations, profile, not-found
routes/       AppRoutes e ProtectedRoute
services/     cliente axios e módulos de acesso à API
types/        tipos TypeScript das respostas da API
utils/        storage do token e constantes do loader
index.css     tokens de design (cores, raio) para os temas claro e escuro
```

## Rotas

| Rota             | Página                         | Acesso   |
| ---------------- | ------------------------------ | -------- |
| `/login`         | Login                          | Pública  |
| `/`              | Dashboard                      | Privada  |
| `/materials`     | Lista de materiais             | Privada  |
| `/materials/:id` | Detalhes, adaptação e PDF      | Privada  |
| `/adaptations`   | IA Adaptativa (protótipo)      | Privada  |
| `/profile`       | Perfil (protótipo)             | Privada  |
