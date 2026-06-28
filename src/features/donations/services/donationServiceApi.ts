/**
 * Donations API Service (Refatorado para Backend)
 *
 * FastAPI deve implementar:
 *   GET    /api/donations       -> lista doações
 *   POST   /api/donations       -> registra doação
 *   DELETE /api/donations/{id}  -> remove doação
 */

import { apiClient } from '@/shared/api/client';
import { apiConfig } from '@/shared/config/api.config';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { Donation, DonationFormData } from '@/entities/donation.types';

// Fallback local
import { donationService as localDonationService } from './donationService';

const STORAGE_KEY = 'donations';

export const donationServiceApi = {
  async getAll(): Promise<Donation[]> {
    try {
      const response = await apiClient.get<{ data: Donation[] }>(apiConfig.endpoints.donations);
      storage.set(STORAGE_KEY, response.data);
      return response.data;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[donationService] Usando fallback local:', error);
        return localDonationService.getAll();
      }
      throw error;
    }
  },

  async add(data: DonationFormData): Promise<Donation> {
    const payload = {
      direction: data.direction,
      donorName:
        data.direction === 'recebida' ? sanitizeText(data.donorName) || 'Anônimo' : undefined,
      recipientName:
        data.direction === 'doada' ? sanitizeText(data.recipientName) || undefined : undefined,
      description: sanitizeText(data.description),
      category: data.category,
      productType:
        data.category !== 'dinheiro' && data.productType.trim()
          ? sanitizeText(data.productType)
          : undefined,
      monetaryValue: Math.max(0, parseFloat(data.monetaryValue) || 0),
      notes: sanitizeText(data.notes),
    };

    try {
      const response = await apiClient.post<Donation>(apiConfig.endpoints.donations, payload);
      return response;
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[donationService] Usando fallback local:', error);
        return localDonationService.add(data);
      }
      throw error;
    }
  },

  async remove(id: string): Promise<void> {
    try {
      await apiClient.delete<void>(`${apiConfig.endpoints.donations}/${id}`);
    } catch (error) {
      if (apiConfig.enableOfflineFallback) {
        console.warn('[donationService] Usando fallback local:', error);
        return localDonationService.remove(id);
      }
      throw error;
    }
  },
};
