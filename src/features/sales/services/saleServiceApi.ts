/**
 * Sales API Service (Refatorado para Backend)
 *
 * Exemplo de refatoração dos services para chamar FastAPI.
 *
 * FastAPI deve implementar:
 *   GET  /api/sales           -> lista vendas
 *   POST /api/sales           -> registra venda
 *   PATCH /api/sales/{id}/product -> atualiza estoque do produto
 */

import { apiClient } from '@/shared/api/client';
import { apiConfig } from '@/shared/config/api.config';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { Sale, SaleFormData } from '@/entities/sale.types';
import type { Product } from '@/entities/product.types';

// Fallback local
import { saleService as localSaleService } from './saleService';

const STORAGE_KEY = 'sales';

export const saleServiceApi = {
  async list(products: Product[]): Promise<Sale[]> {
    try {
      const response = await apiClient.get<{ data: Sale[] }>(apiConfig.endpoints.sales);
      storage.set(STORAGE_KEY, response.data);
      return response.data;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[saleService] Usando fallback local:', error);
        return localSaleService.list(products);
      }
      throw error;
    }
  },

  async create(data: SaleFormData, product: Product): Promise<Sale> {
    const payload = {
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      quantity: Number(data.quantity),
      unitPrice: product.price,
      discount: Number(data.discount),
      total: product.price * Number(data.quantity) * (1 - Number(data.discount) / 100),
      customerName: data.customerName ? sanitizeText(data.customerName) : undefined,
      paymentMethod: data.paymentMethod,
      size: data.size ? sanitizeText(data.size) : undefined,
      color: data.color ? sanitizeText(data.color) : undefined,
      notes: data.notes ? sanitizeText(data.notes) : undefined,
    };

    try {
      const response = await apiClient.post<Sale>(apiConfig.endpoints.sales, payload);
      // Após criar venda, decrementa estoque do produto via API
      if (response) {
        try {
          await apiClient.patch(`${apiConfig.endpoints.products}/${product.id}/stock`, {
            delta: -Number(data.quantity),
          });
        } catch (stockError) {
          // Não falha se estoque não atualizar, mas loga
          console.warn('[saleService] Erro ao atualizar estoque:', stockError);
        }
      }
      return response;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[saleService] Usando fallback local:', error);
        return localSaleService.create(data, product);
      }
      throw error;
    }
  },
};
