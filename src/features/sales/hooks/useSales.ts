import { useMemo } from 'react';
import { useSalesContext } from '../context/SalesContext';
import type { PaymentMethod } from '@/entities/sale.types';

interface UseSalesFilters {
  dateFrom?: string;
  dateTo?: string;
  productId?: string;
  paymentMethod?: PaymentMethod | 'all';
}

export function useSales(filters: UseSalesFilters = {}) {
  const { state, addSale, refresh } = useSalesContext();

  const { dateFrom = '', dateTo = '', productId = '', paymentMethod = 'all' } = filters;

  const filteredSales = useMemo(() => {
    let result = state.sales;

    if (dateFrom) {
      result = result.filter((s) => s.createdAt >= new Date(dateFrom).toISOString());
    }
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      result = result.filter((s) => s.createdAt <= end.toISOString());
    }
    if (productId) {
      result = result.filter((s) => s.productId === productId);
    }
    if (paymentMethod !== 'all') {
      result = result.filter((s) => s.paymentMethod === paymentMethod);
    }

    return result;
  }, [state.sales, dateFrom, dateTo, productId, paymentMethod]);

  const stats = useMemo(() => {
    const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const count = filteredSales.length;
    return {
      totalRevenue,
      count,
      averageTicket: count > 0 ? totalRevenue / count : 0,
    };
  }, [filteredSales]);

  const todaySales = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return state.sales.filter((s) => new Date(s.createdAt) >= today);
  }, [state.sales]);

  return {
    sales: filteredSales,
    allSales: state.sales,
    todaySales,
    loading: state.loading,
    error: state.error,
    stats,
    addSale,
    refresh,
  };
}
