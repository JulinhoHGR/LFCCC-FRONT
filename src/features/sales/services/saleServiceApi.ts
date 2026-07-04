/**
 * Sales API Service
 *
 * Contrato:
 *   GET  /api/v1/sales   → lista vendas
 *   POST /api/v1/sales   → registra venda (backend decrementa estoque automaticamente)
 */

import { apiClient } from '@/shared/api/client';
import { apiConfig } from '@/shared/config/api.config';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { StandardResponse, ListResponse } from '@/shared/api/types';
import type { Sale, SaleFormData } from '@/entities/sale.types';
import type { Product } from '@/entities/product.types';

// Fallback local
import { saleService as localSaleService } from './saleService';

const STORAGE_KEY = 'sales';

export const saleServiceApi = {
  async list(): Promise<Sale[]> {
    try {
      const response = await apiClient.get<ListResponse<Sale>>(apiConfig.endpoints.sales);
      storage.set(STORAGE_KEY, response.data);
      return response.data;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[saleService] Usando fallback local:', error);
        return localSaleService.list([]);
      }
      throw error;
    }
  },

  async create(data: SaleFormData, product: Product): Promise<Sale> {
    // Campos calculados pelo servidor (productName, productSku, total) NÃO são enviados
    const payload = {
      productId: product.id,
      quantity: Number(data.quantity),
      unitPrice: product.promoPrice ?? product.price,
      discount: Number(data.discount),
      customerName: data.customerName ? sanitizeText(data.customerName) : undefined,
      paymentMethod: data.paymentMethod,
      size: data.size ? sanitizeText(data.size) : undefined,
      color: data.color ? sanitizeText(data.color) : undefined,
      notes: data.notes ? sanitizeText(data.notes) : undefined,
    };

    try {
      const response = await apiClient.post<StandardResponse<Sale>>(
        apiConfig.endpoints.sales,
        payload,
      );
      // O backend decrementa o estoque automaticamente ao registrar a venda
      return response.data;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[saleService] Usando fallback local:', error);
        return localSaleService.create(data, product);
      }
      throw error;
    }
  },
};
