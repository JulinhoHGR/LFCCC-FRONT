/**
 * API Configuration
 *
 * Centraliza URLs e configurações de conexão com backend FastAPI.
 * Mude VITE_API_BASE_URL no .env.local para apontar para seu backend.
 *
 * Exemplo .env.local:
 * VITE_API_BASE_URL=http://localhost:8000/api/v1
 * VITE_API_TIMEOUT=30000
 * VITE_ENABLE_OFFLINE_FALLBACK=true
 *
 * Contrato canônico do backend: prefixo /api/v1 (alias /api também funciona).
 */

// URL base da API (inclui o prefixo /api/v1)
const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

/**
 * Origem do servidor (sem o prefixo da API), usada para servir arquivos
 * estáticos como imagens em /uploads/products/<uuid>.jpg.
 * Derivada da baseUrl removendo o sufixo /api ou /api/v1.
 */
const serverBaseUrl =
  import.meta.env.VITE_API_SERVER_URL || baseUrl.replace(/\/api(\/v\d+)?\/?$/, '');

export const apiConfig = {
  // URL base do backend FastAPI (com prefixo /api/v1)
  baseUrl,

  // Origem do servidor (sem prefixo), para imagens e arquivos estáticos
  serverBaseUrl,

  // Timeout para requisições (ms)
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,

  // Se true, usa localStorage como fallback quando API falha
  enableOfflineFallback: import.meta.env.VITE_ENABLE_OFFLINE_FALLBACK === 'true',

  // Headers padrão
  defaultHeaders: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },

  // Endpoints
  endpoints: {
    products: '/products',
    sales: '/sales',
    donations: '/donations',
    reports: '/reports',
    auth: '/auth',
  },
};

export type ApiConfig = typeof apiConfig;
