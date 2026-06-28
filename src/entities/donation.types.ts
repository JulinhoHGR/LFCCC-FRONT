export type DonationCategory = 'dinheiro' | 'roupas' | 'calcados';

export type DonationDirection = 'recebida' | 'doada';

export interface Donation {
  id: string;
  direction: DonationDirection;
  donorName: string;
  recipientName?: string;
  description: string;
  category: DonationCategory;
  productType?: string;
  monetaryValue: number;
  notes: string;
  createdAt: string;
}

export interface DonationFormData {
  direction: DonationDirection;
  donorName: string;
  recipientName: string;
  description: string;
  category: DonationCategory;
  productType: string;
  monetaryValue: string;
  notes: string;
}

export const DONATION_CATEGORIES: Record<DonationCategory, string> = {
  dinheiro: 'Dinheiro',
  roupas: 'Roupas',
  calcados: 'Calçados',
};

export const DONATION_DIRECTIONS: Record<DonationDirection, string> = {
  recebida: 'Recebida',
  doada: 'Doada a Paciente',
};
