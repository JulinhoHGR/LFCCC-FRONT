import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Button } from '@/shared/components/Button/Button';
import { SaleModal } from '@/features/sales/components/SaleModal';
import { SalesList } from '@/features/sales/components/SalesList';

export function SalesPage() {
  const [saleModalOpen, setSaleModalOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Vendas"
        description="Registre e acompanhe todas as vendas"
        actions={
          <Button
            onClick={() => setSaleModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Nova Venda
          </Button>
        }
      />
      <SalesList />
      <SaleModal isOpen={saleModalOpen} onClose={() => setSaleModalOpen(false)} />
    </>
  );
}
