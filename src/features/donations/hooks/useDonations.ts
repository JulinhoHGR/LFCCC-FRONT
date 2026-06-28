import { useMemo } from 'react';
import { useDonationsContext } from '../context/DonationsContext';

export function useDonations() {
  const { state, addDonation, removeDonation, refresh } = useDonationsContext();

  const todayDonations = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return state.donations.filter((d) => new Date(d.createdAt) >= today);
  }, [state.donations]);

  const receivedDonations = useMemo(
    () => state.donations.filter((d) => d.direction === 'recebida'),
    [state.donations],
  );

  const givenDonations = useMemo(
    () => state.donations.filter((d) => d.direction === 'doada'),
    [state.donations],
  );

  const stats = useMemo(() => {
    const totalMonetary = state.donations.reduce((sum, d) => sum + d.monetaryValue, 0);
    const totalCount = state.donations.length;
    const monetaryCount = state.donations.filter((d) => d.monetaryValue > 0).length;
    const itemsCount = state.donations.filter((d) => d.monetaryValue === 0).length;
    const receivedCount = receivedDonations.length;
    const givenCount = givenDonations.length;
    const givenMonetary = givenDonations.reduce((sum, d) => sum + d.monetaryValue, 0);
    return {
      totalMonetary,
      totalCount,
      monetaryCount,
      itemsCount,
      receivedCount,
      givenCount,
      givenMonetary,
    };
  }, [state.donations, receivedDonations, givenDonations]);

  return {
    donations: state.donations,
    receivedDonations,
    givenDonations,
    todayDonations,
    loading: state.loading,
    error: state.error,
    stats,
    addDonation,
    removeDonation,
    refresh,
  };
}
