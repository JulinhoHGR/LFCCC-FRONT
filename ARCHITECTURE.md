# Arquitetura de API — Vitrine Frontend

## 📋 Quick Summary

Estrutura preparada para integração com backend FastAPI:

- ✅ HTTP Client genérico com retry automático
- ✅ Services abstraem localhost vs API
- ✅ Fallback automático para localStorage
- ✅ Tipos/contratos TypeScript prontos
- ✅ Exemplo completo de FastAPI
- ✅ Documentação de integração

## 📁 Arquitetura

```
src/shared/
├── api/
│   ├── client.ts        # HTTP Client genérico (GET, POST, PUT, DELETE, PATCH)
│   └── types.ts         # ApiError, ApiErrorResponse, etc
├── config/
│   └── api.config.ts    # URLs, endpoints, flags (VITE_API_*)
└── utils/
    └── storage.ts       # localStorage (fallback)

src/features/*/services/
├── productService.ts    # Implementação local (localStorage)
├── productServiceApi.ts # Implementação com API + fallback
├── saleService.ts
├── saleServiceApi.ts
└── (idem para donations)

src/features/*/context/
├── ProductsContext.tsx  # (trocar import aqui para usar API)
├── SalesContext.tsx
└── DonationsContext.tsx
```

## 🔄 Fluxo de Migração

### Passo 1: Variáveis de Ambiente

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:8000/api
VITE_ENABLE_OFFLINE_FALLBACK=true
```

### Passo 2: Trocar Imports nos Contextos

**src/features/products/context/ProductsContext.tsx:**

```diff
- import { productService } from '../services/productService';
+ import { productServiceApi as productService } from '../services/productServiceApi';
```

**src/features/sales/context/SalesContext.tsx:**

```diff
- import { saleService } from '../services/saleService';
+ import { saleServiceApi as saleService } from '../services/saleServiceApi';
```

**src/features/donations/context/DonationsContext.tsx:**

```diff
- import { donationService } from '../services/donationService';
+ import { donationServiceApi as donationService } from '../services/donationServiceApi';
```

### Passo 3: Implementar Backend

Use `BACKEND_EXAMPLE.py` como base. Implemente endpoints:

**Produtos:**

- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products`
- `PUT /api/products/{id}`
- `DELETE /api/products/{id}`
- `PATCH /api/products/{id}/stock`

**Vendas:**

- `GET /api/sales`
- `POST /api/sales`

**Doações:**

- `GET /api/donations`
- `POST /api/donations`
- `DELETE /api/donations/{id}`

### Passo 4: Rodar Backend

```bash
# FastAPI em localhost:8000
pip install fastapi uvicorn
uvicorn BACKEND_EXAMPLE:app --reload
```

### Passo 5: Testar

Frontend em `http://localhost:5173` → Backend em `http://localhost:8000` ✅

## 🛡️ Tratamento de Erros

Interceptadores automáticos:

```typescript
// 1. Retry exponencial para erros de rede
// 2. Fallback para localStorage se VITE_ENABLE_OFFLINE_FALLBACK=true
// 3. Erros de tipo ApiError com status e mensagem

try {
  await productService.list();
} catch (error) {
  if (error instanceof ApiError) {
    console.log(error.statusCode, error.message);
  }
}
```

## 🔐 Autenticação (Futura)

API Client tem suporte pronto para tokens:

```typescript
import { apiClient } from '@/shared/api/client';

// Após login
apiClient.setAuthToken(jwtToken);

// Todos os requests incluem Authorization: Bearer {token}
```

## 📊 Verificação de Saúde

Backend deve ter:

```
GET /health
```

Frontend pode usar para detectar se API está disponível.

## 🚀 Checklist de Integração

- [ ] FastAPI implementado com endpoints acima
- [ ] CORS configurado no FastAPI
- [ ] `.env.local` apontando para backend
- [ ] Imports dos contextos atualizados para `*ServiceApi`
- [ ] Testar fluxos de Create/Read/Update/Delete
- [ ] Testar fallback offline (desligar backend e verificar localStorage)
- [ ] Validar tipagem TypeScript (tipos de response batem com `Product`, `Sale`, `Donation`)

## 📚 Arquivos Importantes

- `BACKEND_INTEGRATION.md` — Documentação completa de integração
- `BACKEND_EXAMPLE.py` — Exemplo pronto de FastAPI
- `.env.example` — Template de variáveis
- `src/shared/api/client.ts` — HTTP Client (reutilizável em outros projetos)
- `src/shared/config/api.config.ts` — Configurações centralizadas

## ⚡ Dica: Fallback Offline

Se quiser desenvolver sem backend:

```bash
# .env.local
VITE_ENABLE_OFFLINE_FALLBACK=true
```

App vai:

1. Tentar API
2. Se falhar, usa localStorage
3. Mostra warning no console

Perfeito para desenvolvimento offline ou quando backend está em manutenção.

---

**Status:** ✅ Frontend pronto para receber backend FastAPI

**Próximo:** Implemente endpoints em FastAPI seguindo `BACKEND_EXAMPLE.py`
