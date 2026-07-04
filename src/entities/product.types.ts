export type ProductCategory =
  | 'camiseta'
  | 'calca'
  | 'vestido'
  | 'saia'
  | 'jaqueta'
  | 'calcado'
  | 'acessorio'
  | 'outro';

export type ClothingSize =
  | 'PP'
  | 'P'
  | 'M'
  | 'G'
  | 'GG'
  | 'XGG'
  | '36'
  | '38'
  | '40'
  | '42'
  | '44'
  | '46'
  | '48';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  sizes: string[];
  colors: string[];
  price: number;
  promoPrice: number | null;
  costPrice: number;
  quantity: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormData {
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  sizes: ClothingSize[];
  colors: string;
  price: string;
  promoPrice: string;
  costPrice: string;
  quantity: string;
  imageUrl: string;
}

export const PRODUCT_CATEGORIES: Record<ProductCategory, string> = {
  camiseta: 'Camiseta',
  calca: 'Calça',
  vestido: 'Vestido',
  saia: 'Saia',
  jaqueta: 'Jaqueta',
  calcado: 'Calçado',
  acessorio: 'Acessório',
  outro: 'Outro',
};

export const CLOTHING_SIZES: ClothingSize[] = [
  'PP',
  'P',
  'M',
  'G',
  'GG',
  'XGG',
  '36',
  '38',
  '40',
  '42',
  '44',
  '46',
  '48',
];
