import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { ProductList } from '@/features/products/components/ProductList';
import { useProducts } from '@/features/products/hooks/useProducts';

export function ProductsPage() {
  const { stats } = useProducts();

  return (
    <>
      <PageHeader
        title="Produtos"
        description={`${stats.total} produtos cadastrados · ${stats.outOfStock} sem estoque`}
      />
      <ProductList />
    </>
  );
}
