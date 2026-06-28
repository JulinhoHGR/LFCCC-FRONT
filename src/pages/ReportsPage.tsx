import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { ReportsSection } from '@/features/reports/components/ReportsSection';

export function ReportsPage() {
  return (
    <>
      <PageHeader title="Relatórios" description="Análise de desempenho e faturamento" />
      <ReportsSection />
    </>
  );
}
