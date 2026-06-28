# Integração com Backend FastAPI

Este documento explica como integrar o frontend Vitrine com seu backend FastAPI.

## Arquitetura Atual

### Modos de Operação

1. **Modo Offline (Desenvolvimento)**
   - Dados armazenados em `localStorage`
   - Seeds hardcoded carregados na primeira execução
   - Útil para desenvolvimento sem backend

2. **Modo Online (Produção)**
   - Chamadas HTTP para FastAPI
   - Fallback automático para localStorage se backend falhar
   - Retry automático com backoff exponencial

### Camadas

- **API Client**: `src/shared/api/client.ts` — HTTP genérico com retry, timeout, interceptadores
- **Config**: `src/shared/config/api.config.ts` — URLs e configurações centralizadas
- **Services**: `src/features/*/services/*ServiceApi.ts` — Lógica de negócio com fallback
- **Types**: `src/shared/api/types.ts` — Contratos de erro e resposta

## Como Ativar Backend

### 1. Criar `.env.local` na raiz do projeto

```bash
# Apontar para seu FastAPI
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000
VITE_ENABLE_OFFLINE_FALLBACK=true
```

### 2. Usar os Services com API

Mude os imports nos contextos:

**Antes** (localStorage):

```typescript
import { productService } from '../services/productService';
```

**Depois** (com API + fallback):

```typescript
import { productServiceApi as productService } from '../services/productServiceApi';
```

Faça o mesmo para:

- `src/features/products/context/ProductsContext.tsx` → use `productServiceApi`
- `src/features/sales/context/SalesContext.tsx` → use `saleServiceApi`
- `src/features/donations/context/DonationsContext.tsx` → use `donationServiceApi`

### 3. Implementar Endpoints no FastAPI

O backend deve implementar estes endpoints:

#### Produtos

```
GET    /api/products              # Lista produtos
POST   /api/products              # Cria produto
GET    /api/products/{id}         # Busca produto por ID
PUT    /api/products/{id}         # Atualiza produto
DELETE /api/products/{id}         # Deleta produto
PATCH  /api/products/{id}/stock   # Atualiza estoque (delta)
```

**Request Body (POST/PUT /api/products)**:

```json
{
  "sku": "CAM-001",
  "name": "Camiseta Básica",
  "description": "Descrição do produto",
  "category": "camiseta",
  "sizes": ["P", "M", "G"],
  "colors": ["Branco", "Preto"],
  "price": 49.9,
  "promoPrice": null,
  "costPrice": 22.0,
  "quantity": 50,
  "imageUrl": null
}
```

**Response Body (GET /api/products)**:

```json
{
  "data": [
    {
      "id": "uuid-string",
      "sku": "CAM-001",
      "name": "Camiseta Básica",
      "description": "Descrição",
      "category": "camiseta",
      "sizes": ["P", "M", "G"],
      "colors": ["Branco", "Preto"],
      "price": 49.9,
      "promoPrice": null,
      "costPrice": 22.0,
      "quantity": 50,
      "imageUrl": null,
      "isActive": true,
      "createdAt": "2026-05-28T10:00:00Z",
      "updatedAt": "2026-05-28T10:00:00Z"
    }
  ]
}
```

#### Vendas

```
GET    /api/sales              # Lista vendas
POST   /api/sales              # Registra venda
```

**Request Body (POST /api/sales)**:

```json
{
  "productId": "uuid",
  "productName": "Camiseta Básica",
  "productSku": "CAM-001",
  "quantity": 2,
  "unitPrice": 49.9,
  "discount": 0,
  "total": 99.8,
  "customerName": "João Silva",
  "paymentMethod": "pix",
  "size": "M",
  "color": "Branco",
  "notes": null
}
```

**Response** (mesmo formato que produto, dentro de "data")

#### Doações

```
GET    /api/donations          # Lista doações
POST   /api/donations          # Registra doação
DELETE /api/donations/{id}     # Remove doação
```

**Request Body (POST /api/donations)**:

```json
{
  "donorName": "Maria Silva",
  "description": "20 camisetas infantis",
  "category": "roupas",
  "monetaryValue": 0,
  "notes": "Em bom estado"
}
```

## Estrutura de Erro

Se algum endpoint retornar erro, deve ser neste formato:

```json
{
  "status": 400,
  "message": "Descrição do erro",
  "details": [
    {
      "field": "name",
      "message": "Nome é obrigatório"
    }
  ],
  "timestamp": "2026-05-28T10:00:00Z"
}
```

## Autenticação (Futura)

Quando implementar autenticação no FastAPI:

1. Backend retorna token JWT após login:

```json
{
  "access_token": "jwt-token-here",
  "token_type": "bearer"
}
```

2. Frontend armazena em sessionStorage:

```typescript
import { apiClient } from '@/shared/api/client';
apiClient.setAuthToken(token);
```

3. Todos os requests subsequentes incluem `Authorization: Bearer {token}`

## Desenvolvimento sem Backend

Se quiser desenvolver sem backend rodando:

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:8000/api
VITE_ENABLE_OFFLINE_FALLBACK=true
```

A aplicação vai:

1. Tentar conectar ao endpoint
2. Se falhar, usa localStorage automaticamente
3. Mostra warning no console

## Troubleshooting

### "Sem conexão com o servidor"

- Verifique se FastAPI está rodando
- Verifique `VITE_API_BASE_URL` no `.env.local`
- Verifique CORS no FastAPI:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Retornando 404

- Verifique se endpoint existe no FastAPI
- Verifique `apiConfig.endpoints` em `src/shared/config/api.config.ts`

### Retornando 500

- Verifique logs do FastAPI
- Valide payload enviado (compare com Request Body examples acima)

## Próximas Etapas

1. Implementar endpoints no FastAPI seguindo especificação acima
2. Mudar imports dos services nos contextos para usar `*ServiceApi`
3. Rodar FastAPI em localhost:8000
4. Testar fluxos no frontend
5. Implementar autenticação se necessário
