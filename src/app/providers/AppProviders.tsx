import { type ReactNode } from 'react';
import { ProductsProvider } from '@/features/products/context/ProductsContext';
import { SalesProvider } from '@/features/sales/context/SalesContext';
import { DonationsProvider } from '@/features/donations/context/DonationsContext';
import { ThemeProvider } from '@/shared/context/ThemeContext';
import { ToastProvider } from '@/shared/context/ToastContext';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ProductsProvider>
          <SalesProvider>
            <DonationsProvider>{children}</DonationsProvider>
          </SalesProvider>
        </ProductsProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
