# Prompt para Agente — Backend FastAPI da aplicação "Vitrine" (LFCCC)

> Cole este documento inteiro como instrução para o agente de backend.
> O objetivo é produzir um backend **completo, funcional e profissional**, 100% compatível
> com o frontend React/Vite já existente neste repositório. **Não invente recursos fora do
> escopo descrito aqui.** Respeite rigorosamente o contrato de API (nomes de campos, formato
> das respostas, status HTTP e enums), pois o frontend já consome exatamente esses formatos.

---

## 1. Objetivo

Construir o backend da aplicação **Vitrine** — um sistema de gestão de bazar/loja beneficente
(produtos, vendas, doações e relatórios) usado por uma instituição. O frontend já está pronto
e espera um backend FastAPI seguindo o contrato abaixo.

O backend deve entregar:

- API REST em **FastAPI** com documentação OpenAPI (Swagger) automática.
- Persistência em **PostgreSQL** via **SQLAlchemy 2.0 (ORM, estilo declarativo/typed)** +
  **Alembic** para migrations.
- Validação com **Pydantic v2**.
- **Autenticação JWT completa** (registro, login, usuário atual, proteção de rotas).
- **Upload de imagem** de produto (arquivo salvo no servidor, retornando URL pública).
- **Baixa de estoque automática e transacional** ao registrar venda.
- Endpoint **`/reports`** com métricas agregadas.
- **Docker + docker-compose** (API + PostgreSQL).
- Testes automatizados (pytest) e qualidade de código.

---

## 2. Stack obrigatória

| Camada        | Tecnologia                                         |
| ------------- | -------------------------------------------------- |
| Framework     | FastAPI (Python 3.12+)                             |
| Servidor ASGI | Uvicorn (com Gunicorn em produção, opcional)       |
| ORM           | SQLAlchemy 2.0 (mapped/typed declarative)          |
| Migrations    | Alembic                                            |
| Validação     | Pydantic v2 + pydantic-settings                    |
| Banco         | PostgreSQL 16                                      |
| Auth          | JWT (`python-jose` ou `pyjwt`) + `passlib[bcrypt]` |
| Upload        | `python-multipart`                                 |
| Testes        | pytest + httpx (TestClient)                        |
| Lint/format   | ruff + black                                       |
| Container     | Docker + docker-compose                            |

Driver de banco: usar **psycopg (v3)** ou `psycopg2-binary`. Se usar acesso assíncrono,
manter coerência (async engine + `asyncpg`); caso contrário, engine síncrona é aceitável.
**Escolha uma abordagem (sync OU async) e seja consistente em todo o projeto.**

---

## 3. Contrato de integração com o frontend (CRÍTICO)

O frontend já implementa o client HTTP, os tipos e os serviços. **Estes pontos não são
negociáveis:**

### 3.1. Nomes de campos em `camelCase`

Todos os campos de request e response usam **camelCase** (ex.: `promoPrice`, `costPrice`,
`productId`, `customerName`, `paymentMethod`, `monetaryValue`, `donorName`, `recipientName`,
`productType`, `createdAt`, `updatedAt`, `isActive`, `imageUrl`).

> Como o Python usa `snake_case`, configure os schemas Pydantic com um alias gerador para
> `camelCase` e `populate_by_name=True`, de modo a **aceitar e retornar camelCase**:
>
> ```python
> from pydantic import BaseModel, ConfigDict
> from pydantic.alias_generators import to_camel
>
> class CamelModel(BaseModel):
>     model_config = ConfigDict(
>         alias_generator=to_camel,
>         populate_by_name=True,
>         from_attributes=True,
>     )
> ```
>
> Respostas devem ser serializadas **por alias** (`response_model_by_alias=True`, que é o padrão).

### 3.2. Formato das respostas

- **Listagens** retornam um envelope: `{ "data": [ ...itens... ] }`.
- **Recurso único** (get por id, create, update, patch) retorna o **objeto puro** (sem envelope).
- **DELETE** retorna **`204 No Content`** (corpo vazio).
- `createdAt` / `updatedAt` são strings **ISO 8601** (ex.: `"2026-05-28T10:00:00.000Z"`).
  Serialize datetimes como ISO 8601 com timezone UTC.
- `id` é **string** (use **UUID** representado como string).

### 3.3. Formato de erro (obrigatório)

Qualquer erro (4xx/5xx) deve retornar JSON neste formato exato, com o status HTTP correspondente:

```json
{
  "status": 400,
  "message": "Descrição amigável do erro",
  "details": [{ "field": "name", "message": "Nome é obrigatório" }],
  "timestamp": "2026-05-28T10:00:00.000Z"
}
```

- `details` é opcional (use para erros de validação campo a campo).
- Implemente **exception handlers** customizados para `RequestValidationError`,
  `HTTPException` e exceções de domínio, garantindo sempre esse shape.
- O frontend lê `message` e `details` desse corpo para exibir erros ao usuário.

### 3.4. CORS

Habilitar CORS para as origens de desenvolvimento e produção:

```python
allow_origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost:8080"]
allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
```

As origens devem vir de variável de ambiente (lista configurável).

### 3.5. Prefixo e porta

- Todas as rotas de negócio sob o prefixo **`/api`**.
- A API roda na porta **8000** (`http://localhost:8000/api`), conforme o `.env` padrão do frontend.

---

## 4. Entidades / Modelos de dados

Use **UUID** como PK (string nas respostas). Campos `createdAt`/`updatedAt` gerenciados pelo banco.

### 4.1. Product (`/api/products`)

| Campo         | Tipo                 | Regras                       |
| ------------- | -------------------- | ---------------------------- |
| `id`          | string (UUID)        | gerado                       |
| `sku`         | string               | obrigatório, **único**       |
| `name`        | string               | obrigatório                  |
| `description` | string               | obrigatório (pode ser vazio) |
| `category`    | enum ProductCategory | obrigatório                  |
| `sizes`       | string[]             | lista de ClothingSize        |
| `colors`      | string[]             | lista livre de strings       |
| `price`       | number (float)       | obrigatório, `>= 0`          |
| `promoPrice`  | number \| null       | opcional, `>= 0`             |
| `costPrice`   | number (float)       | obrigatório, `>= 0`          |
| `quantity`    | integer              | obrigatório, `>= 0`          |
| `imageUrl`    | string \| null       | opcional                     |
| `isActive`    | boolean              | default `true`               |
| `createdAt`   | string ISO           | gerado                       |
| `updatedAt`   | string ISO           | atualizado automaticamente   |

**Enum `ProductCategory`:** `camiseta`, `calca`, `vestido`, `saia`, `jaqueta`, `calcado`,
`acessorio`, `outro`.

**Enum `ClothingSize`:** `PP`, `P`, `M`, `G`, `GG`, `XGG`, `36`, `38`, `40`, `42`, `44`, `46`, `48`.
(Armazenar `sizes` como array de strings; validar contra esse conjunto.)

### 4.2. Sale (`/api/sales`)

| Campo           | Tipo               | Regras                                          |
| --------------- | ------------------ | ----------------------------------------------- |
| `id`            | string (UUID)      | gerado                                          |
| `productId`     | string (UUID)      | obrigatório, FK → Product                       |
| `productName`   | string             | snapshot do nome do produto no momento da venda |
| `productSku`    | string             | snapshot do SKU                                 |
| `quantity`      | integer            | obrigatório, `> 0`                              |
| `unitPrice`     | number (float)     | preço unitário no momento da venda              |
| `discount`      | number (float)     | percentual de desconto (0–100)                  |
| `total`         | number (float)     | total final da venda                            |
| `customerName`  | string \| null     | opcional                                        |
| `paymentMethod` | enum PaymentMethod | obrigatório                                     |
| `size`          | string \| null     | opcional                                        |
| `color`         | string \| null     | opcional                                        |
| `notes`         | string \| null     | opcional                                        |
| `createdAt`     | string ISO         | gerado                                          |

**Enum `PaymentMethod`:** `dinheiro`, `cartao_credito`, `cartao_debito`, `pix`, `boleto`.

> **Snapshots:** `productName`, `productSku`, `unitPrice` devem refletir o estado do produto no
> momento da venda (não recalcular dinamicamente depois). O backend é a fonte de verdade do
> `total` — recalcule no servidor: `total = unitPrice * quantity * (1 - discount/100)`,
> arredondando para 2 casas. Não confie cegamente no `total` recebido do cliente.

### 4.3. Donation (`/api/donations`)

| Campo           | Tipo                   | Regras                                             |
| --------------- | ---------------------- | -------------------------------------------------- |
| `id`            | string (UUID)          | gerado                                             |
| `direction`     | enum DonationDirection | obrigatório                                        |
| `donorName`     | string                 | obrigatório quando `direction = recebida`          |
| `recipientName` | string \| null         | usado quando `direction = doada`                   |
| `description`   | string                 | obrigatório                                        |
| `category`      | enum DonationCategory  | obrigatório                                        |
| `productType`   | string \| null         | opcional (não aplicável quando categoria=dinheiro) |
| `monetaryValue` | number (float)         | `>= 0`                                             |
| `notes`         | string                 | opcional (default "")                              |
| `createdAt`     | string ISO             | gerado                                             |

**Enum `DonationDirection`:** `recebida`, `doada`.
**Enum `DonationCategory`:** `dinheiro`, `roupas`, `calcados`, `acessorios`, `alimentos`, `outros`.

> **Atenção (correção de contrato):** o serviço de API atual do frontend
> (`donationServiceApi.ts`) envia apenas `donorName`, `description`, `category`, `monetaryValue`
> e `notes`. Porém o modelo real de doação (`donation.types.ts`) e o serviço local incluem
> também `direction`, `recipientName` e `productType`. **O backend deve suportar o modelo
> completo** (todos os campos acima), aceitando os campos opcionais ausentes com defaults
> sensatos (`direction` default `recebida`). Documente isso na entrega para que o time de
> frontend ajuste o `donationServiceApi.ts` e envie os campos completos.

### 4.4. User (autenticação)

| Campo          | Tipo          | Regras                                |
| -------------- | ------------- | ------------------------------------- |
| `id`           | string (UUID) | gerado                                |
| `name`         | string        | obrigatório                           |
| `email`        | string        | obrigatório, **único**, formato email |
| `passwordHash` | string        | nunca exposto em respostas            |
| `isActive`     | boolean       | default `true`                        |
| `createdAt`    | string ISO    | gerado                                |

Nunca retornar `passwordHash`. O schema de resposta de usuário expõe apenas
`id`, `name`, `email`, `isActive`, `createdAt`.

---

## 5. Especificação dos endpoints

> Todos sob `/api`. Respostas no formato definido na seção 3.

### 5.1. Produtos

| Método | Rota                   | Body               | Sucesso | Resposta                   |
| ------ | ---------------------- | ------------------ | ------- | -------------------------- |
| GET    | `/products`            | —                  | 200     | `{ "data": Product[] }`    |
| GET    | `/products/{id}`       | —                  | 200     | `Product`                  |
| POST   | `/products`            | ProductInput       | 201     | `Product`                  |
| PUT    | `/products/{id}`       | ProductInput       | 200     | `Product`                  |
| DELETE | `/products/{id}`       | —                  | 204     | —                          |
| PATCH  | `/products/{id}/stock` | `{ "delta": int }` | 200     | `Product`                  |
| POST   | `/products/{id}/image` | multipart `file`   | 200     | `Product` (com `imageUrl`) |

**ProductInput** (POST/PUT): `sku, name, description, category, sizes, colors, price,
promoPrice?, costPrice, quantity, imageUrl?`.

- `PATCH /stock` aplica `quantity = max(0, quantity + delta)` (delta pode ser negativo) e
  atualiza `updatedAt`. Retorna o produto atualizado.
- `POST /products/{id}/image`: ver seção 6 (upload).
- `DELETE`: pode ser **soft delete** (setar `isActive=false`) **ou** hard delete. Recomendado:
  hard delete simples, já que o frontend remove da lista. Se houver vendas associadas, impeça o
  hard delete ou mantenha a FK (as vendas guardam snapshot, então não dependem do produto).
  **Decisão recomendada:** hard delete; vendas continuam válidas pelos snapshots.

### 5.2. Vendas

| Método | Rota     | Body      | Sucesso | Resposta             |
| ------ | -------- | --------- | ------- | -------------------- |
| GET    | `/sales` | —         | 200     | `{ "data": Sale[] }` |
| POST   | `/sales` | SaleInput | 201     | `Sale`               |

**SaleInput** (o frontend envia): `productId, productName, productSku, quantity, unitPrice,
discount, total, customerName?, paymentMethod, size?, color?, notes?`.

Regras do POST `/sales` (**transação única**):

1. Validar que o produto existe (`productId`).
2. Validar que há estoque suficiente: `product.quantity >= quantity`. Caso contrário, retornar
   **`409 Conflict`** (ou `400`) com mensagem clara (ex.: "Estoque insuficiente").
3. Recalcular `total` no servidor (não confiar no valor do cliente).
4. Criar a venda **e** decrementar `product.quantity` na **mesma transação** (atômico).
   Em caso de falha, faça rollback completo.
5. Retornar a venda criada (201).

> O frontend hoje faz uma 2ª chamada `PATCH /products/{id}/stock` após a venda. Como o backend
> passará a dar baixa automaticamente, o endpoint `/stock` **deve continuar existindo** (é usado
> em ajustes manuais), mas a baixa por venda acontece **dentro** do POST `/sales`. Documente que
> o time de frontend deve **remover** a chamada extra de `PATCH /stock` em `saleServiceApi.ts`
> para evitar baixa dupla. Ordene a entrega para deixar isso explícito.

Ordenação: retornar vendas mais recentes primeiro (`createdAt` desc).

### 5.3. Doações

| Método | Rota              | Body          | Sucesso | Resposta                 |
| ------ | ----------------- | ------------- | ------- | ------------------------ |
| GET    | `/donations`      | —             | 200     | `{ "data": Donation[] }` |
| POST   | `/donations`      | DonationInput | 201     | `Donation`               |
| DELETE | `/donations/{id}` | —             | 204     | —                        |

**DonationInput**: `direction?, donorName, recipientName?, description, category, productType?,
monetaryValue, notes?`. Ver regras de campos na seção 4.3.

Ordenação: mais recentes primeiro.

### 5.4. Relatórios

| Método | Rota       | Query                                                                        | Resposta      |
| ------ | ---------- | ---------------------------------------------------------------------------- | ------------- |
| GET    | `/reports` | `days` (int, default 30), `paymentMethods` (csv), `donationCategories` (csv) | objeto abaixo |

O endpoint agrega vendas e doações dos últimos `days` dias. O **shape de resposta deve espelhar
exatamente** o que o frontend já calcula em `useReports.ts` (para ser drop-in):

```json
{
  "totalRevenue": 0,
  "totalSales": 0,
  "averageTicket": 0,
  "totalDonationsMonetary": 0,
  "totalDonationsCount": 0,
  "totalCombined": 0,
  "topProductsByRevenue": [{ "name": "", "sku": "", "revenue": 0, "units": 0 }],
  "topProductsByUnits": [{ "name": "", "sku": "", "revenue": 0, "units": 0 }],
  "salesByPaymentMethod": [{ "method": "pix", "count": 0, "revenue": 0, "pct": 0 }],
  "revenueByDay": [{ "date": "2026-06-01", "revenue": 0, "donations": 0, "count": 0 }]
}
```

Regras de cálculo (idênticas ao frontend):

- Janela: vendas/doações com `createdAt >= hoje - days` (zerando horas).
- Filtros opcionais: `paymentMethods` (lista de PaymentMethod) filtra vendas; `donationCategories`
  filtra doações.
- `totalRevenue` = soma de `total` das vendas filtradas.
- `totalDonationsMonetary` = soma de `monetaryValue` das doações filtradas.
- `totalCombined` = `totalRevenue + totalDonationsMonetary`.
- `averageTicket` = `totalRevenue / totalSales` (0 se não houver vendas).
- `topProductsByRevenue` / `topProductsByUnits`: agrega por produto (`name`, `sku`, soma de
  `revenue` e `units`), ordena desc, top 5.
- `salesByPaymentMethod`: agrupa por método, com `count`, `revenue` e `pct` (% sobre
  `totalRevenue`), ordenado por `revenue` desc.
- `revenueByDay`: um item por dia da janela (incluindo dias zerados), `date` no formato
  `YYYY-MM-DD`, com `revenue` (vendas), `donations` (valor monetário de doações) e `count`
  (nº de vendas) do dia.

### 5.5. Autenticação

| Método | Rota             | Body                        | Resposta                                                |
| ------ | ---------------- | --------------------------- | ------------------------------------------------------- |
| POST   | `/auth/register` | `{ name, email, password }` | 201 `User`                                              |
| POST   | `/auth/login`    | `{ email, password }`       | 200 `{ "access_token": "...", "token_type": "bearer" }` |
| GET    | `/auth/me`       | (Bearer token)              | 200 `User`                                              |

- Senhas hasheadas com bcrypt (`passlib`). Nunca armazenar/retornar texto puro.
- Login retorna **exatamente** `{ "access_token": "<jwt>", "token_type": "bearer" }` — é o
  formato que o `BACKEND_INTEGRATION.md` e o `apiClient.setAuthToken` do frontend esperam.
- O frontend já injeta `Authorization: Bearer <token>` automaticamente (interceptor em
  `client.ts`) quando há token salvo em `sessionStorage`.
- JWT: payload com `sub` (user id), `exp` configurável (ex.: 60 min). Segredo via env.

#### Proteção de rotas

- Proteja as rotas de **escrita** (`POST`/`PUT`/`PATCH`/`DELETE` de products, sales, donations,
  e o upload de imagem) exigindo JWT válido.
- **Importante (atenção ao frontend atual):** o frontend ainda **não possui tela de login**, e só
  envia o token se ele existir em `sessionStorage`. Para não quebrar a aplicação imediatamente:
  - Torne configurável via env `AUTH_REQUIRED` (default sugerido: `false` em desenvolvimento).
  - Quando `AUTH_REQUIRED=true`, todas as rotas de negócio exigem token.
  - Quando `false`, as rotas funcionam sem token (mas os endpoints de auth continuam disponíveis).
  - Deixe **leituras** (`GET`) públicas mesmo com auth ativa, **se** isso for desejado; caso
    contrário, proteja tudo. Documente claramente a decisão e como o frontend deve adicionar a
    tela de login (POST `/auth/login` → `apiClient.setAuthToken(token)`).

> Não implemente refresh tokens, RBAC ou multi-tenant — está fora do escopo.

### 5.6. Health check

| Método | Rota      | Resposta                                      |
| ------ | --------- | --------------------------------------------- |
| GET    | `/health` | `{ "status": "healthy", "timestamp": "..." }` |

(Sem prefixo `/api` é aceitável para health, conforme o exemplo atual.)

---

## 6. Upload de imagem de produto

- Endpoint: `POST /api/products/{id}/image`, `multipart/form-data`, campo `file`.
- Validar tipo (apenas `image/png`, `image/jpeg`, `image/webp`) e tamanho máximo (ex.: 5 MB).
- Salvar o arquivo em um diretório de uploads (ex.: `./uploads/products/<uuid>.<ext>`),
  montado como volume no Docker.
- Servir os arquivos estáticos via `StaticFiles` em `/uploads` (ex.:
  `app.mount("/uploads", StaticFiles(directory="uploads"))`).
- Atualizar `product.imageUrl` com a URL pública absoluta/relativa servível
  (ex.: `http://localhost:8000/uploads/products/<uuid>.png` — base configurável por env).
- Retornar o `Product` atualizado.
- Sanitizar nomes de arquivo; nunca usar o nome enviado pelo cliente diretamente no path.

---

## 7. Seed de dados inicial

Crie um script/comando de seed (executável e idempotente) que popule o banco com dados
equivalentes aos seeds do frontend, para facilitar o desenvolvimento:

- **5 produtos** (ver `productService.ts`): SKUs `CAM-001`, `CAL-001`, `VES-001`, `JAQ-001`
  (`quantity: 0` — para testar "esgotado"), `SAI-001`, com categorias, tamanhos, cores, preços
  e custos correspondentes.
- **Algumas vendas** de exemplo (ver `saleService.ts`).
- **4 doações** de exemplo, cobrindo `direction: recebida` e `doada` (ver `donationService.ts`).
- **1 usuário admin** padrão (email/senha vindos de env, ex.: `admin@vitrine.local`).

O seed deve ser opcional (rodar via `python -m app.seed` ou flag), não automático em produção.

---

## 8. Estrutura de projeto (arquitetura REST em camadas)

Organize o backend como uma **API REST em camadas**, com separação clara de responsabilidades
(router → service → repository → model). Isso mantém os controllers HTTP finos, concentra as
regras de negócio nos services e isola o acesso a dados nos repositories.

### 8.1. Convenções REST

- **Versionamento de API:** todas as rotas de negócio sob `/api/v1` (ex.:
  `/api/v1/products`). O frontend hoje usa `VITE_API_BASE_URL=http://localhost:8000/api`;
  então mantenha **compatibilidade**: exponha `/api/v1` como caminho canônico e configure o
  frontend para `http://localhost:8000/api/v1` **ou** monte também um alias `/api` → `v1`.
  Documente a decisão (recomendado: usar `/api/v1` e atualizar o `.env` do frontend).
- **Recursos no plural** (`/products`, `/sales`, `/donations`), substantivos, sem verbos.
- **Métodos HTTP semânticos:** `GET` (ler), `POST` (criar), `PUT` (substituir), `PATCH`
  (atualização parcial), `DELETE` (remover).
- **Status codes corretos:** 200 (ok), 201 (criado), 204 (sem conteúdo), 400/422 (validação),
  401 (não autenticado), 403 (sem permissão), 404 (não encontrado), 409 (conflito, ex.:
  estoque insuficiente / SKU duplicado).
- **Sub-recursos** para ações sobre um recurso: `/products/{id}/stock`, `/products/{id}/image`.
- **Stateless:** autenticação via `Authorization: Bearer <jwt>` a cada request; sem sessão no servidor.

### 8.2. Camadas

| Camada           | Responsabilidade                                                                                                      |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| **routers**      | Controllers HTTP: definição de rotas, status codes, (de)serialização via schemas, dependências. Sem regra de negócio. |
| **services**     | Regras de negócio e orquestração (ex.: venda transacional, baixa de estoque, agregação de relatórios).                |
| **repositories** | Acesso a dados via SQLAlchemy (queries, persistência). Único ponto que fala com a sessão do banco.                    |
| **models**       | Entidades SQLAlchemy (tabelas).                                                                                       |
| **schemas**      | Contratos Pydantic de entrada/saída (camelCase, validação).                                                           |

### 8.3. Layout de pastas

```
backend/
├── app/
│   ├── main.py                  # cria app, CORS, exception handlers, StaticFiles, monta router /api/v1
│   ├── core/
│   │   ├── config.py            # pydantic-settings (env)
│   │   ├── database.py          # engine, SessionLocal, Base, get_db
│   │   ├── security.py          # hash de senha, criação/validação de JWT
│   │   └── errors.py            # exceções de domínio + handlers (shape de erro padrão)
│   ├── api/
│   │   ├── deps.py              # dependências reutilizáveis (db session, current_user, auth opcional)
│   │   └── v1/
│   │       ├── router.py        # APIRouter raiz que agrega todos os routers de recurso
│   │       └── routers/
│   │           ├── products.py  # controller REST de produtos (+ /stock, /image)
│   │           ├── sales.py     # controller REST de vendas
│   │           ├── donations.py # controller REST de doações
│   │           ├── reports.py   # controller REST de relatórios
│   │           └── auth.py      # register, login, me
│   ├── schemas/                 # Pydantic: base CamelModel + inputs/responses por recurso
│   │   ├── common.py            # CamelModel, ErrorResponse, ListResponse[T]
│   │   ├── product.py
│   │   ├── sale.py
│   │   ├── donation.py
│   │   ├── report.py
│   │   └── user.py
│   ├── models/                  # SQLAlchemy: Product, Sale, Donation, User
│   ├── repositories/            # acesso a dados por recurso
│   │   ├── product_repository.py
│   │   ├── sale_repository.py
│   │   ├── donation_repository.py
│   │   └── user_repository.py
│   ├── services/                # regras de negócio
│   │   ├── product_service.py
│   │   ├── sale_service.py       # venda transacional + baixa de estoque
│   │   ├── donation_service.py
│   │   ├── report_service.py     # agregações do /reports
│   │   └── auth_service.py
│   └── seed.py                  # seed idempotente (produtos, vendas, doações, admin)
├── alembic/                     # migrations
├── alembic.ini
├── tests/
│   ├── conftest.py
│   ├── test_products.py
│   ├── test_sales.py
│   ├── test_donations.py
│   ├── test_reports.py
│   └── test_auth.py
├── uploads/                     # volume de imagens (servido em /uploads)
├── pyproject.toml               # deps + config ruff/black
├── requirements.txt             # (ou usar uv/poetry — documentar)
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── README.md
```

### 8.4. Fluxo de uma requisição (exemplo: criar venda)

```
POST /api/v1/sales
  → routers/sales.py        valida body (SaleInput), injeta db + current_user
  → services/sale_service.py
        valida produto, valida estoque, recalcula total,
        abre transação: cria venda + decrementa estoque, commit/rollback
  → repositories/sale_repository.py + product_repository.py
  → models (SQLAlchemy)     persistência
  ← retorna Sale (201), serializado pelo schema em camelCase
```

> Mantenha os **routers finos**: nada de query SQL ou regra de negócio dentro deles. As rotas só
> traduzem HTTP ↔ chamadas de service. Toda transação atômica (como a venda) vive no service.

---

## 9. Configuração (variáveis de ambiente)

Forneça `.env.example` com pelo menos:

```env
DATABASE_URL=postgresql+psycopg://vitrine:vitrine@db:5432/vitrine
JWT_SECRET=troque-este-segredo
JWT_EXPIRE_MINUTES=60
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
AUTH_REQUIRED=false
UPLOAD_DIR=uploads
PUBLIC_BASE_URL=http://localhost:8000
ADMIN_EMAIL=admin@vitrine.local
ADMIN_PASSWORD=changeme
```

Carregar via `pydantic-settings`. Nada de segredos hardcoded no código.

---

## 10. Docker

- **Dockerfile** multi-stage enxuto (Python 3.12-slim), instala deps, copia app, expõe 8000,
  roda `uvicorn app.main:app --host 0.0.0.0 --port 8000`.
- **docker-compose.yml** com 2 serviços:
  - `db`: `postgres:16`, volume persistente, healthcheck, credenciais via env.
  - `api`: build do backend, depende do `db` (saudável), aplica migrations Alembic no startup
    (entrypoint que roda `alembic upgrade head` antes do uvicorn), monta volume `./uploads`.
- `docker compose up` deve subir tudo funcional, conectável pelo frontend em
  `http://localhost:8000/api`.

---

## 11. Migrations e qualidade

- Configurar **Alembic** com migration inicial cobrindo todas as tabelas (products, sales,
  donations, users) e índices (ex.: `sku` único em products, `email` único em users).
- **Testes (pytest)** cobrindo, no mínimo:
  - CRUD de produtos (incluindo SKU duplicado → erro).
  - Venda com baixa de estoque transacional + estoque insuficiente → 409/400.
  - Doações (incluindo `direction`/`recipientName`/`productType`).
  - Cálculo do `/reports` (valores agregados conferindo com casos conhecidos).
  - Fluxo de auth (register, login, `/me`, acesso protegido com/sem token).
  - Formato de erro padrão é respeitado.
- Usar banco de teste isolado (SQLite em memória **ou** Postgres de teste — preferir Postgres
  para fidelidade de tipos como UUID/JSON).
- **ruff** + **black** sem erros. Type hints em todo o código.
- Tratar `category`, `paymentMethod`, `direction` como **Enums** validados (retornar 422/400
  formatado no shape de erro quando inválido).

---

## 12. Resumo dos contratos que NÃO podem mudar

1. Campos em **camelCase** em todos os requests/responses.
2. Listagens com envelope `{ "data": [...] }`; recurso único = objeto puro; DELETE = 204.
3. `id` como string (UUID); datas ISO 8601.
4. Formato de erro `{ status, message, details?, timestamp }`.
5. Login retorna `{ "access_token", "token_type": "bearer" }`.
6. Rotas exatas e métodos da seção 5.
7. Enums com os valores literais exatos da seção 4.
8. `/reports` no shape exato da seção 5.4.

---

## 13. Itens a documentar na entrega (para o time de frontend ajustar)

1. `donationServiceApi.ts` precisa enviar também `direction`, `recipientName`, `productType`.
2. `saleServiceApi.ts` deve **remover** o `PATCH /products/{id}/stock` extra após criar venda
   (a baixa passou a ser feita pelo backend na transação).
3. Pequeno bug no frontend: em `productServiceApi.ts`, método `updateStock`, há
   `apiConfig.enableOffallback` (typo) que deveria ser `apiConfig.enableOfflineFallback` —
   sinalizar para correção.
4. Se `AUTH_REQUIRED=true`, o frontend precisa de uma tela de login chamando `/auth/login` e
   `apiClient.setAuthToken(token)`.

---

## 14. Critérios de aceite

- `docker compose up` sobe API + Postgres; migrations aplicadas; seed opcional disponível.
- Swagger acessível em `/docs`; todos os endpoints da seção 5 implementados e funcionais.
- Frontend, apontando `VITE_API_BASE_URL=http://localhost:8000/api`, consegue:
  listar/criar/editar/excluir produtos, registrar venda (com baixa de estoque), registrar/excluir
  doações e carregar relatórios — sem erros de contrato.
- Respostas e erros no formato exato especificado.
- Testes passando; ruff/black limpos.
- README com instruções de setup, env, execução, migrations, seed e testes.

> **Não** adicionar: GraphQL, websockets, filas, cache distribuído, multi-tenant, RBAC,
> refresh tokens, paginação avançada ou qualquer recurso não citado aqui. Mantenha o escopo
> enxuto, profissional e fiel ao frontend existente.

```

```
