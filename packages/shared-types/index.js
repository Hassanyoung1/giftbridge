// Core DTOs for GiftBridge platform

// User types
export const UserDto = {};
export const GiftDto = {};
export const OrderDto = {};
export const CreateOrderDto = {};
export const PaymentDto = {};
export const CreatePaymentDto = {};
export const UpdateOrderDto = {};
export const VendorDto = {};
export const CreateVendorDto = {};
export const UpdateVendorDto = {};
export const TrackingDto = {};
export const RecipientDto = {};
export const NotificationDto = {};
export const CreateNotificationDto = {};

// API Response types
export const ApiResponse = {
  success: (data, message) => ({ success: true, data, message }),
  error: (error, details) => ({ success: false, error, details })
};

export const PaginatedResponse = {};
export const ErrorResponse = {};
export const OrderStatusUpdate = {};
export const PaymentStatusUpdate = {};
export const WebhookPayload = {};
export const CountryCode = {};
export const Currency = {};

// Error classes
export class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DomainError';
  }
}

export class PaymentError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PaymentError';
  }
}

export class VendorError extends Error {
  constructor(message) {
    super(message);
    this.name = 'VendorError';
  }
}

export class DatabaseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DatabaseError';
  }
}

// Export all types for JavaScript compatibility
export default {
  UserDto,
  GiftDto,
  OrderDto,
  CreateOrderDto,
  PaymentDto,
  CreatePaymentDto,
  UpdateOrderDto,
  VendorDto,
  CreateVendorDto,
  UpdateVendorDto,
  TrackingDto,
  RecipientDto,
  NotificationDto,
  CreateNotificationDto,
  ApiResponse,
  PaginatedResponse,
  ErrorResponse,
  OrderStatusUpdate,
  PaymentStatusUpdate,
  WebhookPayload,
  CountryCode,
  Currency,
  ValidationError,
  NotFoundError,
  DomainError,
  PaymentError,
  VendorError,
  DatabaseError
};
