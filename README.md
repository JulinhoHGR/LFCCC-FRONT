# Vitrine — LFCCC Frontend

Interface de gestão da loja de roupas da LFCCC. Permite controlar estoque, registrar vendas e doações, e visualizar relatórios.

## Stack

| Camada        | Tecnologia                                             |
| ------------- | ------------------------------------------------------ |
| Framework     | React 18 + TypeScript                                  |
| Build         | Vite                                                   |
| Estilo        | Tailwind CSS                                           |
| Roteamento    | React Router v6                                        |
| HTTP          | Fetch nativo (client próprio com retry e interceptors) |
| Ícones        | Lucide React                                           |
| Lint / Format | ESLint + Prettier                                      |

## Funcionalidades

- **Catálogo** — vitrine pública de produtos disponíveis
- **Produtos** — CRUD completo com upload de imagem, controle de estoque, tamanhos e cores
- **Vendas** — registro de vendas com desconto, método de pagamento e tamanho/cor selecionado
- **Doações** — registro de itens e valores recebidos ou doados a pacientes
- **Relatórios** — faturamento por período, top produtos, vendas por método de pagamento e gráfico de receita diária com exportação CSV
- **Dashboard** — visão geral consolidada
- **Tema** — dark/light com persistência local

## Pré-requisitos

- Node.js ≥ 18
- Backend rodando em `http://localhost:8000` (repositório `LFCC-BACK-DEVL`)

## Instalação e execução

```bash
# instalar dependências
npm install

# configurar variáveis de ambiente
cp .env.example .env.local
# edite .env.local conforme necessário

# desenvolvimento
npm run dev

# build de produção
npm run build

# preview do build
npm run preview
```

## Variáveis de ambiente

| Variável                       | Padrão                         | Descrição                                      |
| ------------------------------ | ------------------------------ | ---------------------------------------------- |
| `VITE_API_BASE_URL`            | `http://localhost:8000/api/v1` | URL base do backend                            |
| `VITE_API_SERVER_URL`          | derivado                       | Origem para imagens (`/uploads/...`)           |
| `VITE_API_TIMEOUT`             | `30000`                        | Timeout de requisições em ms                   |
| `VITE_ENABLE_OFFLINE_FALLBACK` | `false`                        | Usa localStorage quando o backend não responde |

> Em produção, mantenha `VITE_ENABLE_OFFLINE_FALLBACK=false`.

## Estrutura do projeto

```
src/
├── app/
│   ├── App.tsx              # Entrypoint React
│   ├── Router.tsx           # Rotas (lazy loading por página)
│   └── providers/
│       └── AppProviders.tsx # Composição de todos os Providers
│
├── entities/                # Tipos de domínio puros (sem lógica)
│   ├── product.types.ts
│   ├── sale.types.ts
│   └── donation.types.ts
│
├── features/                # Módulos por domínio
│   ├── products/
│   │   ├── components/      # AddProductModal, EditProductModal, ProductList
│   │   ├── context/         # ProductsContext (state global de produtos)
│   │   ├── hooks/           # useProducts (filtros + stats)
│   │   └── services/
│   │       ├── productService.ts     # implementação localStorage (fallback)
│   │       └── productServiceApi.ts  # implementação API (ativo)
│   ├── sales/               # mesma estrutura
│   ├── donations/           # mesma estrutura
│   ├── dashboard/
│   └── reports/
│
├── pages/                   # Composição por rota (thin wrappers)
│   ├── CatalogPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProductsPage.tsx
│   ├── SalesPage.tsx
│   ├── DonationsPage.tsx
│   ├── ReportsPage.tsx
│   └── NotFoundPage.tsx
│
└── shared/
    ├── api/
    │   ├── client.ts        # HttpClient com retry, timeout e auth token
    │   └── types.ts         # StandardResponse<T>, ListResponse<T>, ApiError
    ├── components/          # Badge, Button, Card, Input, Modal, Skeleton, ...
    ├── config/
    │   └── api.config.ts    # URLs e endpoints centralizados
    ├── context/
    │   ├── ThemeContext.tsx
    │   └── ToastContext.tsx
    ├── hooks/
    │   ├── useApiError.ts   # normaliza erros de API em componentes
    │   └── useLocalStorage.ts
    └── utils/
        ├── cn.ts            # classnames helper (clsx + tailwind-merge)
        ├── csv.ts           # exportação de relatórios
        ├── formatters.ts    # moeda, data, sanitizeText
        └── storage.ts       # wrapper localStorage com prefixo
```

## Integração com o backend

O cliente HTTP em `src/shared/api/client.ts` aponta para `VITE_API_BASE_URL`. Todas as respostas seguem o envelope:

```ts
// recurso único
{ success: boolean; message: string; data: T }

// lista
{ success: boolean; message: string; data: T[] }
```

O endpoint `/reports` é a exceção — retorna o objeto diretamente sem envelope.

O token de autenticação (quando implementado) deve ser injetado via `apiClient.setAuthToken(token)`. O interceptor de request já está configurado para adicionar o header `Authorization: Bearer <token>` automaticamente.

### Fallback offline

Quando `VITE_ENABLE_OFFLINE_FALLBACK=true`, cada serviço captura erros de rede e recorre ao localStorage com dados de seed. Útil durante o desenvolvimento sem backend.

## Scripts disponíveis

```bash
npm run dev          # servidor de desenvolvimento
npm run build        # build de produção (tsc + vite)
npm run preview      # preview local do build
npm run lint         # ESLint (zero warnings)
npm run lint:fix     # ESLint com auto-fix
npm run format       # Prettier em src/**
npm run type-check   # tsc --noEmit
npm run test         # Vitest
npm run test:ui      # Vitest com interface visual
npm run test:coverage
```
