import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useSales } from '../hooks/useSales';
import { Badge } from '@/shared/components/Badge/Badge';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { formatCurrency, formatDateTime, truncate } from '@/shared/utils/formatters';
import { PAYMENT_METHODS, type PaymentMethod } from '@/entities/sale.types';

const PAYMENT_VARIANTS: Record<PaymentMethod, 'info' | 'success' | 'default' | 'warning'> = {
  pix: 'success',
  dinheiro: 'default',
  cartao_credito: 'info',
  cartao_debito: 'info',
  boleto: 'warning',
};

export function SalesList() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { sales, loading, error, stats } = useSales({ dateFrom, dateTo });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <label htmlFor="date-from" className="font-medium">
            De:
          </label>
          <input
            id="date-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <label htmlFor="date-to" className="font-medium">
            Até:
          </label>
          <input
            id="date-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        {(dateFrom || dateTo) && (
          <button
            type="button"
            onClick={() => {
              setDateFrom('');
              setDateTo('');
            }}
            className="text-xs text-indigo-600 hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Summary strip */}
      {!loading && sales.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Vendas', value: String(stats.count) },
            { label: 'Faturamento', value: formatCurrency(stats.totalRevenue) },
            { label: 'Ticket médio', value: formatCurrency(stats.averageTicket) },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3"
            >
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table / States */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="text-center py-8 text-red-600">
          {error}
        </div>
      ) : sales.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8 text-gray-400" aria-hidden="true" />}
          title="Nenhuma venda encontrada"
          description={
            dateFrom || dateTo
              ? 'Nenhuma venda no período selecionado.'
              : 'As vendas registradas aparecerão aqui.'
          }
        />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Produto
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hidden sm:table-cell">
                    Cliente
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Qtd
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hidden md:table-cell">
                    Pagamento
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Total
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hidden lg:table-cell">
                    Data
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {truncate(sale.productName, 28)}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">{sale.productSku}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 hidden sm:table-cell">
                      {sale.customerName ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                      {sale.quantity}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <Badge variant={PAYMENT_VARIANTS[sale.paymentMethod]}>
                        {PAYMENT_METHODS[sale.paymentMethod]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(sale.total)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-gray-400 dark:text-gray-500 hidden lg:table-cell">
                      {formatDateTime(sale.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
