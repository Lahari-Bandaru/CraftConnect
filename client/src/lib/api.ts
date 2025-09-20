import { apiRequest } from "./queryClient";
import type { 
  User, 
  ArtisanProfile, 
  Product, 
  CartItem, 
  Order, 
  Category,
  Review,
  ArtisanStats 
} from "../types";

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    const res = await apiRequest("POST", "/api/auth/login", { email, password });
    return res.json();
  },

  register: async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }) => {
    const res = await apiRequest("POST", "/api/auth/register", userData);
    return res.json();
  },

  logout: async () => {
    const res = await apiRequest("POST", "/api/auth/logout");
    return res.json();
  },

  getCurrentUser: async (): Promise<User> => {
    const res = await apiRequest("GET", "/api/auth/user");
    return res.json();
  },
};

// Artisan API
export const artisanApi = {
  createProfile: async (profileData: {
    craftSpecialty: string;
    state: string;
    city?: string;
    experienceYears?: number;
    bio?: string;
    portfolioImages?: string[];
  }) => {
    const res = await apiRequest("POST", "/api/artisan/profile", profileData);
    return res.json();
  },

  getProfile: async (): Promise<ArtisanProfile | null> => {
    try {
      const res = await apiRequest("GET", "/api/artisan/profile");
      return res.json();
    } catch (error) {
      return null;
    }
  },

  getStats: async (): Promise<ArtisanStats> => {
    const res = await apiRequest("GET", "/api/artisan/stats");
    return res.json();
  },

  getOrders: async () => {
    const res = await apiRequest("GET", "/api/artisan/orders");
    return res.json();
  },
};

// Category API
export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const res = await apiRequest("GET", "/api/categories");
    return res.json();
  },
};

// Product API
export const productApi = {
  getAll: async (filters?: {
    category?: string;
    artisan?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
  }): Promise<Product[]> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
    }
    const url = `/api/products${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await apiRequest("GET", url);
    return res.json();
  },

  getById: async (id: string): Promise<Product> => {
    const res = await apiRequest("GET", `/api/products/${id}`);
    return res.json();
  },

  create: async (productData: {
    categoryId: string;
    name: string;
    description: string;
    shortDescription?: string;
    price: number;
    originalPrice?: number;
    images: string[];
    materials?: string;
    dimensions?: string;
    colors?: string;
    occasion?: string;
    craftStory?: string;
    productionTime?: string;
    quantity: number;
  }) => {
    const res = await apiRequest("POST", "/api/products", productData);
    return res.json();
  },

  update: async (id: string, updates: Partial<Product>) => {
    const res = await apiRequest("PUT", `/api/products/${id}`, updates);
    return res.json();
  },

  delete: async (id: string) => {
    const res = await apiRequest("DELETE", `/api/products/${id}`);
    return res.json();
  },

  generateDescription: async (data: {
    productName: string;
    category: string;
    materials?: string;
    craftStory?: string;
    techniques?: string;
  }) => {
    const res = await apiRequest("POST", "/api/products/generate-description", data);
    return res.json();
  },

  getReviews: async (id: string): Promise<Review[]> => {
    const res = await apiRequest("GET", `/api/products/${id}/reviews`);
    return res.json();
  },
};

// Cart API
export const cartApi = {
  getItems: async (): Promise<CartItem[]> => {
    const res = await apiRequest("GET", "/api/cart");
    return res.json();
  },

  addItem: async (productId: string, quantity: number = 1) => {
    const res = await apiRequest("POST", "/api/cart", { productId, quantity });
    return res.json();
  },

  updateItem: async (id: string, quantity: number) => {
    const res = await apiRequest("PUT", `/api/cart/${id}`, { quantity });
    return res.json();
  },

  removeItem: async (id: string) => {
    const res = await apiRequest("DELETE", `/api/cart/${id}`);
    return res.json();
  },
};

// Order API
export const orderApi = {
  create: async (orderData: {
    totalAmount: number;
    shippingAddress: any;
    paymentIntentId?: string;
  }) => {
    const res = await apiRequest("POST", "/api/orders", orderData);
    return res.json();
  },

  getAll: async (): Promise<Order[]> => {
    const res = await apiRequest("GET", "/api/orders");
    return res.json();
  },

  getById: async (id: string): Promise<Order> => {
    const res = await apiRequest("GET", `/api/orders/${id}`);
    return res.json();
  },
};

// Payment API
export const paymentApi = {
  createPaymentIntent: async (amount: number) => {
    const res = await apiRequest("POST", "/api/create-payment-intent", { amount });
    return res.json();
  },
};

// Review API
export const reviewApi = {
  create: async (reviewData: {
    productId: string;
    orderId: string;
    rating: number;
    comment?: string;
    images?: string[];
  }) => {
    const res = await apiRequest("POST", "/api/reviews", reviewData);
    return res.json();
  },
};
