import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ShoppingCart,
  Shirt,
  AlertTriangle,
  Package,
  TrendingUp,
  Tag,
  PackageX,
  ShoppingBag,
} from 'lucide-react';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Button } from '@/shared/components/Button/Button';
import { Badge } from '@/shared/components/Badge/Badge';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { SkeletonCard } from '@/shared/components/Skeleton/Skeleton';
import { formatCurrency } from '@/shared/utils/formatters';
import { useProducts } from '@/features/products/hooks/useProducts';
import { useSales } from '@/features/sales/hooks/useSales';
import { AddProductModal } from '@/features/products/components/AddProductModal';
import { EditProductModal } from '@/features/products/components/EditProductModal';
import { SaleModal } from '@/features/sales/components/SaleModal';
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '@/entities/product.types';

const ALL_CATEGORIES: Array<{ value: ProductCategory | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  ...Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => ({
    value: value as ProductCategory,
    label,
  })),
];

function CatalogCard({
  product,
  onEdit,
  onDelete,
  onSell,
}: {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onSell: (p: Product) => void;
}) {
  const canSell = product.isActive && product.quantity > 0;

  const stockConfig =
    product.quantity === 0
      ? { variant: 'danger' as const, label: 'Sem estoque' }
      : product.quantity <= 5
        ? { variant: 'warning' as const, label: `Estoque baixo · ${product.quantity}` }
        : { variant: 'success' as const, label: `${product.quantity} un.` };

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:border-indigo-100 dark:hover:border-indigo-800 transition-all duration-300 flex flex-col">
      {/* Image area */}
      <div className="relative h-56 overflow-hidden flex items-center justify-center">
        {product.imageUrl ? (
          <>
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Gradient overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-100 dark:from-indigo-950 dark:via-violet-950 dark:to-purple-950 flex flex-col items-center justify-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/70 shadow-sm">
              <Shirt className="h-8 w-8 text-indigo-400" aria-hidden="true" />
            </div>
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              {PRODUCT_CATEGORIES[product.category]}
            </span>
          </div>
        )}

        {/* Stock pill */}
        <div className="absolute top-3 right-3">
          <Badge variant={stockConfig.variant}>
            {product.quantity === 0 && (
              <AlertTriangle className="h-3 w-3 mr-1 inline-block" aria-hidden="true" />
            )}
            {stockConfig.label}
          </Badge>
        </div>

        {!product.isActive && (
          <div className="absolute top-3 left-3">
            <Badge variant="default">Inativo</Badge>
          </div>
        )}
      </div>

      {/* Info section */}
      <div className="flex flex-col flex-1 px-5 pt-4 pb-3 gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
              {product.sku}
            </p>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate text-[15px] leading-snug mt-0.5">
              {product.name}
            </h3>
          </div>
          <span className="flex-shrink-0 text-[10px] font-semibold text-violet-600 dark:text-violet-300 bg-violet-50 dark:bg-violet-900/40 border border-violet-100 dark:border-violet-800 rounded-full px-2 py-0.5 mt-0.5">
            {PRODUCT_CATEGORIES[product.category]}
          </span>
        </div>

        {product.description && (
          <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed line-clamp-2">
            {product.description}
          </p>
        )}

        {product.sizes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {product.sizes.slice(0, 6).map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 text-[10px] font-semibold rounded-full border border-indigo-100 dark:border-indigo-800"
              >
                {s}
              </span>
            ))}
            {product.sizes.length > 6 && (
              <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-400 text-[10px] font-semibold rounded-full">
                +{product.sizes.length - 6}
              </span>
            )}
          </div>
        )}

        {/* Price row */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100 dark:border-gray-700">
          <div>
            {product.promoPrice && product.promoPrice < product.price ? (
              <>
                <p className="text-2xl font-extrabold text-emerald-600 tracking-tight">
                  {formatCurrency(product.promoPrice)}
                </p>
                <p className="text-xs text-gray-400 line-through leading-none">
                  {formatCurrency(product.price)}
                </p>
              </>
            ) : (
              <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
                {formatCurrency(product.price)}
              </p>
            )}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(product)}
              aria-label={`Editar ${product.name}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Excluir ${product.name}`}
              className="inline-flex items-center p-1.5 rounded-xl text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-900 hover:bg-red-100 dark:hover:bg-red-900/50 hover:text-red-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Sell CTA — full-width bottom button */}
      <div className="px-5 pb-5">
        <button
          type="button"
          onClick={() => onSell(product)}
          disabled={!canSell}
          aria-label={`Registrar venda de ${product.name}`}
          className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
            canSell
              ? 'bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-sm hover:shadow-emerald-200 hover:shadow-md focus-visible:ring-emerald-500'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
          }`}
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          {canSell ? 'Registrar Venda' : 'Sem estoque'}
        </button>
      </div>
    </div>
  );
}

function DeleteConfirmDialog({
  product,
  onConfirm,
  onCancel,
  loading,
}: {
  product: Product;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="alertdialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-sm w-full p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Confirmar exclusão
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Excluir <strong>{product.name}</strong>? Esta ação não pode ser desfeita.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            Excluir
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CatalogPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [saleTarget, setSaleTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { products, loading, error, stats, deleteProduct, allProducts } = useProducts({
    search,
    category,
  });
  const { allSales, todaySales } = useSales();

  const totalRevenue = useMemo(() => allSales.reduce((sum, s) => sum + s.total, 0), [allSales]);
  const todayRevenue = useMemo(() => todaySales.reduce((sum, s) => sum + s.total, 0), [todaySales]);
  const promoCount = useMemo(
    () => allProducts.filter((p) => p.promoPrice && p.promoPrice < p.price).length,
    [allProducts],
  );

  const summaryCards = [
    {
      Icon: TrendingUp,
      label: 'Faturamento Total',
      value: formatCurrency(totalRevenue),
      sub: `${formatCurrency(todayRevenue)} hoje`,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      valueCls: 'text-gray-900 dark:text-gray-100',
      accent: 'border-l-emerald-400',
    },
    {
      Icon: ShoppingBag,
      label: 'Vendas Realizadas',
      value: String(allSales.length),
      sub: `${todaySales.length} hoje`,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      valueCls: 'text-gray-900 dark:text-gray-100',
      accent: 'border-l-indigo-400',
    },
    {
      Icon: Tag,
      label: 'Em Promoção',
      value: String(promoCount),
      sub: `de ${stats.total} produto${stats.total !== 1 ? 's' : ''}`,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      valueCls: 'text-gray-900 dark:text-gray-100',
      accent: 'border-l-amber-400',
    },
    {
      Icon: PackageX,
      label: 'Sem Estoque',
      value: String(stats.outOfStock),
      sub: `${stats.lowStock} com estoque baixo`,
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-600',
      valueCls: 'text-gray-900 dark:text-gray-100',
      accent: 'border-l-rose-400',
    },
  ];

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Catálogo"
        description={`${stats.total} produto${stats.total !== 1 ? 's' : ''} · ${stats.active} ativo${stats.active !== 1 ? 's' : ''}`}
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Novo Produto
          </Button>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {summaryCards.map(({ Icon, label, value, sub, iconBg, iconColor, valueCls, accent }) => (
          <div
            key={label}
            className={`bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 border-l-4 ${accent} shadow-sm p-5 flex items-center gap-4`}
          >
            <div
              className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${iconBg}`}
            >
              <Icon className={`h-6 w-6 ${iconColor}`} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">
                {label}
              </p>
              <p className={`text-xl font-extrabold leading-tight truncate ${valueCls}`}>{value}</p>
              <p className="text-xs text-gray-400 truncate">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + category filters */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Buscar por nome ou SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 pl-11 pr-4 py-3 text-sm dark:text-gray-100 shadow-sm placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            aria-label="Buscar produtos"
          />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
          {ALL_CATEGORIES.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategory(opt.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-150 ${
                category === opt.value
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:text-indigo-600'
              }`}
              aria-pressed={category === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-10 w-10 text-gray-400" aria-hidden="true" />}
          title="Nenhum produto encontrado"
          description={
            search || category !== 'all'
              ? 'Tente ajustar os filtros de busca.'
              : 'Adicione seu primeiro produto para começar.'
          }
          action={
            !search && category === 'all' ? (
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar produto
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <CatalogCard
              key={product.id}
              product={product}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
              onSell={setSaleTarget}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <AddProductModal isOpen={addOpen} onClose={() => setAddOpen(false)} />

      {editTarget && (
        <EditProductModal isOpen={true} onClose={() => setEditTarget(null)} product={editTarget} />
      )}

      {deleteTarget && (
        <DeleteConfirmDialog
          product={deleteTarget}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {saleTarget && (
        <SaleModal
          isOpen={true}
          onClose={() => setSaleTarget(null)}
          defaultProductId={saleTarget.id}
        />
      )}
    </>
  );
}
