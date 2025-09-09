// Core DTOs for GiftBridge platform
export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: 'sender' | 'recipient' | 'admin';
  created_at: string;
}

export interface GiftDto {
  id: string;
  name: string;
  description: string;
  price_ngn: number;
  country: string;
  vendor_id: string;
  stock: number;
  image_url?: string;
  category?: string;
}

export interface OrderDto {
  id: string;
  user_id: string;
  gift_id: string;
  recipient_name: string;
  recipient_address: string;
  recipient_phone?: string;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'failed' | 'cancelled';
  total_amount_ngn: number;
  created_at: string;
  updated_at: string;
}

export interface CreateOrderDto {
  gift_id: string;
  recipient_name: string;
  recipient_address: string;
  recipient_phone?: string;
  sender_message?: string;
}

export interface PaymentDto {
  id: string;
  order_id: string;
  provider: 'paystack' | 'stripe';
  reference: string;
  status: 'initialized' | 'success' | 'failed';
  amount: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePaymentDto {
  order_id: string;
  provider: 'paystack' | 'stripe';
  amount: number;
  currency: string;
}

export interface UpdateOrderDto {
  status?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'failed' | 'cancelled';
  tracking_number?: string;
  notes?: string;
}

export interface VendorDto {
  id: string;
  name: string;
  country: string;
  email: string;
  phone?: string;
  address?: string;
  api_endpoint?: string;
  api_key?: string;
  active: boolean;
  created_at: string;
}

export interface CreateVendorDto {
  name: string;
  country: string;
  email: string;
  phone?: string;
  address?: string;
  api_endpoint?: string;
  api_key?: string;
}

export interface UpdateVendorDto {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  api_endpoint?: string;
  api_key?: string;
  active?: boolean;
}

export interface TrackingDto {
  id: string;
  order_id: string;
  status: string;
  location?: string;
  timestamp: string;
  description?: string;
}

export interface RecipientDto {
  name: string;
  address: string;
  phone?: string;
  email?: string;
}

export interface NotificationDto {
  id: string;
  user_id: string;
  type: 'order_update' | 'payment_success' | 'delivery_update' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface CreateNotificationDto {
  user_id: string;
  type: 'order_update' | 'payment_success' | 'delivery_update' | 'system';
  title: string;
  message: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  success: false;
  error: string;
  details?: any;
}

export interface OrderStatusUpdate {
  order_id: string;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'failed' | 'cancelled';
  tracking_number?: string;
  notes?: string;
}

export interface PaymentStatusUpdate {
  payment_id: string;
  status: 'initialized' | 'success' | 'failed';
  reference?: string;
}

export interface WebhookPayload {
  event: string;
  data: any;
  timestamp: string;
}

export type CountryCode = 'US' | 'UK' | 'NG';
export type Currency = 'NGN' | 'USD' | 'GBP';
