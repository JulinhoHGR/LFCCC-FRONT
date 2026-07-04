import { v4 as uuidv4 } from 'uuid';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { Sale, SaleFormData } from '@/entities/sale.types';
import type { Product } from '@/entities/product.types';

const STORAGE_KEY = 'sales';

function buildSeedSales(products: Product[]): Sale[] {
  if (products.length < 2) return [];
  const now = new Date();
  return [
    {
      id: uuidv4(),
      productId: products[0].id,
      productName: products[0].name,
      productSku: products[0].sku,
      quantity: 2,
      unitPrice: products[0].price,
      discount: 0,
      total: products[0].price * 2,
      customerName: 'Ana Lima',
      paymentMethod: 'pix',
      size: 'M',
      color: 'Branco',
      notes: null,
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      productId: products[1].id,
      productName: products[1].name,
      productSku: products[1].sku,
      quantity: 1,
      unitPrice: products[1].price,
      discount: 10,
      total: products[1].price * 0.9,
      customerName: 'Maria Costa',
      paymentMethod: 'cartao_credito',
      size: '40',
      color: 'Azul Médio',
      notes: null,
      createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      productId: products[0].id,
      productName: products[0].name,
      productSku: products[0].sku,
      quantity: 3,
      unitPrice: products[0].price,
      discount: 0,
      total: products[0].price * 3,
      customerName: 'Julia Mendes',
      paymentMethod: 'dinheiro',
      size: 'G',
      color: 'Preto',
      notes: null,
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      productId: products[Math.min(2, products.length - 1)].id,
      productName: products[Math.min(2, products.length - 1)].name,
      productSku: products[Math.min(2, products.length - 1)].sku,
      quantity: 1,
      unitPrice: products[Math.min(2, products.length - 1)].price,
      discount: 0,
      total: products[Math.min(2, products.length - 1)].price,
      customerName: 'Fernanda Oliveira',
      paymentMethod: 'cartao_debito',
      size: 'P',
      color: null,
      notes: null,
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      productId: products[1].id,
      productName: products[1].name,
      productSku: products[1].sku,
      quantity: 2,
      unitPrice: products[1].price,
      discount: 5,
      total: products[1].price * 2 * 0.95,
      customerName: null,
      paymentMethod: 'pix',
      size: '38',
      color: 'Preto',
      notes: null,
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export const saleService = {
  async list(products: Product[]): Promise<Sale[]> {
    const existing = storage.get<Sale[]>(STORAGE_KEY);
    if (existing !== null) return Promise.resolve(existing);
    const seed = buildSeedSales(products);
    storage.set(STORAGE_KEY, seed);
    return Promise.resolve(seed);
  },

  async create(data: SaleFormData, product: Product): Promise<Sale> {
    const existing = storage.get<Sale[]>(STORAGE_KEY) ?? [];
    const qty = Number(data.quantity);
    const discount = Number(data.discount);
    const total = product.price * qty * (1 - discount / 100);

    const newSale: Sale = {
      id: uuidv4(),
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      quantity: qty,
      unitPrice: product.price,
      discount,
      total,
      customerName: data.customerName ? sanitizeText(data.customerName) : null,
      paymentMethod: data.paymentMethod,
      size: data.size ? sanitizeText(data.size) : null,
      color: data.color ? sanitizeText(data.color) : null,
      notes: data.notes ? sanitizeText(data.notes) : null,
      createdAt: new Date().toISOString(),
    };

    storage.set(STORAGE_KEY, [newSale, ...existing]);
    return Promise.resolve(newSale);
  },
};
