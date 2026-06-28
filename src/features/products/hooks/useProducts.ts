import { useMemo } from 'react';
import { useProductsContext } from '../context/ProductsContext';
import type { ProductCategory } from '@/entities/product.types';

interface UseProductsFilters {
  search?: string;
  category?: ProductCategory | 'all';
  onlyActive?: boolean;
}

export function useProducts(filters: UseProductsFilters = {}) {
  const { state, addProduct, updateProduct, deleteProduct, updateStock, refresh } =
    useProductsContext();

  const { search = '', category = 'all', onlyActive = false } = filters;

  const filteredProducts = useMemo(() => {
    let result = state.products;

    if (onlyActive) {
      result = result.filter((p) => p.isActive);
    }

    if (category !== 'all') {
      result = result.filter((p) => p.category === category);
    }

    if (search.trim()) {
      const term = search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term),
      );
    }

    return result;
  }, [state.products, search, category, onlyActive]);

  const stats = useMemo(
    () => ({
      total: state.products.length,
      active: state.products.filter((p) => p.isActive).length,
      lowStock: state.products.filter((p) => p.quantity > 0 && p.quantity <= 5).length,
      outOfStock: state.products.filter((p) => p.quantity === 0).length,
    }),
    [state.products],
  );

  return {
    products: filteredProducts,
    allProducts: state.products,
    loading: state.loading,
    error: state.error,
    stats,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    refresh,
  };
}
