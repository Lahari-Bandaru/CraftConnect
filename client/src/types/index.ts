export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'buyer' | 'artisan';
  phone?: string;
  createdAt?: string;
}

export interface ArtisanProfile {
  id: string;
  userId: string;
  craftSpecialty: string;
  state: string;
  city?: string;
  experienceYears?: number;
  bio?: string;
  profileImage?: string;
  portfolioImages?: string[];
  isApproved: boolean;
  rating: number;
  totalReviews: number;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
}

export interface Product {
  id: string;
  artisanId: string;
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
  isActive: boolean;
  isFeatured: boolean;
  views: number;
  rating: number;
  totalReviews: number;
  createdAt?: string;
  artisan?: ArtisanProfile & { user: User };
  category?: Category;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  product?: Product & { artisan: ArtisanProfile & { user: User } };
}

export interface Order {
  id: string;
  userId: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  totalAmount: number;
  shippingAddress: any;
  paymentIntentId?: string;
  stripeChargeId?: string;
  createdAt: string;
  orderItems?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  artisanId: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  orderId: string;
  rating: number;
  comment?: string;
  images?: string[];
  createdAt: string;
  user?: User;
}

export interface ArtisanStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  averageRating: number;
}
