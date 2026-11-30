# Registro de mudanças — refatoração de layout e código (frontend)

Escopo: apenas `tealearn-frontend/`. Não foram alterados: `front_noReact/`, `Prototipos-Telas/`, `Diário-de-Bordo/`,
`components/ui/` (shadcn), `package.json`, `package-lock.json`, rotas, endpoints da API, tipos e textos das telas.

## Correções (bugs)
1. **Toasts duplicados** — `<Toaster />` estava em `main.tsx` e em `App.tsx`. Mantido só em `App.tsx`.
2. **`console.log(token)`** no interceptor do axios expunha o JWT no console. Removido (junto de outros `console.log` de debug em `material.service.ts` e na página de detalhes).
3. **`.env.production`** sem `https://` na URL da API. Corrigido.
4. **Cores do tema (`index.css`)** — havia dois blocos `:root` conflitantes e nenhum `@theme`, então classes como `bg-primary`, `bg-card`, `text-muted-foreground` não eram geradas pelo Tailwind v4. Agora há um único conjunto de tokens (claro/escuro) mapeado via `@theme inline`.
5. **Loader global** — passou a contar requisições em andamento; some só quando a última termina.
6. **Visualizar PDF** — a janela agora abre antes da requisição (evita bloqueio de pop-up) e o aviso de sucesso só aparece se realmente abriu. URLs de blob passam a ser liberadas após o download.
7. **Rolagem após adaptar** — `window.scrollTo` não funcionava (quem rola é o container do layout). Agora usa `scrollIntoView` no card do conteúdo adaptado.
8. **Buscas fora de ordem** — na lista de materiais, respostas antigas podiam sobrescrever as novas; agora são descartadas.
9. **Dashboard** — erro de API agora mostra aviso (antes ficava sem tratamento); saudação não mostra mais "undefined".
10. `index.html`: `lang="pt-BR"` e título "TeaLearn".

## Layout
- **Espaçamento duplicado removido**: as páginas tinham `p-8` + `min-h-screen` dentro de um layout que já tinha `p-8`. Agora o `ProtectedLayout` define padding e largura máxima; as páginas só definem o conteúdo.
- **Responsivo**: menu lateral vira gaveta (botão de menu no cabeçalho) abaixo de `lg`; filtros, ações e cards se reorganizam em telas menores.
- **Cabeçalho**: título muda conforme a rota (Dashboard, Materiais, Detalhes...).
- **Tema escuro funcional em todas as telas**: cores fixas (`slate-*`, `sky-*`, `blue-*`) trocadas por tokens semânticos.
- **Dashboard**: botões duplicados removidos ("Enviar PDF" aparecia 2x; "Gerar IA" e "Gerar Adaptação IA" eram equivalentes); estado vazio e skeletons nos materiais recentes; itens recentes viraram links (acessíveis por teclado).
- **Detalhes do material**: conteúdo Original e Adaptado lado a lado em telas grandes; histórico com botões acessíveis.
- **Login**: logo TeaLearn (peças de quebra-cabeça) igual ao do menu; campos com `label`/`id` e `autoComplete`.
- **Cor primária** escurecida de `#7ea6e0` para `#3f6fb5` (contraste do texto branco: 2,5:1 → 5,1:1, WCAG AA). Para reverter, altere `--primary` em `index.css`.
- Página 404 com botão "Voltar ao início".

## Código mais limpo
- Novos componentes reutilizáveis: `Brand`, `StatCard` (substitui 3 blocos de cards repetidos), `NativeSelect`, `MobileNav`.
- `SidebarContent` compartilhado entre menu fixo e gaveta mobile.
- Filtros de materiais agrupados em um único estado; texto adaptado deriva do histórico selecionado (um estado a menos).
- `getAdaptationHistory` agora é tipado (`AdaptationHistory[]`).
- Eventos do loader centralizados em `utils/loader-events.ts`.
- Todos os arquivos (exceto `ui/`) reformatados; `className` em uma linha, imports organizados.
- **Removido**: `components/layout/DashboardLayout.tsx` (não era usado em nenhum lugar; `ProtectedLayout` o substitui).
- README do frontend reescrito (antes era o texto padrão do Vite).

## Não verificado / sugestões
- Não foi possível rodar `npm install`, `npm run build` nem `npm run lint` no ambiente de trabalho (sem rede). Fiz verificação de sintaxe e de imports em todos os 55 arquivos, mas **rode `npm run build` e `npm run lint` e teste as telas antes de entregar**.
- Sugestões não aplicadas (mudariam comportamento): redirecionar para o login ao receber 401; importar `tw-animate-css` e `shadcn/tailwind.css` em `index.css` (animações dos diálogos); remover dependências não usadas do `package.json`; `?generate=true` em "Gerar Adaptação IA" não é lido por nenhuma página (mantido).

---

# Rodada 2 — identidade TEA, animações e interatividade

## Identidade visual (TEA)
- **Moldes de quebra-cabeça** reutilizáveis (`lib/puzzle.ts`, `PuzzlePiece`, `PuzzleDecor`): peças coloridas flutuando suavemente no topo do Dashboard e no painel de boas-vindas do Login; faixas coloridas nos cards de materiais; página 404 e estados vazios com a peça.
- Cores das peças são as mesmas do logo "Learn" (espectro).

## Acolhimento ao professor
- Saudação por horário ("Bom dia/Boa tarde/Boa noite, <nome>") e textos mais acolhedores.
- **Passo a passo** no Dashboard (Envie → Adapte → Leve para a sala): o próximo passo fica destacado e os concluídos ganham ✓ (calculado com os dados que a API já retorna).
- Login em duas colunas (painel de boas-vindas + formulário).
- Mensagem calma enquanto a IA adapta ("Adaptando o material com cuidado...").
- Rodapé "feito com calma" (igual ao protótipo `Tela-1`).

## Interatividade
- **Seletor de nível de suporte TEA em cartões** (substitui o `<select>` na página de detalhes). Usa `<input type="radio">`, então funciona com teclado e leitor de tela. Rótulos baseados no DSM-5 (apoio / apoio substancial / apoio muito substancial).
- Materiais em **grade de cards** (como no protótipo), com elevação ao passar o mouse.
- Transição suave (fade) entre páginas e entrada escalonada dos cards.

## Animações com cuidado sensorial
- Só movimentos lentos e suaves (fade, flutuar, "respirar"); nada pisca nem é brusco.
- Respeita `prefers-reduced-motion` do sistema **e** há um botão "Reduzir movimento" no cabeçalho (preferência salva no navegador).

## Arquivos novos
`lib/puzzle.ts`, `components/common/{PuzzlePiece,PuzzleDecor,EmptyState}.tsx`, `components/dashboard/GettingStarted.tsx`, `components/materials/SupportLevelPicker.tsx`, `components/theme/MotionToggle.tsx`.

## Atenção
- Mesma limitação: não foi possível rodar build/lint aqui. Rode `npm run build && npm run lint` e teste todas as telas (claro/escuro, celular, "Reduzir movimento").
