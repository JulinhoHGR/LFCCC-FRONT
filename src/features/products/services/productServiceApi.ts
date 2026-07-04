// Service de produtos com API + fallback para localStorage quando offline.

import { apiClient } from '@/shared/api/client';
import { apiConfig } from '@/shared/config/api.config';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { StandardResponse, ListResponse } from '@/shared/api/types';
import type { Product, ProductFormData, ProductCategory } from '@/entities/product.types';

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

export const productServiceApi = {
  async list(): Promise<Product[]> {
    try {
      const response = await apiClient.get<ListResponse<Product>>(apiConfig.endpoints.products);
      storage.set(STORAGE_KEY, response.data); // mantém localStorage em sincronia
      return response.data;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.list();
      }
      throw error;
    }
  },

  async getById(id: string): Promise<Product | null> {
    try {
      const response = await apiClient.get<StandardResponse<Product>>(
        `${apiConfig.endpoints.products}/${id}`,
      );
      return response.data;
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
      costPrice: Number(data.costPrice) || 0,
      quantity: Number(data.quantity),
      imageUrl: data.imageUrl ? sanitizeText(data.imageUrl) : undefined,
    };

    try {
      const response = await apiClient.post<StandardResponse<Product>>(
        apiConfig.endpoints.products,
        payload,
      );
      return response.data;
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
      const response = await apiClient.put<StandardResponse<Product>>(
        `${apiConfig.endpoints.products}/${id}`,
        payload,
      );
      return response.data;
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
      const response = await apiClient.patch<StandardResponse<Product>>(
        `${apiConfig.endpoints.products}/${id}/stock`,
        { delta },
      );
      return response.data;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[productService] Usando fallback local:', error);
        return localProductService.updateStock(id, delta);
      }
      throw error;
    }
  },
};
