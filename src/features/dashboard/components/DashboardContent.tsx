import { Package, ShoppingCart, TrendingUp, AlertTriangle, Heart } from 'lucide-react';
import { StatsCard } from './StatsCard';
import { Badge } from '@/shared/components/Badge/Badge';
import { formatCurrency, formatDateTime, truncate } from '@/shared/utils/formatters';
import { useProducts } from '@/features/products/hooks/useProducts';
import { useSales } from '@/features/sales/hooks/useSales';
import { useDonations } from '@/features/donations/hooks/useDonations';
import { PAYMENT_METHODS, type PaymentMethod } from '@/entities/sale.types';

export function DashboardContent() {
  const { stats: productStats, allProducts } = useProducts();
  const { todaySales, allSales } = useSales();
  const { donations, stats: donationStats } = useDonations();

  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const monthSalesRevenue = allSales
    .filter((s) => new Date(s.createdAt) >= monthStart)
    .reduce((sum, s) => sum + s.total, 0);

  const monthDonationsRevenue = donations
    .filter((d) => new Date(d.createdAt) >= monthStart)
    .reduce((sum, d) => sum + d.monetaryValue, 0);

  const monthRevenue = monthSalesRevenue + monthDonationsRevenue;

  const recentSales = allSales.slice(0, 5);

  const outOfStockProducts = allProducts.filter((p) => p.isActive && p.quantity === 0).slice(0, 3);

  const lowStockProducts = allProducts
    .filter((p) => p.isActive && p.quantity > 0 && p.quantity <= 5)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatsCard
          title="Produtos Cadastrados"
          value={String(productStats.total)}
          subtitle={`${productStats.active} ativos`}
          icon={<Package className="h-6 w-6" />}
          color="indigo"
        />
        <StatsCard
          title="Estoque Baixo"
          value={String(productStats.lowStock + productStats.outOfStock)}
          subtitle={`${productStats.outOfStock} sem estoque`}
          icon={<AlertTriangle className="h-6 w-6" />}
          color={
            productStats.outOfStock > 0 ? 'red' : productStats.lowStock > 0 ? 'amber' : 'green'
          }
        />
        <StatsCard
          title="Vendas Hoje"
          value={String(todaySales.length)}
          subtitle={formatCurrency(todayRevenue)}
          icon={<ShoppingCart className="h-6 w-6" />}
          color="green"
        />
        <StatsCard
          title="Total Arrecadado no Mês"
          value={formatCurrency(monthRevenue)}
          subtitle={`vendas + doações`}
          icon={<TrendingUp className="h-6 w-6" />}
          color="indigo"
        />
        <StatsCard
          title="Doações Recebidas"
          value={String(donationStats.totalCount)}
          subtitle={formatCurrency(donationStats.totalMonetary) + ' em dinheiro'}
          icon={<Heart className="h-6 w-6" />}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent sales */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Últimas Vendas
          </h2>
          {recentSales.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              Nenhuma venda registrada ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between gap-4 py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {truncate(sale.productName, 30)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {sale.customerName ?? 'Cliente não informado'} ·{' '}
                      {formatDateTime(sale.createdAt)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(sale.total)}
                    </p>
                    <Badge variant="info" className="mt-0.5">
                      {PAYMENT_METHODS[sale.paymentMethod as PaymentMethod]}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock alerts */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Alertas de Estoque
          </h2>
          {outOfStockProducts.length === 0 && lowStockProducts.length === 0 ? (
            <p className="text-sm text-green-600 font-medium text-center py-8">
              ✓ Estoque saudável
            </p>
          ) : (
            <div className="space-y-2">
              {outOfStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 py-2 border-b border-gray-100 dark:border-gray-700"
                >
                  <Badge variant="danger">Sem estoque</Badge>
                  <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                    {p.name}
                  </span>
                </div>
              ))}
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 py-2 border-b border-gray-100 dark:border-gray-700"
                >
                  <Badge variant="warning">{p.quantity} un.</Badge>
                  <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
