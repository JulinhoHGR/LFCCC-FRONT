import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
  type Dispatch,
} from 'react';
import type { Donation, DonationFormData } from '@/entities/donation.types';
import { donationServiceApi as donationService } from '../services/donationServiceApi';

interface DonationsState {
  donations: Donation[];
  loading: boolean;
  error: string | null;
}

type DonationsAction =
  | { type: 'LOADING' }
  | { type: 'LOADED'; payload: Donation[] }
  | { type: 'ERROR'; payload: string }
  | { type: 'ADD'; payload: Donation }
  | { type: 'REMOVE'; payload: string };

function reducer(state: DonationsState, action: DonationsAction): DonationsState {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null };
    case 'LOADED':
      return { donations: action.payload, loading: false, error: null };
    case 'ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ADD':
      return { ...state, donations: [action.payload, ...state.donations] };
    case 'REMOVE':
      return { ...state, donations: state.donations.filter((d) => d.id !== action.payload) };
  }
}

interface DonationsContextValue {
  state: DonationsState;
  dispatch: Dispatch<DonationsAction>;
  addDonation: (data: DonationFormData) => Promise<void>;
  removeDonation: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const DonationsContext = createContext<DonationsContextValue | null>(null);

export function DonationsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    donations: [],
    loading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    dispatch({ type: 'LOADING' });
    try {
      const all = await donationService.getAll();
      dispatch({ type: 'LOADED', payload: all });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: 'Erro ao carregar doações.' });
      console.error(err);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addDonation = useCallback(async (data: DonationFormData) => {
    const donation = await donationService.add(data);
    dispatch({ type: 'ADD', payload: donation });
  }, []);

  const removeDonation = useCallback(async (id: string) => {
    await donationService.remove(id);
    dispatch({ type: 'REMOVE', payload: id });
  }, []);

  return (
    <DonationsContext.Provider value={{ state, dispatch, addDonation, removeDonation, refresh }}>
      {children}
    </DonationsContext.Provider>
  );
}

export function useDonationsContext() {
  const ctx = useContext(DonationsContext);
  if (!ctx) throw new Error('useDonationsContext must be used inside DonationsProvider');
  return ctx;
}
