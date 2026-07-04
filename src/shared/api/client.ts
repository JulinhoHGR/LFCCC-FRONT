// HTTP client com retry, timeout, interceptors e injeção de auth token.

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

  async get<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  async put<T>(endpoint: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  async patch<T>(endpoint: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  }

  async delete<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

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

    if (this.interceptors.onRequest) {
      config = await this.interceptors.onRequest(config);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, { ...config, signal: controller.signal });
      clearTimeout(timeoutId);

      let finalResponse = response;
      if (this.interceptors.onResponse) {
        finalResponse = await this.interceptors.onResponse(response);
      }

      if (!finalResponse.ok) {
        const errorData = await this.parseErrorResponse(finalResponse);
        const error = new ApiError(finalResponse.status, errorData.message, errorData.details);
        if (this.interceptors.onError) throw await this.interceptors.onError(error);
        throw error;
      }

      // 204 No Content — DELETE e alguns PATCH retornam sem body
      const data = finalResponse.status === 204 ? undefined : await finalResponse.json();
      return data as T;
    } catch (error) {
      // Retry com exponential backoff para erros de rede e timeout
      if (
        retryCount < this.maxRetries &&
        (error instanceof TypeError || error instanceof DOMException)
      ) {
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.request<T>(endpoint, options, retryCount + 1);
      }

      if (error instanceof ApiError) throw error;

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
    if (endpoint.startsWith('http')) return endpoint;
    const base = this.baseUrl.endsWith('/') ? this.baseUrl.slice(0, -1) : this.baseUrl;
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${base}${path}`;
  }

  private async parseErrorResponse(response: Response): Promise<ApiErrorResponse> {
    try {
      return (await response.json()) as ApiErrorResponse;
    } catch {
      return {
        status: response.status,
        message: response.statusText || 'Erro desconhecido',
        timestamp: new Date().toISOString(),
      };
    }
  }

  setAuthToken(token: string | null): void {
    if (token) {
      sessionStorage.setItem('api_token', token);
    } else {
      sessionStorage.removeItem('api_token');
    }
  }

  getAuthToken(): string | null {
    return sessionStorage.getItem('api_token');
  }
}

// Singleton — injetado em todos os serviços
export const apiClient = new HttpClient({
  interceptors: {
    onRequest: async (config) => {
      const token = sessionStorage.getItem('api_token');
      if (token) {
        config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
      }
      return config;
    },
  },
});
