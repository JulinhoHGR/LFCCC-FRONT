// Tipos de resposta alinhados com o contrato do backend.
// Todos os endpoints (exceto /reports) retornam StandardResponse<T> ou ListResponse<T>.

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  status: number;
  message: string;
  timestamp: string;
  details?: ApiErrorDetail[]; // presente apenas em erros 422
}

/** Envelope de recurso único */
export interface StandardResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/** Envelope de lista */
export interface ListResponse<T> {
  success: boolean;
  message: string;
  data: T[];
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
