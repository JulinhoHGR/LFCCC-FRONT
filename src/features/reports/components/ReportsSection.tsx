import { useState } from 'react';
import { AlertTriangle, Download, Heart, SlidersHorizontal, X } from 'lucide-react';
import { useSales } from '@/features/sales/hooks/useSales';
import { useProducts } from '@/features/products/hooks/useProducts';
import { useDonations } from '@/features/donations/hooks/useDonations';
import { useReports } from '../hooks/useReports';
import { formatCurrency, formatPercentage, formatDateTime } from '@/shared/utils/formatters';
import { exportToCSV } from '@/shared/utils/csv';
import { PAYMENT_METHODS, type PaymentMethod } from '@/entities/sale.types';
import { DONATION_CATEGORIES, type DonationCategory } from '@/entities/donation.types';

const PERIOD_OPTIONS = [
  { value: 7, label: '7 dias' },
  { value: 30, label: '30 dias' },
  { value: 90, label: '90 dias' },
];

const ALL_PAYMENT_METHODS = Object.entries(PAYMENT_METHODS) as [PaymentMethod, string][];
const ALL_DONATION_CATEGORIES = Object.entries(DONATION_CATEGORIES) as [DonationCategory, string][];

export function ReportsSection() {
  const [days, setDays] = useState(30);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [paymentFilters, setPaymentFilters] = useState<PaymentMethod[]>([]);
  const [donationFilters, setDonationFilters] = useState<DonationCategory[]>([]);

  const { allSales } = useSales();
  const { allProducts, stats: productStats } = useProducts();
  const { donations } = useDonations();

  const activeFilterCount = paymentFilters.length + donationFilters.length;

  const report = useReports(allSales, allProducts, days, donations, {
    paymentMethods: paymentFilters,
    donationCategories: donationFilters,
  });

  function togglePayment(method: PaymentMethod) {
    setPaymentFilters((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method],
    );
  }

  function toggleDonationCategory(cat: DonationCategory) {
    setDonationFilters((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  function clearFilters() {
    setPaymentFilters([]);
    setDonationFilters([]);
  }

  function handleExportCSV() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    cutoff.setHours(0, 0, 0, 0);

    let filtered = allSales.filter((s) => new Date(s.createdAt) >= cutoff);
    if (paymentFilters.length > 0) {
      filtered = filtered.filter((s) => paymentFilters.includes(s.paymentMethod as PaymentMethod));
    }
    if (filtered.length === 0) return;

    const rows = filtered.map((s) => ({
      Data: formatDateTime(s.createdAt),
      Produto: s.productName,
      SKU: s.productSku,
      Quantidade: s.quantity,
      'Preço Unitário': s.unitPrice,
      'Desconto (%)': s.discount,
      Total: s.total,
      Cliente: s.customerName ?? '',
      Pagamento: PAYMENT_METHODS[s.paymentMethod as PaymentMethod] ?? s.paymentMethod,
      Tamanho: s.size ?? '',
      Cor: s.color ?? '',
    }));

    const date = new Date().toISOString().slice(0, 10);
    exportToCSV(rows, `relatorio-vendas-${days}dias-${date}.csv`);
  }

  return (
    <div className="space-y-6">
      {/* Period selector + filter toggle + export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div role="group" aria-label="Selecionar período" className="flex items-center gap-2">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDays(opt.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  days === opt.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                aria-pressed={days === opt.value}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
              filtersOpen || activeFilterCount > 0
                ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filtros
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-indigo-600 text-white text-xs font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
          title="Exportar vendas do período como CSV"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Exportar CSV
        </button>
      </div>

      {/* Filter panel */}
      {filtersOpen && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              Forma de Pagamento (Vendas)
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_PAYMENT_METHODS.map(([value, label]) => {
                const active = paymentFilters.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => togglePayment(value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-500'
                    }`}
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              Categoria de Doação
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_DONATION_CATEGORIES.map(([value, label]) => {
                const active = donationFilters.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleDonationCategory(value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-emerald-400 dark:hover:border-emerald-500'
                    }`}
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeFilterCount === 0 && (
            <p className="text-xs text-gray-400 italic">
              Nenhum filtro ativo — exibindo todos os dados do período.
            </p>
          )}
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Vendas no Período',
            value: formatCurrency(report.totalRevenue),
            sub: `${report.totalSales} pedido(s)`,
            accent: '',
          },
          {
            label: 'Ticket Médio',
            value: formatCurrency(report.averageTicket),
            sub: 'por venda',
            accent: '',
          },
          {
            label: 'Doações em Dinheiro',
            value: formatCurrency(report.totalDonationsMonetary),
            sub: `${report.totalDonationsCount} doação(ões) registrada(s)`,
            accent: 'emerald',
          },
          {
            label: 'Total Arrecadado',
            value: formatCurrency(report.totalCombined),
            sub: 'vendas + doações em dinheiro',
            accent: 'highlight',
          },
        ].map(({ label, value, sub, accent }) => (
          <div
            key={label}
            className={`rounded-xl border shadow-sm p-6 ${
              accent === 'highlight'
                ? 'bg-indigo-600 border-indigo-700 text-white'
                : accent === 'emerald'
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
            }`}
          >
            <p
              className={`text-sm font-medium ${
                accent === 'highlight'
                  ? 'text-indigo-100'
                  : accent === 'emerald'
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {label}
              {accent === 'emerald' && (
                <Heart className="inline-block h-3.5 w-3.5 ml-1 mb-0.5" aria-hidden="true" />
              )}
            </p>
            <p
              className={`text-2xl font-bold mt-1 ${
                accent === 'highlight'
                  ? 'text-white'
                  : accent === 'emerald'
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-gray-900 dark:text-gray-100'
              }`}
            >
              {value}
            </p>
            <p
              className={`text-xs mt-0.5 ${
                accent === 'highlight'
                  ? 'text-indigo-200'
                  : accent === 'emerald'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              {sub}
            </p>
          </div>
        ))}
      </div>

      {/* Stock alerts */}
      {(productStats.lowStock > 0 || productStats.outOfStock > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle
            className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm text-amber-800">
            {productStats.outOfStock > 0 && (
              <p>
                <strong>{productStats.outOfStock}</strong> produto(s) sem estoque.
              </p>
            )}
            {productStats.lowStock > 0 && (
              <p>
                <strong>{productStats.lowStock}</strong> produto(s) com estoque baixo (≤ 5 un.).
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products by revenue */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Top 5 — Faturamento
          </h3>
          {report.topProductsByRevenue.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">Sem dados no período.</p>
          ) : (
            <div className="space-y-3">
              {report.topProductsByRevenue.map((item, i) => (
                <div key={item.sku} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-5 text-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-400 font-mono">{item.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(item.revenue)}
                    </p>
                    <p className="text-xs text-gray-400">{item.units} un.</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sales by payment method */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Formas de Pagamento
          </h3>
          {report.salesByPaymentMethod.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">Sem dados no período.</p>
          ) : (
            <div className="space-y-3">
              {report.salesByPaymentMethod.map((item) => (
                <div key={item.method}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      {PAYMENT_METHODS[item.method as PaymentMethod] ?? item.method}
                    </span>
                    <span className="text-gray-500">
                      {item.count}x · {formatCurrency(item.revenue)}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${item.pct}%` }}
                      aria-label={`${formatPercentage(item.pct)} das vendas`}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{item.pct.toFixed(1)}%</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
