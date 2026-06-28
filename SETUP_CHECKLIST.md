## ✅ Backend Integration Checklist

**Data:** 28 de maio de 2026  
**Status:** Frontend preparado para integração com FastAPI

---

## 📦 Arquivos Criados

### Camada de API

- [x] `src/shared/api/client.ts` — HTTP Client genérico com retry, timeout, interceptadores
- [x] `src/shared/api/types.ts` — Tipos de erro e resposta (ApiError, OfflineError, etc)
- [x] `src/shared/config/api.config.ts` — Configurações centralizadas (URLs, endpoints, flags)

### Services Refatorados (com fallback)

- [x] `src/features/products/services/productServiceApi.ts` — Chamadas API + localStorage fallback
- [x] `src/features/sales/services/saleServiceApi.ts` — Idem para vendas
- [x] `src/features/donations/services/donationServiceApi.ts` — Idem para doações

### Hooks

- [x] `src/shared/hooks/useApiError.ts` — Hook para tratamento consistente de erros

### Documentação

- [x] `BACKEND_INTEGRATION.md` — Guia completo de integração (endpoints, contrato, troubleshooting)
- [x] `ARCHITECTURE.md` — Diagrama de arquitetura e fluxo de migração
- [x] `BACKEND_EXAMPLE.py` — Exemplo funcional de FastAPI pronto para usar
- [x] `.env.example` — Template atualizado de variáveis de ambiente
- [x] `docs/API_ERROR_HANDLING_EXAMPLE.ts` — Exemplos de uso dos hooks

---

## 🎯 Próximos Passos

### 1️⃣ Preparar Backend (Você)

```bash
# Instalar FastAPI
pip install fastapi uvicorn python-multipart pydantic

# Usar BACKEND_EXAMPLE.py como base
# Ou copiar a estrutura de endpoints do arquivo
```

**Endpoints mínimos necessários:**

```
GET    /api/products              # Lista
POST   /api/products              # Criar
GET    /api/products/{id}         # Buscar
PUT    /api/products/{id}         # Atualizar
DELETE /api/products/{id}         # Deletar
PATCH  /api/products/{id}/stock   # Estoque

GET    /api/sales                 # Lista
POST   /api/sales                 # Criar

GET    /api/donations             # Lista
POST   /api/donations             # Criar
DELETE /api/donations/{id}        # Deletar
```

### 2️⃣ Configurar Frontend para API

**a) Criar `.env.local` na raiz do projeto:**

```bash
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000
VITE_ENABLE_OFFLINE_FALLBACK=true
```

**b) Atualizar imports nos contextos:**

```typescript
// src/features/products/context/ProductsContext.tsx
- import { productService } from '../services/productService';
+ import { productServiceApi as productService } from '../services/productServiceApi';

// src/features/sales/context/SalesContext.tsx
- import { saleService } from '../services/saleService';
+ import { saleServiceApi as saleService } from '../services/saleServiceApi';

// src/features/donations/context/DonationsContext.tsx
- import { donationService } from '../services/donationService';
+ import { donationServiceApi as donationService } from '../services/donationServiceApi';
```

### 3️⃣ Testar Integração

```bash
# Terminal 1: Frontend em porta 5173
npm run dev

# Terminal 2: Backend em porta 8000
uvicorn BACKEND_EXAMPLE:app --reload --port 8000
```

Abrir `http://localhost:5173` e testar:

- [ ] Criar produto
- [ ] Listar produtos
- [ ] Registrar venda (deve decrementar estoque)
- [ ] Registrar doação
- [ ] Relatórios (soma vendas + doações)
- [ ] Desconectar backend → verificar fallback para localStorage

### 4️⃣ Implementar Autenticação (Opcional)

Quando implementar JWT no FastAPI:

```typescript
// No seu login endpoint:
const { access_token } = await api.post('/auth/login', { email, password });
apiClient.setAuthToken(access_token);

// Todos os requests subsequentes incluem Authorization: Bearer {token}
```

---

## 📚 Documentação

| Arquivo                              | Propósito                              |
| ------------------------------------ | -------------------------------------- |
| `BACKEND_INTEGRATION.md`             | **Leia primeiro** — Guia passo-a-passo |
| `ARCHITECTURE.md`                    | Visão geral de arquitetura             |
| `BACKEND_EXAMPLE.py`                 | Exemplo pronto para copiar/adaptar     |
| `docs/API_ERROR_HANDLING_EXAMPLE.ts` | Exemplos de uso com erros              |
| `.env.example`                       | Template de variáveis                  |

---

## 🔧 Troubleshooting

### "Erro 404 Not Found"

- [ ] FastAPI rodando em `http://localhost:8000`?
- [ ] Endpoint existe no backend?
- [ ] `VITE_API_BASE_URL` correto?

### "Sem conexão com o servidor"

- [ ] Backend derrubado? App volta para localStorage
- [ ] CORS configurado no FastAPI?
- [ ] Firewall bloqueando porta 8000?

### "Dados ainda em localStorage"

- [ ] `VITE_ENABLE_OFFLINE_FALLBACK=true` deixa localStorage como fallback
- [ ] Se quiser forçar API, mude para `false`

### "Type errors"

- [ ] Response do backend bate com tipos TypeScript?
- [ ] Verifique `ApiSuccessResponse<T>` em `src/shared/api/types.ts`

---

## ✨ Recursos Avançados (Futuros)

Estrutura já pronta para:

- ✅ Retry automático com exponential backoff
- ✅ Timeout customizável
- ✅ Interceptadores de request/response
- ✅ Token JWT/Bearer
- ✅ Fallback offline
- ✅ Error typing genérico

---

## 📊 Arquitetura em Diagrama

```
┌─────────────────────────────────────┐
│   React Component (UI)              │
│   (ProductList, SaleForm, etc)      │
└─────────────────────┬───────────────┘
                      │
┌─────────────────────▼───────────────┐
│   Contexts + Hooks                  │
│   (useProducts, useSales, etc)      │
└─────────────────────┬───────────────┘
                      │
┌─────────────────────▼───────────────┐
│   Services (*ServiceApi)             │
│   (productServiceApi, etc)           │
│   - Chamadas HTTP                   │
│   - Fallback localStorage           │
└─────────────────────┬───────────────┘
                      │
┌─────────────────────▼───────────────┐
│   HTTP Client                       │
│   (src/shared/api/client.ts)       │
│   - Retry automático               │
│   - Timeout                        │
│   - Interceptadores                │
└─────────────────────┬───────────────┘
                      │
         ┌────────────┴────────────┐
         │                         │
    ┌────▼────┐            ┌──────▼──────┐
    │ Backend  │            │ localStorage │
    │ FastAPI  │            │ (fallback)   │
    │ :8000    │            │              │
    └──────────┘            └──────────────┘
```

---

## 🎓 Como Funciona o Fallback

```javascript
// Services chamam HttpClient
// HttpClient tenta chamar backend
// Se falha E VITE_ENABLE_OFFLINE_FALLBACK=true:
//   → Volta para localStorage
// Se falha E VITE_ENABLE_OFFLINE_FALLBACK=false:
//   → Lança erro ApiError

// Logo: Desenvolvedor que controla se quer fallback
```

---

## 💾 Dados na Transição

**Cenário 1: Começando com dados hardcoded**

- App primeiro carrega localStorage (vazio)
- Contextos inicializam com seeds hardcoded
- Quando conectar ao backend, GET traz dados reais
- Dados antigos (localStorage) são sobrescritos

**Cenário 2: Já tem dados em localStorage**

- Limpar localStorage antes de produção
- Ou migrar dados via script de migração
- Backend retorna dados "truth"

**Cenário 3: Modo offline híbrido**

- Modificações locais são gravadas em localStorage
- Quando backend volta online, sincronizar (fora do escopo)

---

## 🚀 Status

```
✅ Frontend preparado
✅ Services abstração completa
✅ Error handling completo
⏳ Backend (Você implementa)
⏳ Integração (Você testa)
```

**Você agora pode:**

1. Implementar FastAPI em Python
2. Trocar 3 linhas nos contextos
3. Rodar frontend + backend
4. Testar integração

Qualquer dúvida, consulte `BACKEND_INTEGRATION.md` 📖

---

**Criado:** 28/05/2026  
**Estrutura:** Pronta para backend FastAPI em Python
