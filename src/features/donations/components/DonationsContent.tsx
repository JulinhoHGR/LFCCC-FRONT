import { useState } from 'react';
import { Heart, DollarSign, Package, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Button } from '@/shared/components/Button/Button';
import { AddDonationModal } from './AddDonationModal';
import { DonationsList } from './DonationsList';
import { useDonations } from '../hooks/useDonations';
import { formatCurrency } from '@/shared/utils/formatters';
import type { DonationDirection } from '@/entities/donation.types';

type ActiveTab = DonationDirection;

export function DonationsContent() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('recebida');
  const { stats, loading, receivedDonations, givenDonations } = useDonations();

  function openModal() {
    setModalOpen(true);
  }

  const tabDonations = activeTab === 'recebida' ? receivedDonations : givenDonations;

  return (
    <>
      <PageHeader
        title="Doações"
        description="Gerencie as doações recebidas e as doações feitas a pacientes"
        actions={
          <Button
            onClick={openModal}
            className={`${activeTab === 'recebida' ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500' : 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500'} text-white`}
            leftIcon={
              activeTab === 'recebida' ? (
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              )
            }
          >
            {activeTab === 'recebida' ? 'Registrar Recebimento' : 'Registrar Doação'}
          </Button>
        }
      />

      {/* Global summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          label="Total em Dinheiro"
          value={loading ? '...' : formatCurrency(stats.totalMonetary)}
          description="soma de doações em dinheiro"
          icon={<DollarSign className="h-6 w-6" />}
          color="emerald"
        />
        <SummaryCard
          label="Total de Registros"
          value={loading ? '...' : String(stats.totalCount)}
          description="recebidos e doados"
          icon={<Heart className="h-6 w-6" />}
          color="purple"
        />
        <SummaryCard
          label="Recebidos"
          value={loading ? '...' : String(stats.receivedCount)}
          description="doações recebidas"
          icon={<ArrowDownLeft className="h-6 w-6" />}
          color="indigo"
        />
        <SummaryCard
          label="Doados a Pacientes"
          value={loading ? '...' : String(stats.givenCount)}
          description="itens entregues"
          icon={<Package className="h-6 w-6" />}
          color="amber"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-4 w-fit">
        <TabButton
          active={activeTab === 'recebida'}
          onClick={() => setActiveTab('recebida')}
          icon={<ArrowDownLeft className="h-4 w-4" />}
          label="Recebidas"
          count={stats.receivedCount}
          activeColor="emerald"
        />
        <TabButton
          active={activeTab === 'doada'}
          onClick={() => setActiveTab('doada')}
          icon={<ArrowUpRight className="h-4 w-4" />}
          label="Doadas a Pacientes"
          count={stats.givenCount}
          activeColor="rose"
        />
      </div>

      {/* Tab content */}
      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          {activeTab === 'recebida' ? (
            <>
              <ArrowDownLeft className="h-5 w-5 text-emerald-500" aria-hidden="true" />
              Doações Recebidas
            </>
          ) : (
            <>
              <ArrowUpRight className="h-5 w-5 text-rose-500" aria-hidden="true" />
              Doações a Pacientes
            </>
          )}
          <span className="ml-auto text-xs font-normal text-gray-400">
            {tabDonations.length} registro(s)
          </span>
        </h2>
        <DonationsList donations={tabDonations} />
      </div>

      <AddDonationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialDirection={activeTab}
      />
    </>
  );
}

/* ─── Sub-components ─────────────────────────────────────────────── */

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count: number;
  activeColor: 'emerald' | 'rose';
}

function TabButton({ active, onClick, icon, label, count, activeColor }: TabButtonProps) {
  const activeClass =
    activeColor === 'emerald'
      ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-sm'
      : 'bg-white dark:bg-gray-700 text-rose-700 dark:text-rose-400 shadow-sm';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? activeClass
          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
      }`}
    >
      {icon}
      {label}
      <span
        className={`text-xs px-1.5 py-0.5 rounded-full ${active ? (activeColor === 'emerald' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300') : 'bg-gray-200 dark:bg-gray-600 text-gray-500'}`}
      >
        {count}
      </span>
    </button>
  );
}

interface SummaryCardProps {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  color: 'emerald' | 'purple' | 'indigo' | 'amber';
}

const colorMap = {
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    icon: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/40',
    value: 'text-emerald-700 dark:text-emerald-300',
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    icon: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/40',
    value: 'text-purple-700 dark:text-purple-300',
  },
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    icon: 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/40',
    value: 'text-indigo-700 dark:text-indigo-300',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    icon: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/40',
    value: 'text-amber-700 dark:text-amber-300',
  },
};

function SummaryCard({ label, value, description, icon, color }: SummaryCardProps) {
  const c = colorMap[color];
  return (
    <div
      className={`rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 flex items-center gap-4 ${c.bg}`}
    >
      <div
        className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${c.icon}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          {label}
        </p>
        <p className={`text-2xl font-bold ${c.value}`}>{value}</p>
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      </div>
    </div>
  );
}
