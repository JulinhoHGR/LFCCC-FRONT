import { useMemo } from 'react';
import type { Sale } from '@/entities/sale.types';
import type { Product } from '@/entities/product.types';
import type { Donation, DonationCategory } from '@/entities/donation.types';
import type { PaymentMethod } from '@/entities/sale.types';

interface ReportData {
  totalRevenue: number;
  totalSales: number;
  averageTicket: number;
  // Donations summary
  totalDonationsMonetary: number;
  totalDonationsCount: number;
  // Combined total (sales + donations in money)
  totalCombined: number;
  topProductsByRevenue: { name: string; sku: string; revenue: number; units: number }[];
  topProductsByUnits: { name: string; sku: string; revenue: number; units: number }[];
  salesByPaymentMethod: { method: string; count: number; revenue: number; pct: number }[];
  revenueByDay: { date: string; revenue: number; donations: number; count: number }[];
}

interface ReportFilters {
  paymentMethods?: PaymentMethod[];
  donationCategories?: DonationCategory[];
}

export function useReports(
  sales: Sale[],
  _products: Product[],
  days = 30,
  donations: Donation[] = [],
  filters: ReportFilters = {},
): ReportData {
  return useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    cutoff.setHours(0, 0, 0, 0);

    let filtered = sales.filter((s) => new Date(s.createdAt) >= cutoff);
    let filteredDonations = donations.filter((d) => new Date(d.createdAt) >= cutoff);

    // Apply payment method filter
    if (filters.paymentMethods && filters.paymentMethods.length > 0) {
      filtered = filtered.filter((s) =>
        filters.paymentMethods!.includes(s.paymentMethod as PaymentMethod),
      );
    }

    // Apply donation category filter
    if (filters.donationCategories && filters.donationCategories.length > 0) {
      filteredDonations = filteredDonations.filter((d) =>
        filters.donationCategories!.includes(d.category),
      );
    }

    const totalRevenue = filtered.reduce((sum, s) => sum + s.total, 0);
    const totalDonationsMonetary = filteredDonations.reduce((sum, d) => sum + d.monetaryValue, 0);
    const totalDonationsCount = filteredDonations.length;
    const totalCombined = totalRevenue + totalDonationsMonetary;
    const totalSales = filtered.length;
    const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;

    // Aggregate by product
    const byProduct = new Map<
      string,
      { name: string; sku: string; revenue: number; units: number }
    >();
    for (const s of filtered) {
      const key = s.productId ?? s.productName; // productId pode ser null (produto deletado)
      const existing = byProduct.get(key) ?? {
        name: s.productName,
        sku: s.productSku,
        revenue: 0,
        units: 0,
      };
      byProduct.set(key, {
        ...existing,
        revenue: existing.revenue + s.total,
        units: existing.units + s.quantity,
      });
    }
    const productList = Array.from(byProduct.values());
    const topProductsByRevenue = [...productList].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const topProductsByUnits = [...productList].sort((a, b) => b.units - a.units).slice(0, 5);

    // Aggregate by payment method
    const byPayment = new Map<string, { count: number; revenue: number }>();
    for (const s of filtered) {
      const existing = byPayment.get(s.paymentMethod) ?? { count: 0, revenue: 0 };
      byPayment.set(s.paymentMethod, {
        count: existing.count + 1,
        revenue: existing.revenue + s.total,
      });
    }
    const salesByPaymentMethod = Array.from(byPayment.entries())
      .map(([method, data]) => ({
        method,
        count: data.count,
        revenue: data.revenue,
        pct: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // Revenue by day (last N days) — includes donations
    const dayMap = new Map<string, { revenue: number; donations: number; count: number }>();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayMap.set(key, { revenue: 0, donations: 0, count: 0 });
    }
    for (const s of filtered) {
      const key = s.createdAt.slice(0, 10);
      const existing = dayMap.get(key) ?? { revenue: 0, donations: 0, count: 0 };
      dayMap.set(key, {
        ...existing,
        revenue: existing.revenue + s.total,
        count: existing.count + 1,
      });
    }
    for (const d of filteredDonations) {
      const key = d.createdAt.slice(0, 10);
      const existing = dayMap.get(key) ?? { revenue: 0, donations: 0, count: 0 };
      dayMap.set(key, {
        ...existing,
        donations: existing.donations + d.monetaryValue,
      });
    }
    const revenueByDay = Array.from(dayMap.entries()).map(([date, data]) => ({ date, ...data }));

    return {
      totalRevenue,
      totalSales,
      averageTicket,
      totalDonationsMonetary,
      totalDonationsCount,
      totalCombined,
      topProductsByRevenue,
      topProductsByUnits,
      salesByPaymentMethod,
      revenueByDay,
    };
  }, [sales, days, _products, donations, filters.paymentMethods, filters.donationCategories]);
}
