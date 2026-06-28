import { useState, useId } from 'react';
import { Plus, Search, Filter, Pencil, Trash2, AlertTriangle, Package, Shirt } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { AddProductModal } from './AddProductModal';
import { EditProductModal } from './EditProductModal';
import { Button } from '@/shared/components/Button/Button';
import { Badge } from '@/shared/components/Badge/Badge';
import { Card } from '@/shared/components/Card/Card';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { SkeletonCard } from '@/shared/components/Skeleton/Skeleton';
import { formatCurrency, resolveImageUrl } from '@/shared/utils/formatters';
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '@/entities/product.types';

const categoryOptions = [
  { value: 'all', label: 'Todas as categorias' },
  ...Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => ({ value, label })),
];

function ProductCard({
  product,
  onEdit,
  onDelete,
}: {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
}) {
  const stockVariant =
    product.quantity === 0 ? 'danger' : product.quantity <= 5 ? 'warning' : 'success';

  const stockLabel =
    product.quantity === 0
      ? 'Sem estoque'
      : product.quantity <= 5
        ? `Estoque baixo (${product.quantity})`
        : `${product.quantity} un.`;

  return (
    <Card hover className="flex flex-col gap-3">
      {/* Product image */}
      <div className="-mx-4 -mt-4 h-40 rounded-t-xl overflow-hidden bg-gray-100 flex items-center justify-center">
        {product.imageUrl ? (
          <img
            src={resolveImageUrl(product.imageUrl)}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        <div
          className={product.imageUrl ? 'hidden' : 'flex flex-col items-center gap-1 text-gray-300'}
        >
          <Shirt className="h-10 w-10" aria-hidden="true" />
          <span className="text-xs">{PRODUCT_CATEGORIES[product.category]}</span>
        </div>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-gray-400 dark:text-gray-300 font-mono uppercase tracking-wide">
            {product.sku}
          </p>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate mt-0.5">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {PRODUCT_CATEGORIES[product.category]}
          </p>
        </div>
        <Badge variant={product.isActive ? 'success' : 'default'}>
          {product.isActive ? 'Ativo' : 'Inativo'}
        </Badge>
      </div>

      {product.description && (
        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
          {product.description}
        </p>
      )}

      <div className="flex flex-wrap gap-1">
        {product.sizes.slice(0, 6).map((s) => (
          <span
            key={s}
            className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md"
          >
            {s}
          </span>
        ))}
        {product.sizes.length > 6 && (
          <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs rounded-md">
            +{product.sizes.length - 6}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
        <div>
          {product.promoPrice && product.promoPrice < product.price ? (
            <>
              <p className="text-lg font-bold text-emerald-600">
                {formatCurrency(product.promoPrice)}
              </p>
              <p className="text-xs text-gray-400 line-through">{formatCurrency(product.price)}</p>
            </>
          ) : (
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(product.price)}
            </p>
          )}
        </div>
        <Badge variant={stockVariant}>
          {product.quantity === 0 && (
            <AlertTriangle className="h-3 w-3 mr-1 inline-block" aria-hidden="true" />
          )}
          {stockLabel}
        </Badge>
      </div>

      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => onEdit(product)}
          aria-label={`Editar ${product.name}`}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Editar
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(product)}
          aria-label={`Excluir ${product.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </Card>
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
  const titleId = useId();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-sm w-full p-6">
        <h2 id={titleId} className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Confirmar exclusão
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Tem certeza que deseja excluir <strong>{product.name}</strong>? Esta ação não pode ser
          desfeita.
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

export function ProductList() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { products, loading, error, deleteProduct } = useProducts({ search, category });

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
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-6">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Buscar por nome ou SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 pl-9 pr-3 py-2 text-sm bg-white dark:bg-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Buscar produtos"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400 flex-shrink-0" aria-hidden="true" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory | 'all')}
            className="rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 dark:text-gray-100"
            aria-label="Filtrar por categoria"
          >
            {categoryOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <Button
          onClick={() => setAddOpen(true)}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          Novo Produto
        </Button>
      </div>

      {/* Content states */}
      {loading ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="text-center py-12 text-red-600 font-medium">
          {error}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8 text-gray-400" aria-hidden="true" />}
          title="Nenhum produto encontrado"
          description={
            search || category !== 'all'
              ? 'Tente ajustar os filtros de busca.'
              : 'Comece cadastrando seu primeiro produto.'
          }
          action={
            !search && category === 'all' ? (
              <Button
                onClick={() => setAddOpen(true)}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Novo Produto
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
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
    </>
  );
}
