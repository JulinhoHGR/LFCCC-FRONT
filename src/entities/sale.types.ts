export type PaymentMethod = 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix' | 'boleto';

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  customerName?: string;
  paymentMethod: PaymentMethod;
  size?: string;
  color?: string;
  notes?: string;
  createdAt: string;
}

export interface SaleFormData {
  productId: string;
  quantity: string;
  discount: string;
  customerName: string;
  paymentMethod: PaymentMethod;
  size: string;
  color: string;
  notes: string;
}

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  dinheiro: 'Dinheiro',
  cartao_credito: 'Cartão de Crédito',
  cartao_debito: 'Cartão de Débito',
  pix: 'PIX',
  boleto: 'Boleto',
};
