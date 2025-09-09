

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
}

export interface VendorDto {
  id: string;
  name: string;
  country: string;
  contact_info: {
    email: string;
    phone?: string;
    address?: string;
  };
  is_active: boolean;
  created_at: string;
}

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// Domain Errors
export class DomainError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'DomainError';
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, details?: any) {
    super('VALIDATION_ERROR', message, details);
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string, id?: string) {
    super('NOT_FOUND', `${resource}${id ? ` with id ${id}` : ''} not found`);
  }
}

export class PaymentError extends DomainError {
  constructor(message: string, details?: any) {
    super('PAYMENT_ERROR', message, details);
  }
}

export class VendorError extends DomainError {
  constructor(message: string, details?: any) {
    super('VENDOR_ERROR', message, details);
  }
}
