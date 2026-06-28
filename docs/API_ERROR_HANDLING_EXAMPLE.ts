/**
 * Exemplo: Como usar useApiError em um componente
 *
 * Este é um arquivo de referência que pode ser deletado.
 * Mostra como lidar com erros de API de forma elegante em componentes.
 */

import { useApiError } from '@/shared/hooks/useApiError';
import { useProducts } from '@/features/products/hooks/useProducts';

/**
 * Exemplo em um componente real:
 *
 * function ProductForm() {
 *   const { addProduct } = useProducts();
 *   const { errorMessage, hasError, handleError, clearError } = useApiError();
 *   const [isSaving, setIsSaving] = useState(false);
 *
 *   async function handleSubmit(data: ProductFormData) {
 *     clearError();
 *     setIsSaving(true);
 *     try {
 *       await addProduct(data);
 *       // Sucesso — redirecionar ou mostrar mensagem
 *     } catch (error) {
 *       handleError(error);
 *       // Error state já populado em errorMessage
 *     } finally {
 *       setIsSaving(false);
 *     }
 *   }
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       {hasError && (
 *         <div className="bg-red-50 border border-red-200 p-4 rounded text-red-700">
 *           {errorMessage}
 *         </div>
 *       )}
 *       <input... />
 *       <button disabled={isSaving}>Salvar</button>
 *     </form>
 *   );
 * }
 */

// Tipos de erro que você pode tratar especificamente:
export interface ErrorHandlingPattern {
  offline: {
    message: 'Sem conexão com o servidor';
    action: 'mostrar modo offline ou cache';
  };
  timeout: {
    message: 'Requisição expirou';
    action: 'sugerir retry automático';
  };
  validation: {
    message: 'Dados inválidos';
    action: 'mostrar campos com erro';
  };
  serverError: {
    message: 'Erro do servidor (5xx)';
    action: 'contatar suporte ou retry mais tarde';
  };
}

// Exemplo de tratamento customizado:
export function useProductsWithErrorHandling() {
  const { addProduct } = useProducts();
  const { errorState, handleError, clearError } = useApiError();

  async function safeAddProduct(data: unknown) {
    clearError();
    try {
      await addProduct(data);
      return { success: true };
    } catch (error) {
      handleError(error);

      // Aqui você pode fazer diferentes coisas baseado no tipo de erro:
      if (errorState.isOffline) {
        // Guardar em queue local para sincronizar depois
        console.log('Produto salvo localmente, aguardando conexão...');
      } else if (errorState.isValidation) {
        // Focar no primeiro campo com erro
        console.log('Validar formulário');
      } else if (errorState.statusCode && errorState.statusCode >= 500) {
        // Mostrar modal de suporte
        console.log('Contatar suporte');
      }

      return { success: false, error: errorState };
    }
  }

  return { safeAddProduct, errorState };
}
