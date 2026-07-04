import { v4 as uuidv4 } from 'uuid';
import { storage } from '@/shared/utils/storage';
import { sanitizeText } from '@/shared/utils/formatters';
import type { Product, ProductFormData } from '@/entities/product.types';

const STORAGE_KEY = 'products';

const SEED_PRODUCTS: Product[] = [
  {
    id: uuidv4(),
    sku: 'CAM-001',
    name: 'Camiseta Básica Algodão',
    description: 'Camiseta de algodão 100%, corte regular, disponível em diversas cores.',
    category: 'camiseta',
    sizes: ['P', 'M', 'G', 'GG'],
    colors: ['Branco', 'Preto', 'Cinza', 'Azul Marinho'],
    price: 49.9,
    promoPrice: null,
    costPrice: 22.0,
    quantity: 50,
    imageUrl: null,
    isActive: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    sku: 'CAL-001',
    name: 'Calça Jeans Slim Feminina',
    description: 'Calça jeans feminina com lavagem média, corte slim fit.',
    category: 'calca',
    sizes: ['36', '38', '40', '42', '44'],
    colors: ['Azul Médio', 'Preto'],
    price: 149.9,
    promoPrice: null,
    costPrice: 68.0,
    quantity: 25,
    imageUrl: null,
    isActive: true,
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    sku: 'VES-001',
    name: 'Vestido Floral Midi',
    description: 'Vestido midi com estampa floral delicada, ideal para ocasiões casuais.',
    category: 'vestido',
    sizes: ['P', 'M', 'G'],
    colors: ['Floral Rosa', 'Floral Azul'],
    price: 199.9,
    promoPrice: null,
    costPrice: 88.0,
    quantity: 4,
    imageUrl: null,
    isActive: true,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    sku: 'JAQ-001',
    name: 'Jaqueta Jeans Oversized',
    description: 'Jaqueta jeans com corte oversized, lavagem clara, botões dourados.',
    category: 'jaqueta',
    sizes: ['P', 'M', 'G', 'GG'],
    colors: ['Azul Claro'],
    price: 249.9,
    promoPrice: null,
    costPrice: 115.0,
    quantity: 0,
    imageUrl: null,
    isActive: true,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    sku: 'SAI-001',
    name: 'Saia Midi Plissada',
    description: 'Saia midi plissada em tecido fluido, cintura elástica.',
    category: 'saia',
    sizes: ['P', 'M', 'G'],
    colors: ['Verde Sage', 'Terracota', 'Preto'],
    price: 129.9,
    promoPrice: null,
    costPrice: 55.0,
    quantity: 18,
    imageUrl: null,
    isActive: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function getAll(): Product[] {
  const products = storage.get<Product[]>(STORAGE_KEY);
  if (products === null) {
    storage.set(STORAGE_KEY, SEED_PRODUCTS);
    return SEED_PRODUCTS;
  }
  return products;
}

function saveAll(products: Product[]): void {
  storage.set(STORAGE_KEY, products);
}

export const productService = {
  async list(): Promise<Product[]> {
    return Promise.resolve(getAll());
  },

  async getById(id: string): Promise<Product | null> {
    return Promise.resolve(getAll().find((p) => p.id === id) ?? null);
  },

  async create(data: ProductFormData): Promise<Product> {
    const products = getAll();
    const now = new Date().toISOString();
    const newProduct: Product = {
      id: uuidv4(),
      sku: sanitizeText(data.sku),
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
      costPrice: Number(data.costPrice),
      quantity: Number(data.quantity),
      imageUrl: data.imageUrl ? sanitizeText(data.imageUrl) : undefined,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    saveAll([...products, newProduct]);
    return Promise.resolve(newProduct);
  },

  async update(id: string, data: Partial<ProductFormData>): Promise<Product> {
    const products = getAll();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error(`Produto "${id}" não encontrado.`);

    const existing = products[index];
    const updated: Product = {
      ...existing,
      sku: data.sku !== undefined ? sanitizeText(data.sku) : existing.sku,
      name: data.name !== undefined ? sanitizeText(data.name) : existing.name,
      description:
        data.description !== undefined ? sanitizeText(data.description) : existing.description,
      category: data.category ?? existing.category,
      sizes: data.sizes ?? existing.sizes,
      colors:
        data.colors !== undefined
          ? data.colors
              .split(',')
              .map((c) => sanitizeText(c))
              .filter(Boolean)
          : existing.colors,
      price: data.price !== undefined ? Number(data.price) : existing.price,
      promoPrice:
        data.promoPrice !== undefined ? Number(data.promoPrice) || undefined : existing.promoPrice,
      costPrice: data.costPrice !== undefined ? Number(data.costPrice) : existing.costPrice,
      quantity: data.quantity !== undefined ? Number(data.quantity) : existing.quantity,
      imageUrl:
        data.imageUrl !== undefined ? sanitizeText(data.imageUrl) || undefined : existing.imageUrl,
      updatedAt: new Date().toISOString(),
    };

    const updatedList = [...products];
    updatedList[index] = updated;
    saveAll(updatedList);
    return Promise.resolve(updated);
  },

  async delete(id: string): Promise<void> {
    saveAll(getAll().filter((p) => p.id !== id));
    return Promise.resolve();
  },

  async updateStock(id: string, delta: number): Promise<Product> {
    const products = getAll();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error(`Produto "${id}" não encontrado.`);

    const updated: Product = {
      ...products[index],
      quantity: Math.max(0, products[index].quantity + delta),
      updatedAt: new Date().toISOString(),
    };
    const updatedList = [...products];
    updatedList[index] = updated;
    saveAll(updatedList);
    return Promise.resolve(updated);
  },
};
