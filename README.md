# LFCCC-FRONT

Frontend do sistema de administração de recursos da **Liga Feminina de Combate ao Câncer (LCCC)** — vitrine e controle de loja de roupas, vendas, doações e relatórios financeiros.

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

## Sobre o projeto

Aplicação web SPA para gestão operacional da vitrine da LCCC: cadastro de produtos (roupas e acessórios), registro de vendas, controle de doações recebidas e doadas, dashboard com indicadores e relatórios exportáveis.

O frontend foi construído para integrar com um backend **FastAPI** via REST (`/api/v1`), com **fallback automático para `localStorage`** quando o backend está indisponível — ideal para desenvolvimento local e resiliência em produção.

---

## Funcionalidades

| Módulo | Descrição |
|--------|-----------|
| **Catálogo** | Vitrine visual com busca, filtros por categoria, ações rápidas de venda, edição e exclusão |
| **Dashboard** | KPIs de produtos, vendas do dia, receita mensal, alertas de estoque e vendas recentes |
| **Produtos** | CRUD completo com SKU, categorias, tamanhos, cores, preços, promoção e upload de imagem |
| **Vendas** | Registro com quantidade, desconto, forma de pagamento, tamanho/cor e atualização de estoque |
| **Doações** | Doações recebidas e doadas a pacientes (dinheiro, roupas, calçados) |
| **Relatórios** | Receita, ticket médio, top produtos, vendas por pagamento, evolução diária e exportação CSV |
| **Tema** | Modo claro/escuro com persistência em `localStorage` |
| **Offline** | Fallback para `localStorage` quando `VITE_ENABLE_OFFLINE_FALLBACK=true` |

### Formas de pagamento suportadas

Dinheiro, cartão de crédito, cartão de débito, PIX e boleto.

### Categorias de produto

Camiseta, calça, vestido, saia, jaqueta, calçado, acessório e outro.

---

## Stack tecnológica

| Camada | Tecnologia |
|--------|------------|
| Framework | React 18 + TypeScript |
| Build | Vite 6 |
| Estilização | Tailwind CSS 3 |
| Roteamento | React Router 6 (lazy loading) |
| HTTP | Axios (cliente customizado com retry) |
| Ícones | Lucide React |
| Testes | Vitest + Testing Library |
| Qualidade | ESLint 9 + Prettier |

---

## Estrutura do projeto

```
src/
├── app/                    # App shell, router e providers globais
├── pages/                  # Páginas por rota
├── features/               # Módulos por domínio (products, sales, donations, reports, dashboard)
│   └── */services/         # productService.ts (local) + productServiceApi.ts (API + fallback)
├── entities/               # Tipos e contratos de domínio
└── shared/
    ├── api/                # HTTP client, tipos de erro
    ├── components/         # Design system (Button, Modal, Input, etc.)
    ├── config/             # api.config.ts — URLs e endpoints
    ├── context/            # Theme, Toast
    ├── hooks/              # useApiError, useLocalStorage
    └── utils/              # formatters, CSV, storage
```

Arquitetura orientada a **features**, com separação clara entre camada de apresentação, contexto de estado e serviços de dados.

Documentação complementar:

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — fluxo de integração com API
- [`BACKEND_INTEGRATION.md`](./BACKEND_INTEGRATION.md) — contrato de endpoints e troubleshooting
- [`BACKEND_EXAMPLE.py`](./BACKEND_EXAMPLE.py) — exemplo funcional de FastAPI
- [`SETUP_CHECKLIST.md`](./SETUP_CHECKLIST.md) — checklist de integração

---

## Pré-requisitos

- **Node.js** ≥ 20 (ver [`.nvmrc`](./.nvmrc))
- **npm** ≥ 9
- Backend FastAPI (opcional em dev com fallback offline)

---

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone https://github.com/JulinhoHGR/LFCCC-FRONT.git
cd LFCCC-FRONT
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` conforme seu ambiente. **Nunca commite este arquivo.**

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação abre em [http://localhost:5173](http://localhost:5173).

### 5. Build de produção

```bash
npm run build
npm run preview   # preview local do build
```

---

## Variáveis de ambiente

| Variável | Obrigatória | Padrão | Descrição |
|----------|-------------|--------|-----------|
| `VITE_API_BASE_URL` | Não | `http://localhost:8000/api/v1` | URL base da API FastAPI |
| `VITE_API_SERVER_URL` | Não | derivada da base | Origem do servidor para imagens (`/uploads/...`) |
| `VITE_API_TIMEOUT` | Não | `30000` | Timeout das requisições (ms) |
| `VITE_ENABLE_OFFLINE_FALLBACK` | Não | `false` | Usa `localStorage` se a API falhar |
| `VITE_APP_NAME` | Não | `Vitrine` | Nome exibido na aplicação |
| `VITE_ENABLE_ANALYTICS` | Não | `false` | Flag para analytics futuro |

**Desenvolvimento local recomendado:**

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_ENABLE_OFFLINE_FALLBACK=true
```

**Produção:**

```env
VITE_API_BASE_URL=https://seu-dominio.com/api/v1
VITE_ENABLE_OFFLINE_FALLBACK=false
```

---

## Scripts disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Type-check + build de produção |
| `npm run preview` | Preview do build local |
| `npm run lint` | ESLint (max-warnings 0) |
| `npm run lint:fix` | ESLint com auto-fix |
| `npm run format` | Prettier em `src/**/*.{ts,tsx,css}` |
| `npm run type-check` | Verificação TypeScript sem emit |
| `npm run test` | Vitest em modo watch |
| `npm run test:ui` | Vitest UI |
| `npm run test:coverage` | Cobertura de testes |

---

## Integração com backend

O frontend consome a API REST com prefixo canônico `/api/v1`. Os contextos já utilizam os services com API:

```typescript
import { productServiceApi as productService } from '../services/productServiceApi';
```

### Endpoints esperados

| Recurso | Métodos |
|---------|---------|
| Produtos | `GET`, `POST`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}`, `PATCH /{id}/stock` |
| Vendas | `GET`, `POST` |
| Doações | `GET`, `POST`, `DELETE /{id}` |
| Saúde | `GET /health` |

### Fluxo de dados

```
Página / Hook → Context → ServiceApi → HTTP Client → FastAPI
                              ↓ (falha + fallback habilitado)
                         localStorage
```

O cliente HTTP (`src/shared/api/client.ts`) inclui:

- Retry com backoff exponencial para erros de rede
- Timeout configurável
- Interceptadores de erro tipados (`ApiError`)
- Suporte preparado para autenticação JWT (`setAuthToken`)

Para detalhes completos do contrato, consulte [`BACKEND_INTEGRATION.md`](./BACKEND_INTEGRATION.md).

---

## Rotas da aplicação

| Rota | Página |
|------|--------|
| `/catalog` | Catálogo / vitrine (página inicial) |
| `/dashboard` | Dashboard com KPIs |
| `/products` | Gestão de produtos |
| `/sales` | Histórico e registro de vendas |
| `/donations` | Doações recebidas e doadas |
| `/reports` | Relatórios e exportação CSV |

---

## Deploy

O projeto gera assets estáticos em `dist/` após `npm run build`. Compatível com:

- **Vercel**, **Netlify**, **Cloudflare Pages** — SPA com fallback para `index.html`
- Qualquer servidor estático (Nginx, S3 + CloudFront)

Configure as variáveis `VITE_*` no painel do provedor **antes** do build — Vite embute esses valores no bundle.

---

## Segurança

- `.env.local` e variantes estão no `.gitignore` — não commitar credenciais
- Headers de segurança configurados no `vite.config.ts` (dev server)
- Tokens de autenticação armazenados em `sessionStorage` (quando implementado)
- Variáveis `VITE_*` são expostas no cliente — nunca coloque secrets sensíveis nelas

---

## Contribuindo

1. Crie uma branch a partir de `main`
2. Mantenha o padrão de features em `src/features/`
3. Execute `npm run type-check` e `npm run build` antes do PR
4. Siga as convenções de ESLint e Prettier do projeto

---

## Licença

Projeto privado da Liga Feminina de Combate ao Câncer (LCCC). Consulte os mantenedores para uso e distribuição.

---

## Repositório

**GitHub:** [github.com/JulinhoHGR/LFCCC-FRONT](https://github.com/JulinhoHGR/LFCCC-FRONT)
