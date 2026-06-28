/**
 * Product API Service (Refatorado para Backend)
 *
 * Este é um exemplo de como refatorar os services para chamar backend.
 *
 * Estratégia:
 * 1. Se backend responde: use dados do backend
 * 2. Se backend falha E enableOfflineFallback=true: volta ao localStorage
 * 3. Se backend falha E enableOfflineFallback=false: lança erro
 *
 * Para usar no seu projeto:
 * - Mude import em ProductsContext: use productServiceApi em vez de productService
 * - FastAPI deve implementar endpoints:
 *   GET  /api/products          -> lista produtos
 *   POST /api/products          -> cria produto
 *   PUT  /api/products/{id}     -> atualiza produto
 *   DELETE /api/products/{id}   -> deleta produto
 *   PATCH /api/products/{id}/stock -> atualiza estoque
 */

import { apiClient } from '@/shared/api/client';
import { apiConfig } from '@/shared/config/api.config';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { Product, ProductFormData, ProductCategory } from '@/entities/product.types';

// Fallback: usar service local como backup
import { productService as localProductService } from './productService';

const STORAGE_KEY = 'products';

const CATEGORY_PREFIX: Record<ProductCategory, string> = {
  camiseta: 'CAM',
  calca: 'CAL',
  vestido: 'VES',
  saia: 'SAI',
  jaqueta: 'JAQ',
  calcado: 'CAF',
  acessorio: 'ACE',
  outro: 'OUT',
};

function generateSku(category: ProductCategory): string {
  const prefix = CATEGORY_PREFIX[category] ?? 'PRD';
  const suffix = Math.random().toString(36).toUpperCase().slice(2, 7);
  return `${prefix}-${suffix}`;
}

/**
 * Service que tenta chamar API, com fallback para localStorage
 */
export const productServiceApi = {
  async list(): Promise<Product[]> {
    try {
      const response = await apiClient.get<{ data: Product[] }>(apiConfig.endpoints.products);
      // Sincroniza localStorage com dados do backend
      storage.set(STORAGE_KEY, response.data);
      return response.data;
    } catch (error) {
      // Se offline, volta ao localStorage
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.list();
      }
      throw error;
    }
  },

  async getById(id: string): Promise<Product | null> {
    try {
      const response = await apiClient.get<Product>(`${apiConfig.endpoints.products}/${id}`);
      return response;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.getById(id);
      }
      throw error;
    }
  },

  async create(data: ProductFormData): Promise<Product> {
    const payload = {
      sku: sanitizeText(data.sku) || generateSku(data.category),
      name: sanitizeText(data.name),
      description: sanitizeText(data.description),
      category: data.category,
      sizes: data.sizes,
      colors: data.colors
        .split(',')
        .map((c) => sanitizeText(c))
        .filter(Boolean),
      price: Number(data.price),
      promoPrice: data.promoPrice ? Number(data.promoPrice) : undefined,
      costPrice: 0,
      quantity: Number(data.quantity),
      imageUrl: data.imageUrl ? sanitizeText(data.imageUrl) : undefined,
    };

    try {
      const response = await apiClient.post<Product>(apiConfig.endpoints.products, payload);
      return response;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.create(data);
      }
      throw error;
    }
  },

  async update(id: string, data: Partial<ProductFormData>): Promise<Product> {
    const payload: Record<string, unknown> = {};
    if (data.sku !== undefined) payload.sku = sanitizeText(data.sku);
    if (data.name !== undefined) payload.name = sanitizeText(data.name);
    if (data.description !== undefined) payload.description = sanitizeText(data.description);
    if (data.category !== undefined) payload.category = data.category;
    if (data.sizes !== undefined) payload.sizes = data.sizes;
    if (data.colors !== undefined) {
      payload.colors = data.colors
        .split(',')
        .map((c) => sanitizeText(c))
        .filter(Boolean);
    }
    if (data.price !== undefined) payload.price = Number(data.price);
    if (data.promoPrice !== undefined)
      payload.promoPrice = data.promoPrice ? Number(data.promoPrice) : undefined;
    if (data.quantity !== undefined) payload.quantity = Number(data.quantity);
    if (data.imageUrl !== undefined)
      payload.imageUrl = data.imageUrl ? sanitizeText(data.imageUrl) : undefined;

    try {
      const response = await apiClient.put<Product>(
        `${apiConfig.endpoints.products}/${id}`,
        payload,
      );
      return response;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.update(id, data);
      }
      throw error;
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete<void>(`${apiConfig.endpoints.products}/${id}`);
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.delete(id);
      }
      throw error;
    }
  },

  async updateStock(id: string, delta: number): Promise<Product> {
    try {
      const response = await apiClient.patch<Product>(
        `${apiConfig.endpoints.products}/${id}/stock`,
        { delta },
      );
      return response;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.updateStock(id, delta);
      }
      throw error;
    }
  },
};
