import { v4 as uuidv4 } from 'uuid';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { Donation, DonationFormData } from '@/entities/donation.types';

const STORAGE_KEY = 'donations';

function buildSeedDonations(): Donation[] {
  const now = new Date();
  return [
    {
      id: uuidv4(),
      direction: 'recebida',
      donorName: 'Família Oliveira',
      recipientName: null,
      description: 'Roupas infantis em bom estado',
      category: 'roupas',
      productType: 'Camisetas e calças infantis',
      monetaryValue: 0,
      notes: 'Aproximadamente 20 peças',
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      direction: 'recebida',
      donorName: 'João Pereira',
      recipientName: null,
      description: 'Contribuição em dinheiro',
      category: 'dinheiro',
      productType: null,
      monetaryValue: 150,
      notes: '',
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      direction: 'recebida',
      donorName: 'Anônimo',
      recipientName: null,
      description: 'Sapatos adultos, tamanhos variados',
      category: 'calcados',
      productType: 'Sapatos e tênis adulto',
      monetaryValue: 0,
      notes: '8 pares',
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      direction: 'doada',
      donorName: null,
      recipientName: 'Maria — Paciente Ala B',
      description: 'Kit roupas para paciente internada',
      category: 'roupas',
      productType: '2 pijamas e 3 meias',
      monetaryValue: 0,
      notes: 'Entregue pelo serviço social',
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export const donationService = {
  getAll(): Donation[] {
    const stored = storage.get<Donation[]>(STORAGE_KEY);
    if (stored && stored.length > 0) return stored;
    const seed = buildSeedDonations();
    storage.set(STORAGE_KEY, seed);
    return seed;
  },

  add(data: DonationFormData): Donation {
    const donation: Donation = {
      id: uuidv4(),
      direction: data.direction,
      donorName: data.direction === 'recebida' ? sanitizeText(data.donorName) || 'Anônimo' : null,
      recipientName: data.direction === 'doada' ? sanitizeText(data.recipientName) || null : null,
      description: sanitizeText(data.description),
      category: data.category,
      productType:
        data.category !== 'dinheiro' && data.productType.trim()
          ? sanitizeText(data.productType)
          : null,
      monetaryValue: Math.max(0, parseFloat(data.monetaryValue) || 0),
      notes: sanitizeText(data.notes),
      createdAt: new Date().toISOString(),
    };
    const all = this.getAll();
    const updated = [donation, ...all];
    storage.set(STORAGE_KEY, updated);
    return donation;
  },

  remove(id: string): void {
    const all = this.getAll();
    storage.set(
      STORAGE_KEY,
      all.filter((d) => d.id !== id),
    );
  },
};
