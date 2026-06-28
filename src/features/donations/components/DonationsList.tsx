import { useState } from 'react';
import { Trash2, Heart, Gift, DollarSign, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useDonations } from '../hooks/useDonations';
import { DONATION_CATEGORIES } from '@/entities/donation.types';
import { formatCurrency, formatDate } from '@/shared/utils/formatters';
import type { Donation } from '@/entities/donation.types';

interface DonationsListProps {
  donations?: Donation[];
}

export function DonationsList({ donations: propDonations }: DonationsListProps) {
  const { donations: allDonations, removeDonation, loading } = useDonations();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const donations = propDonations ?? allDonations;

  async function handleRemove(id: string) {
    await removeDonation(id);
    setConfirmId(null);
  }

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-gray-200 dark:bg-gray-700" />
        ))}
      </div>
    );
  }

  if (donations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Heart className="h-12 w-12 text-emerald-300 mb-4" aria-hidden="true" />
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
          Nenhum registro encontrado
        </p>
        <p className="text-sm text-gray-500 mt-1">Use o botão acima para adicionar um registro.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {donations.map((donation) => {
        const isGiven = donation.direction === 'doada';
        return (
          <div
            key={donation.id}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 flex items-start gap-4"
          >
            {/* Icon */}
            <div className="flex-shrink-0 mt-0.5">
              {donation.monetaryValue > 0 ? (
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center ${isGiven ? 'bg-rose-100 dark:bg-rose-900/40' : 'bg-emerald-100 dark:bg-emerald-900/40'}`}
                >
                  <DollarSign
                    className={`h-5 w-5 ${isGiven ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}
                    aria-hidden="true"
                  />
                </div>
              ) : isGiven ? (
                <div className="h-10 w-10 rounded-full bg-rose-100 dark:bg-rose-900/40 flex items-center justify-center">
                  <ArrowUpRight
                    className="h-5 w-5 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                </div>
              ) : (
                <div className="h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
                  <Gift
                    className="h-5 w-5 text-purple-600 dark:text-purple-400"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                {/* Direction badge */}
                <span
                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${isGiven ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300' : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'}`}
                >
                  {isGiven ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownLeft className="h-3 w-3" />
                  )}
                  {isGiven ? 'Doada' : 'Recebida'}
                </span>

                {/* Name */}
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {isGiven ? donation.recipientName || 'Paciente' : donation.donorName || 'Anônimo'}
                </span>

                {/* Category */}
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                  {DONATION_CATEGORIES[donation.category]}
                </span>

                {/* Monetary value */}
                {donation.monetaryValue > 0 && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${isGiven ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300' : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'}`}
                  >
                    {formatCurrency(donation.monetaryValue)}
                  </span>
                )}
              </div>

              {/* Product type */}
              {donation.productType && (
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-0.5">
                  {donation.productType}
                </p>
              )}

              <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">
                {donation.description}
              </p>
              {donation.notes && <p className="text-xs text-gray-400 mt-1">{donation.notes}</p>}
              <p className="text-xs text-gray-400 mt-1">{formatDate(donation.createdAt)}</p>
            </div>

            {/* Remove */}
            <div className="flex-shrink-0">
              {confirmId === donation.id ? (
                <div className="flex flex-col items-end gap-1">
                  <p className="text-xs text-red-600 font-medium">Confirmar?</p>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleRemove(donation.id)}
                      className="text-xs px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700 transition-colors"
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(null)}
                      className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                    >
                      Não
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmId(donation.id)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  aria-label="Remover registro"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
