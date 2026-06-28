/**
 * useApiError Hook
 *
 * Hook para usar em componentes para lidar com erros de API
 * de forma consistente (offline, timeout, validation, etc).
 *
 * Uso:
 * const { errorMessage, handleError } = useApiError();
 *
 * try {
 *   await api.post(...);
 * } catch (error) {
 *   handleError(error);
 * }
 */

import { useState, useCallback } from 'react';
import { ApiError, OfflineError } from '@/shared/api/types';

interface ApiErrorState {
  message: string | null;
  statusCode: number | null;
  isOffline: boolean;
  isTimeout: boolean;
  isValidation: boolean;
}

export function useApiError() {
  const [errorState, setErrorState] = useState<ApiErrorState>({
    message: null,
    statusCode: null,
    isOffline: false,
    isTimeout: false,
    isValidation: false,
  });

  const handleError = useCallback((error: unknown): void => {
    if (error instanceof OfflineError) {
      setErrorState({
        message: error.message,
        statusCode: null,
        isOffline: true,
        isTimeout: false,
        isValidation: false,
      });
      return;
    }

    if (error instanceof ApiError) {
      const isTimeout = error.statusCode === 408;
      const isValidation = error.statusCode === 422 || error.statusCode === 400;

      setErrorState({
        message: error.message,
        statusCode: error.statusCode,
        isOffline: error.isNetworkError(),
        isTimeout,
        isValidation,
      });
      return;
    }

    if (error instanceof Error) {
      setErrorState({
        message: error.message,
        statusCode: null,
        isOffline: false,
        isTimeout: false,
        isValidation: false,
      });
      return;
    }

    setErrorState({
      message: 'Erro desconhecido',
      statusCode: null,
      isOffline: false,
      isTimeout: false,
      isValidation: false,
    });
  }, []);

  const clearError = useCallback((): void => {
    setErrorState({
      message: null,
      statusCode: null,
      isOffline: false,
      isTimeout: false,
      isValidation: false,
    });
  }, []);

  const errorMessage = useCallback((): string => {
    if (errorState.isOffline) {
      return 'Sem conexão com o servidor. Tente novamente mais tarde.';
    }
    if (errorState.isTimeout) {
      return 'Requisição expirou. Tente novamente.';
    }
    if (errorState.isValidation) {
      return errorState.message || 'Dados inválidos. Verifique e tente novamente.';
    }
    return errorState.message || 'Erro ao processar requisição.';
  }, [errorState]);

  const hasError = errorState.message !== null;

  return {
    errorState,
    errorMessage: errorMessage(),
    hasError,
    handleError,
    clearError,
  };
}
