import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
  type Dispatch,
} from 'react';
import type { Product, ProductFormData } from '@/entities/product.types';
import { productServiceApi as productService } from '../services/productServiceApi';

interface ProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

type ProductsAction =
  | { type: 'LOADING' }
  | { type: 'LOADED'; payload: Product[] }
  | { type: 'ERROR'; payload: string }
  | { type: 'ADD'; payload: Product }
  | { type: 'UPDATE'; payload: Product }
  | { type: 'DELETE'; payload: string };

function reducer(state: ProductsState, action: ProductsAction): ProductsState {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null };
    case 'LOADED':
      return { products: action.payload, loading: false, error: null };
    case 'ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ADD':
      return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE':
      return {
        ...state,
        products: state.products.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'DELETE':
      return { ...state, products: state.products.filter((p) => p.id !== action.payload) };
  }
}

interface ProductsContextValue {
  state: ProductsState;
  dispatch: Dispatch<ProductsAction>;
  addProduct: (data: ProductFormData) => Promise<void>;
  updateProduct: (id: string, data: Partial<ProductFormData>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateStock: (id: string, delta: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    products: [],
    loading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    dispatch({ type: 'LOADING' });
    try {
      const products = await productService.list();
      dispatch({ type: 'LOADED', payload: products });
    } catch {
      dispatch({ type: 'ERROR', payload: 'Erro ao carregar produtos.' });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addProduct = useCallback(async (data: ProductFormData) => {
    const product = await productService.create(data);
    dispatch({ type: 'ADD', payload: product });
  }, []);

  const updateProduct = useCallback(async (id: string, data: Partial<ProductFormData>) => {
    const product = await productService.update(id, data);
    dispatch({ type: 'UPDATE', payload: product });
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    await productService.delete(id);
    dispatch({ type: 'DELETE', payload: id });
  }, []);

  const updateStock = useCallback(async (id: string, delta: number) => {
    const product = await productService.updateStock(id, delta);
    dispatch({ type: 'UPDATE', payload: product });
  }, []);

  return (
    <ProductsContext.Provider
      value={{ state, dispatch, addProduct, updateProduct, deleteProduct, updateStock, refresh }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProductsContext(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProductsContext must be used within ProductsProvider');
  return ctx;
}
