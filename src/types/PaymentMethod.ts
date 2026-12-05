export interface PaymentMethod {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentMethodPayload {
  code: string;
  name: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface PaymentMethodState {
  paymentMethods: PaymentMethod[];
  activePaymentMethods: PaymentMethod[];
  loading: boolean;
  loadingButtonCreate: boolean;
  loadingButtonUpdate: boolean;
  hasSaved: boolean;
}
