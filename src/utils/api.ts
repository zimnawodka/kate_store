import { projectId, publicAnonKey } from './supabase/info';
import { Product, Category, ShippingMethod } from '../types';

const API_BASE_URL = `https://${projectId}.functions.supabase.co/make-server-6f7a992a`;

class ApiService {
  private getAuthHeaders(token?: string) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || publicAnonKey}`
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.getAuthHeaders(),
          ...options.headers
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Auth endpoints
  async adminSetup(email: string, password: string): Promise<{ success: boolean; message: string; adminEmail: string }> {
    return this.request('/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async adminLogin(email: string, password: string): Promise<{ token: string; user: any }> {
    return this.request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async verifyAdminToken(token: string): Promise<{ valid: boolean; user?: any }> {
    return this.request('/admin/verify', {
      method: 'POST',
      headers: this.getAuthHeaders(token)
    });
  }



  // Products endpoints
  async getProducts(): Promise<Product[]> {
    return this.request('/products');
  }

  async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, token: string): Promise<Product> {
    return this.request('/products', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(product)
    });
  }

  async updateProduct(id: string, product: Partial<Product>, token: string): Promise<Product> {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(product)
    });
  }

  async deleteProduct(id: string, token: string): Promise<void> {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token)
    });
  }

  // Categories endpoints
  async getCategories(): Promise<Category[]> {
    return this.request('/categories');
  }

  async createCategory(category: Omit<Category, 'id'>, token: string): Promise<Category> {
    return this.request('/categories', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(category)
    });
  }

  async updateCategory(id: string, category: Partial<Category>, token: string): Promise<Category> {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(category)
    });
  }

  async deleteCategory(id: string, token: string): Promise<void> {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token)
    });
  }

  // Shipping methods endpoints
  async getShippingMethods(): Promise<ShippingMethod[]> {
    return this.request('/shipping');
  }

  async createShippingMethod(method: Omit<ShippingMethod, 'id'>, token: string): Promise<ShippingMethod> {
    return this.request('/shipping', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(method)
    });
  }

  async updateShippingMethod(id: string, method: Partial<ShippingMethod>, token: string): Promise<ShippingMethod> {
    return this.request(`/shipping/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(method)
    });
  }

  async deleteShippingMethod(id: string, token: string): Promise<void> {
    return this.request(`/shipping/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token)
    });
  }

  // Initialize store with sample data
  async initializeStore(token: string): Promise<void> {
    return this.request('/init', {
      method: 'POST',
      headers: this.getAuthHeaders(token)
    });
  }

  // Orders management
  async getOrders(token: string): Promise<{ orders: any[] }> {
    return this.request('/admin/orders', {
      headers: this.getAuthHeaders(token)
    });
  }

  async updateOrderStatus(orderId: string, status: string, token: string): Promise<{ success: boolean; message: string }> {
    return this.request('/admin/orders/status', {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ orderId, status })
    });
  }

  // Create order (for checkout)
  async createOrder(orderData: any): Promise<{ success: boolean; message: string; orderId: string; order: any }> {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  // Update product stock (for admin)
  async updateProductStock(productId: string, newStockQuantity: number, token: string): Promise<Product> {
    return this.request(`/products/${productId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ stockQuantity: newStockQuantity })
    });
  }

  // Debug endpoint
  async debugKV(): Promise<{ message: string; database_connected: boolean; timestamp: string }> {
    return this.request('/debug/kv');
  }
}

export const apiService = new ApiService();