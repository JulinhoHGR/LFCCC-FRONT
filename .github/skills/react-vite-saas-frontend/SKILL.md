---
name: react-vite-saas-frontend
description: 'Criar frontend React + Vite de nivel senior com TypeScript, arquitetura por features, performance, escalabilidade, a11y, SEO, ESLint/Prettier, estados de loading/erro, integracao de API e base pronta para autenticacao e testes. Use quando precisar gerar ou evoluir um frontend SaaS-ready.'
argument-hint: 'Descreva dominio do produto, entidades principais, API alvo e restricoes de stack/design.'
user-invocable: true
---

# React + Vite SaaS Frontend Builder

## O que este skill produz
- Estrutura completa de frontend SaaS-ready usando React + Vite.
- Arquitetura escalavel por features, com separacao clara entre app shell, features, entidades, hooks, servicos e UI compartilhada.
- Baseline de qualidade: TypeScript, ESLint, Prettier, acessibilidade, estados de erro/loading, performance e base para testes/autenticacao.

## Quando usar
- Criacao de novo frontend React moderno com padrao de projeto consistente.
- Reestruturacao de projeto legado para feature-based architecture.
- Kickstart de produto com foco em manutencao, escalabilidade e qualidade de codigo.

## Entradas esperadas
- Dominio do produto (ex: vitrine, vendas, dashboard, ERP).
- Entidades principais e casos de uso criticos.
- Contrato de API (REST/GraphQL) e estrategia de autenticacao.
- Escolhas opcionais: Tailwind ou CSS Modules, Zustand/Redux/Context, Vitest/Jest.

## Fluxo de trabalho
1. Definir stack e convencoes tecnicas
- Preferir TypeScript.
- Escolher estilo: Tailwind (rapidez e design tokens) ou CSS Modules (isolamento por componente).
- Escolher estado:
- `Context API` para escopo pequeno/local.
- `Zustand` para simplicidade e escalabilidade media.
- `Redux Toolkit` para fluxos complexos, alto volume de eventos e observabilidade.

2. Inicializar projeto base com Vite
- Criar app React + TypeScript com Vite.
- Configurar alias (`@/`) e estrutura de diretorios por features.
- Ativar ESLint + Prettier + scripts de lint/format/type-check.

3. Aplicar arquitetura por features
- `src/app`: providers, roteamento, tema, bootstrap.
- `src/shared`: componentes reutilizaveis, utilitarios, tipos globais, design tokens.
- `src/entities`: modelos, tipos de dominio e adaptadores.
- `src/features/<feature>`: UI, hooks, services, state e testes da feature.
- `src/pages`: composicao de features por rota.

4. Implementar camada de dados e API
- Criar cliente HTTP unificado (fetch ou axios) com timeout/interceptors.
- Padronizar tratamento de erros (normalizacao de erro de rede, validacao e server errors).
- Expor services por feature, sem acoplamento direto com componentes de pagina.
- Definir loading states, empty states e error states em todas as views criticas.

5. Construir UI com componentizacao eficiente
- Quebrar componentes em container/presentational quando fizer sentido.
- Criar hooks customizados para regras reutilizaveis (`useProducts`, `useSales`, etc.).
- Aplicar acessibilidade: labels, roles, foco visivel, navegacao por teclado, aria-*.
- Garantir responsividade mobile-first.

6. Aplicar performance e escalabilidade
- Lazy loading de rotas e modulos pesados.
- Code splitting por rota/feature.
- `React.memo`, `useMemo` e `useCallback` apenas em hotspots reais.
- Evitar re-render desnecessario com seletores e segmentacao de estado.

7. Preparar extras de produto real
- Skeleton loaders para listas e cards.
- Estrutura para autenticacao (auth service, token storage strategy, route guards).
- Estrutura base de testes (Vitest recomendado com Testing Library).
- Config de Vite otimizada (chunking, env management, build targets).

8. Entregar artefatos
- Estrutura de pastas final.
- Principais arquivos iniciais (entrypoint, app providers, router, sample feature, service, hook).
- Guia rapido de execucao (`npm install`, `npm run dev`, `npm run build`, `npm run test`).

## Criterios de qualidade e conclusao
- Arquitetura por features consistente, sem acoplamento circular.
- Nenhum componente de pagina chamando API diretamente.
- Estados de loading/erro/empty implementados em fluxos principais.
- Lint, format e type-check sem erros.
- UI responsiva em mobile e desktop.
- Checklist a11y basico atendido.
- Nomes semanticos e codigo legivel com comentarios somente quando necessario.

## Decisoes e branching
- Se projeto for pequeno e MVP:
- Preferir Context + hooks customizados e reduzir overhead.
- Se dominio crescer rapido ou houver multiplas squads:
- Preferir Zustand ou Redux Toolkit com padrao de slices/stores por feature.
- Se time priorizar velocidade de UI e consistencia visual:
- Preferir Tailwind com tokens CSS.
- Se time priorizar encapsulamento estrito de estilo:
- Preferir CSS Modules.

## Prompt sugerido para invocar este skill
`/react-vite-saas-frontend Crie um frontend para gestao de produtos e vendas com dashboard, lista paginada, filtros, CRUD, autenticacao por JWT e testes iniciais.`
