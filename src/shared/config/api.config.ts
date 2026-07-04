/**
 * Configurações centralizadas de conexão com o backend.
 *
 * Para desenvolvimento local, crie um .env.local com:
 *   VITE_API_BASE_URL=http://localhost:8000/api/v1
 *   VITE_ENABLE_OFFLINE_FALLBACK=true
 */

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Origem do servidor sem o prefixo /api — usada para montar URLs de imagens (/uploads/...)
const serverBaseUrl =
  import.meta.env.VITE_API_SERVER_URL || baseUrl.replace(/\/api(\/v\d+)?\/?$/, '');

export const apiConfig = {
  baseUrl,
  serverBaseUrl,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,
  enableOfflineFallback: import.meta.env.VITE_ENABLE_OFFLINE_FALLBACK === 'true',
  defaultHeaders: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  endpoints: {
    products: '/products',
    sales: '/sales',
    donations: '/donations',
    reports: '/reports',
    auth: '/auth',
  },
};

export type ApiConfig = typeof apiConfig;
