/**
 * API Client for GiftBridge Backend
 * Handles communication between frontend and orchestrator
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('API Client - Making request to:', url);
    console.log('API Client - Base URL:', this.baseUrl);
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      console.log('API Client - Response status:', response.status);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Gifts API
  async getGifts(params?: { category?: string; country?: string; search?: string; page?: number; limit?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return this.request(`/gifts${query}`);
  }

  async getGift(id: string) {
    return this.request(`/gifts/${id}`);
  }

  async getFeaturedGifts() {
    return this.request('/gifts/featured');
  }

  async getGiftCategories() {
    return this.request('/gifts/categories');
  }

  async checkGiftAvailability(id: string) {
    return this.request(`/gifts/${id}/availability`);
  }

  // Orders API
  async getOrders(userId: string) {
    return this.request(`/orders?user_id=${userId}`);
  }

  async getOrder(id: string) {
    return this.request(`/orders/${id}`);
  }

  async createOrder(orderData: any) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(id: string, status: string) {
    return this.request(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async cancelOrder(id: string) {
    return this.request(`/orders/${id}/cancel`, {
      method: 'DELETE',
    });
  }

  // Payments API
  async initializePayment(paymentData: any) {
    return this.request('/payments/initialize', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async verifyPayment(reference: string) {
    return this.request('/payments/verify', {
      method: 'POST',
      body: JSON.stringify({ reference }),
    });
  }

  async getPaymentStatus(id: string) {
    return this.request(`/payments/${id}/status`);
  }
}

export const apiClient = new ApiClient();
export default apiClient;
