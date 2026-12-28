/**
 * Payments feature – API layer
 * All backend calls related to "abonos" (payments/installments) and Stripe.
 * Endpoints target the .NET backend at /payment/PayPayments
 */
import apiClient from '@/shared/api/apiClient';

// ============================================
// TYPES
// ============================================
export type PaymentMethod = 'Cash' | 'Card' | 'Transfer';

export interface Payment {
  id: number;
  saleId: number;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  reference: string;
  paymentTypeId: number;
}

export interface MonthlyPayment {
  id: number;
  saleId: number;
  customerId: number;
  customerName: string;
  sellerName: string;
  productDescription: string;
  saleTotal: number;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  reference: string;
  /** Current outstanding balance of the customer across all sales */
  customerBalance: number;
}

export interface CreatePaymentDTO {
  saleId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  /** Optional bank/Stripe reference */
  reference?: string;
  /** Date when the payment was actually made (defaults to today) */
  paymentDate?: string;
}

export interface UpdatePaymentDTO {
  amount: number;
  paymentMethod: PaymentMethod;
  reference?: string;
  /** Date when the payment was actually made (optional, keeps original if not sent) */
  paymentDate?: string;
}

// ============================================
// STRIPE TYPES  (extend when integrating)
// ============================================
export interface StripeSessionDTO {
  saleId: number;
  amount: number;
  currency?: string;  // default: 'mxn'
  successUrl: string;
  cancelUrl: string;
}

export interface StripeSession {
  sessionId: string;
  url: string;
}

// ============================================
// API
// ============================================
export const paymentsApi = {
  /** Retrieve all payments */
  getAll: async (): Promise<Payment[]> => {
    const { data } = await apiClient.get<Payment[]>('/payment/PayPayments');
    return data;
  },

  /** Retrieve the abonos of a month (month is 1–12), newest first */
  getMonthly: async (year: number, month: number): Promise<MonthlyPayment[]> => {
    const { data } = await apiClient.get<MonthlyPayment[]>('/payment/PayPayments/monthly', {
      params: { year, month },
    });
    return data;
  },

  /** Retrieve payments for a specific sale */
  getBySaleId: async (saleId: number): Promise<Payment[]> => {
    const { data } = await apiClient.get<Payment[]>(`/payment/PayPayments/sale/${saleId}`);
    return data;
  },

  /** Register a new abono (cash / card / transfer) */
  create: async (payment: CreatePaymentDTO): Promise<Payment> => {
    const { data } = await apiClient.post<Payment>('/payment/PayPayments', payment);
    return data;
  },

  /** Update an existing abono */
  update: async (id: number, dto: UpdatePaymentDTO): Promise<Payment> => {
    const { data } = await apiClient.put<Payment>(`/payment/PayPayments/${id}`, dto);
    return data;
  },

  /** Delete a payment record with optional reason */
  delete: async (id: number, reason?: string): Promise<void> => {
    const params = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    await apiClient.delete(`/payment/PayPayments/${id}${params}`);
  },

  // ------------------------------------------
  // Stripe integration (uncomment when ready)
  // ------------------------------------------
  // createStripeSession: async (dto: StripeSessionDTO): Promise<StripeSession> => {
  //   const { data } = await apiClient.post<StripeSession>('/payment/stripe/create-session', dto);
  //   return data;
  // },
};
