/**
 * API Response Types
 *
 * Define a estrutura esperada das respostas do backend FastAPI.
 * O backend deve retornar JSON nestes formatos.
 */

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  status: number;
  message: string;
  details?: ApiErrorDetail[];
  timestamp?: string;
}

export interface ApiSuccessResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

export interface ApiListResponse<T> {
  status: 'success' | 'error';
  data: T[];
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = 'ApiError';
  }

  isClientError(): boolean {
    return this.statusCode >= 400 && this.statusCode < 500;
  }

  isServerError(): boolean {
    return this.statusCode >= 500;
  }

  isNetworkError(): boolean {
    return this.statusCode === 0;
  }
}

export class OfflineError extends Error {
  constructor(message = 'Sem conexão com o servidor') {
    super(message);
    this.name = 'OfflineError';
  }
}
