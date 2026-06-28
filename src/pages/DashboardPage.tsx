import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { DashboardContent } from '@/features/dashboard/components/DashboardContent';

export function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Visão geral da sua loja de roupas" />
      <DashboardContent />
    </>
  );
}
