/**
 * Payments feature – React Query hooks
 * Manages all "abonos" state: queries, mutations, and cache invalidation.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentsApi, type CreatePaymentDTO, type UpdatePaymentDTO } from '../api/paymentsApi';

// ============================================
// QUERY KEYS
// ============================================
export const paymentKeys = {
  all: ['payments'] as const,
  lists: () => [...paymentKeys.all, 'list'] as const,
  bySale: (saleId: number) => [...paymentKeys.all, 'sale', saleId] as const,
  monthly: (year: number, month: number) => [...paymentKeys.all, 'monthly', year, month] as const,
};

// ============================================
// QUERIES
// ============================================

/** Fetch all payments (admin view) */
export function useAllPayments() {
  return useQuery({
    queryKey: paymentKeys.lists(),
    queryFn: paymentsApi.getAll,
    staleTime: 2 * 60 * 1000,
  });
}

/** Fetch the abonos of a month; always refetched so new abonos show up */
export function useMonthlyPayments(year: number, month: number) {
  return useQuery({
    queryKey: paymentKeys.monthly(year, month),
    queryFn: () => paymentsApi.getMonthly(year, month),
    staleTime: 0,
  });
}

/** Fetch the abonos registered for a specific sale */
export function usePaymentsBySale(saleId: number) {
  return useQuery({
    queryKey: paymentKeys.bySale(saleId),
    queryFn: () => paymentsApi.getBySaleId(saleId),
    enabled: saleId > 0,
  });
}

// ============================================
// MUTATIONS
// ============================================

/** Register a new abono and refresh relevant caches */
export function useCreatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreatePaymentDTO) => paymentsApi.create(dto),
    onSuccess: (_data, variables) => {
      // Refresh payments list for this sale
      queryClient.invalidateQueries({ queryKey: paymentKeys.bySale(variables.saleId) });
      // The sale's isPaid status may have changed – refresh all sales caches
      queryClient.invalidateQueries({ queryKey: ['sales'] });
    },
  });
}

/** Update an existing abono and refresh caches */
export function useUpdatePayment(saleId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdatePaymentDTO }) =>
      paymentsApi.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.bySale(saleId) });
      queryClient.invalidateQueries({ queryKey: ['sales'] });
    },
  });
}

/** Delete a payment and refresh caches */
export function useDeletePayment(saleId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: number; reason?: string }) =>
      paymentsApi.delete(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.bySale(saleId) });
      queryClient.invalidateQueries({ queryKey: ['sales'] });
    },
  });
}

// ============================================
// COMPUTED HELPERS
// ============================================
export interface SaleBalance {
  totalPaid: number;
  remainingBalance: number;
  /** 0–100 */
  progress: number;
  isPaid: boolean;
}

/** paymentTypeId === 1 → cargo inicial, paymentTypeId === 2 → abono real */
export const PAYMENT_TYPE_ABONO = 2;

/** Calculate balance counting only real abonos (paymentTypeId === 2) */
export function calculateSaleBalance(totalAmount: number, payments: { amount: number; paymentTypeId: number }[]): SaleBalance {
  const abonos = payments.filter((p) => p.paymentTypeId === PAYMENT_TYPE_ABONO);
  const totalPaid = abonos.reduce((sum, p) => sum + p.amount, 0);
  const remainingBalance = Math.max(0, totalAmount - totalPaid);
  const progress = totalAmount > 0 ? Math.min(100, (totalPaid / totalAmount) * 100) : 0;

  return {
    totalPaid,
    remainingBalance,
    progress,
    isPaid: remainingBalance <= 0,
  };
}
