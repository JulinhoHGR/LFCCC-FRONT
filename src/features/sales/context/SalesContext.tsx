import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
  type Dispatch,
} from 'react';
import type { Sale, SaleFormData } from '@/entities/sale.types';
import type { Product } from '@/entities/product.types';
import { saleServiceApi as saleService } from '../services/saleServiceApi';

interface SalesState {
  sales: Sale[];
  loading: boolean;
  error: string | null;
}

type SalesAction =
  | { type: 'LOADING' }
  | { type: 'LOADED'; payload: Sale[] }
  | { type: 'ERROR'; payload: string }
  | { type: 'ADD'; payload: Sale };

function reducer(state: SalesState, action: SalesAction): SalesState {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null };
    case 'LOADED':
      return { sales: action.payload, loading: false, error: null };
    case 'ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ADD':
      return { ...state, sales: [action.payload, ...state.sales] };
  }
}

interface SalesContextValue {
  state: SalesState;
  dispatch: Dispatch<SalesAction>;
  addSale: (data: SaleFormData, product: Product) => Promise<void>;
  refresh: () => Promise<void>;
}

const SalesContext = createContext<SalesContextValue | null>(null);

export function SalesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    sales: [],
    loading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    dispatch({ type: 'LOADING' });
    try {
      const sales = await saleService.list();
      dispatch({ type: 'LOADED', payload: sales });
    } catch {
      dispatch({ type: 'ERROR', payload: 'Erro ao carregar vendas.' });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addSale = useCallback(async (data: SaleFormData, product: Product) => {
    const sale = await saleService.create(data, product);
    dispatch({ type: 'ADD', payload: sale });
  }, []);

  return (
    <SalesContext.Provider value={{ state, dispatch, addSale, refresh }}>
      {children}
    </SalesContext.Provider>
  );
}

export function useSalesContext(): SalesContextValue {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error('useSalesContext must be used within SalesProvider');
  return ctx;
}
