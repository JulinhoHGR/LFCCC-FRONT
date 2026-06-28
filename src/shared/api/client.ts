/**
 * HTTP Client
 *
 * Camada genérica para comunicação com backend FastAPI.
 * Inclui:
 * - Retry automático
 * - Timeout
 * - Error handling
 * - Token management (pronto para autenticação)
 * - Request/response interceptors
 */

import { apiConfig } from '@/shared/config/api.config';
import { ApiError, OfflineError, type ApiErrorResponse } from './types';

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: unknown;
  timeout?: number;
  retries?: number;
}

export interface HttpClientConfig {
  baseUrl?: string;
  defaultTimeout?: number;
  maxRetries?: number;
  interceptors?: {
    onRequest?: (config: RequestInit) => RequestInit | Promise<RequestInit>;
    onResponse?: (response: Response) => Response | Promise<Response>;
    onError?: (error: ApiError) => ApiError | Promise<ApiError>;
  };
}

export class HttpClient {
  private baseUrl: string;
  private defaultTimeout: number;
  private maxRetries: number;
  private interceptors: NonNullable<HttpClientConfig['interceptors']>;

  constructor(config: HttpClientConfig = {}) {
    this.baseUrl = config.baseUrl || apiConfig.baseUrl;
    this.defaultTimeout = config.defaultTimeout || apiConfig.timeout;
    this.maxRetries = config.maxRetries || 2;
    this.interceptors = config.interceptors || {};
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  /**
   * PATCH request
   */
  async patch<T>(endpoint: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  /**
   * Generic request method with retry logic
   */
  private async request<T>(endpoint: string, options: RequestOptions, retryCount = 0): Promise<T> {
    const url = this.buildUrl(endpoint);
    const timeout = options.timeout || this.defaultTimeout;
    const method = options.method || 'GET';

    let config: RequestInit = {
      method,
      headers: { ...apiConfig.defaultHeaders, ...options.headers },
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    // Interceptor: on request
    if (this.interceptors.onRequest) {
      config = await this.interceptors.onRequest(config);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, { ...config, signal: controller.signal });
      clearTimeout(timeoutId);

      // Interceptor: on response
      let finalResponse = response;
      if (this.interceptors.onResponse) {
        finalResponse = await this.interceptors.onResponse(response);
      }

      if (!finalResponse.ok) {
        const errorData = await this.parseErrorResponse(finalResponse);
        const error = new ApiError(finalResponse.status, errorData.message, errorData.details);

        // Interceptor: on error
        if (this.interceptors.onError) {
          throw await this.interceptors.onError(error);
        }
        throw error;
      }

      const data = await finalResponse.json();
      return data as T;
    } catch (error) {
      // Retry logic para erros de rede e timeouts
      if (
        retryCount < this.maxRetries &&
        (error instanceof TypeError || error instanceof DOMException)
      ) {
        const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.request<T>(endpoint, options, retryCount + 1);
      }

      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(408, 'Requisição expirou. Tente novamente.');
      }

      if (error instanceof TypeError) {
        throw new OfflineError('Não foi possível conectar ao servidor');
      }

      throw error;
    }
  }

  private buildUrl(endpoint: string): string {
    // Se já tem protocolo, não adiciona baseUrl
    if (endpoint.startsWith('http')) {
      return endpoint;
    }

    // Remove barras duplicadas
    const base = this.baseUrl.endsWith('/') ? this.baseUrl.slice(0, -1) : this.baseUrl;
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

    return `${base}${path}`;
  }

  private async parseErrorResponse(response: Response): Promise<ApiErrorResponse> {
    try {
      const data = await response.json();
      return data as ApiErrorResponse;
    } catch {
      return {
        status: response.status,
        message: response.statusText || 'Erro desconhecido',
      };
    }
  }

  /**
   * Set auth token (para autenticação futura)
   */
  setAuthToken(token: string | null): void {
    if (token) {
      // Guardar em sessionStorage/localStorage conforme necessário
      sessionStorage.setItem('api_token', token);
    } else {
      sessionStorage.removeItem('api_token');
    }
  }

  /**
   * Get auth token
   */
  getAuthToken(): string | null {
    return sessionStorage.getItem('api_token');
  }
}

// Export singleton instance
export const apiClient = new HttpClient({
  interceptors: {
    onRequest: async (config) => {
      const token = sessionStorage.getItem('api_token');
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
      return config;
    },
  },
});
