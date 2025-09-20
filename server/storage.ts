import {
  users,
  artisanProfiles,
  categories,
  products,
  cartItems,
  orders,
  orderItems,
  reviews,
  type User,
  type InsertUser,
  type ArtisanProfile,
  type InsertArtisanProfile,
  type Category,
  type Product,
  type InsertProduct,
  type CartItem,
  type InsertCartItem,
  type Order,
  type InsertOrder,
  type OrderItem,
  type Review,
  type InsertReview,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, ilike, or, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;

  // Artisan operations
  getArtisanProfile(userId: string): Promise<ArtisanProfile | undefined>;
  createArtisanProfile(profile: InsertArtisanProfile): Promise<ArtisanProfile>;
  updateArtisanProfile(id: string, updates: Partial<ArtisanProfile>): Promise<ArtisanProfile>;
  getArtisanWithProfile(artisanId: string): Promise<(ArtisanProfile & { user: User }) | undefined>;

  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;

  // Product operations
  getProducts(filters?: {
    category?: string;
    artisan?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
  }): Promise<(Product & { artisan: ArtisanProfile & { user: User }; category: Category })[]>;
  getProductById(id: string): Promise<(Product & { artisan: ArtisanProfile & { user: User }; category: Category }) | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  incrementProductViews(id: string): Promise<void>;

  // Cart operations
  getCartItems(userId: string): Promise<(CartItem & { product: Product & { artisan: ArtisanProfile & { user: User } } })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem>;
  removeFromCart(id: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  createOrderItems(items: Omit<OrderItem, "id" | "createdAt">[]): Promise<OrderItem[]>;
  getOrder(id: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] }) | undefined>;
  getUserOrders(userId: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] })[]>;
  getArtisanOrders(artisanId: string): Promise<(OrderItem & { order: Order; product: Product })[]>;
  updateOrderStatus(id: string, status: string): Promise<Order>;

  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getProductReviews(productId: string): Promise<(Review & { user: User })[]>;
  getArtisanStats(artisanId: string): Promise<{
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
    averageRating: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getArtisanProfile(userId: string): Promise<ArtisanProfile | undefined> {
    const [profile] = await db
      .select()
      .from(artisanProfiles)
      .where(eq(artisanProfiles.userId, userId));
    return profile;
  }

  async createArtisanProfile(profile: InsertArtisanProfile): Promise<ArtisanProfile> {
    const [artisanProfile] = await db
      .insert(artisanProfiles)
      .values(profile)
      .returning();
    return artisanProfile;
  }

  async updateArtisanProfile(id: string, updates: Partial<ArtisanProfile>): Promise<ArtisanProfile> {
    const [profile] = await db
      .update(artisanProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(artisanProfiles.id, id))
      .returning();
    return profile;
  }

  async getArtisanWithProfile(artisanId: string): Promise<(ArtisanProfile & { user: User }) | undefined> {
    const [result] = await db
      .select()
      .from(artisanProfiles)
      .innerJoin(users, eq(artisanProfiles.userId, users.id))
      .where(eq(artisanProfiles.id, artisanId));
    
    if (!result) return undefined;
    
    return {
      ...result.artisan_profiles,
      user: result.users,
    };
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async getProducts(filters?: {
    category?: string;
    artisan?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
  }): Promise<(Product & { artisan: ArtisanProfile & { user: User }; category: Category })[]> {
    const conditions = [eq(products.isActive, true)];

    if (filters?.category) {
      conditions.push(eq(products.categoryId, filters.category));
    }

    if (filters?.artisan) {
      conditions.push(eq(products.artisanId, filters.artisan));
    }

    if (filters?.search) {
      conditions.push(
        or(
          ilike(products.name, `%${filters.search}%`),
          ilike(products.description, `%${filters.search}%`)
        )!
      );
    }

    if (filters?.featured) {
      conditions.push(eq(products.isFeatured, true));
    }

    if (filters?.minPrice) {
      conditions.push(gte(products.price, filters.minPrice));
    }

    if (filters?.maxPrice) {
      conditions.push(lte(products.price, filters.maxPrice));
    }

    const results = await db
      .select()
      .from(products)
      .innerJoin(artisanProfiles, eq(products.artisanId, artisanProfiles.id))
      .innerJoin(users, eq(artisanProfiles.userId, users.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(desc(products.createdAt));

    return results.map((result) => ({
      ...result.products,
      artisan: {
        ...result.artisan_profiles,
        user: result.users,
      },
      category: result.categories,
    }));
  }

  async getProductById(id: string): Promise<(Product & { artisan: ArtisanProfile & { user: User }; category: Category }) | undefined> {
    const [result] = await db
      .select()
      .from(products)
      .innerJoin(artisanProfiles, eq(products.artisanId, artisanProfiles.id))
      .innerJoin(users, eq(artisanProfiles.userId, users.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.id, id));

    if (!result) return undefined;

    return {
      ...result.products,
      artisan: {
        ...result.artisan_profiles,
        user: result.users,
      },
      category: result.categories,
    };
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async incrementProductViews(id: string): Promise<void> {
    await db
      .update(products)
      .set({ views: sql`${products.views} + 1` })
      .where(eq(products.id, id));
  }

  async getCartItems(userId: string): Promise<(CartItem & { product: Product & { artisan: ArtisanProfile & { user: User } } })[]> {
    const results = await db
      .select()
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .innerJoin(artisanProfiles, eq(products.artisanId, artisanProfiles.id))
      .innerJoin(users, eq(artisanProfiles.userId, users.id))
      .where(eq(cartItems.userId, userId))
      .orderBy(desc(cartItems.createdAt));

    return results.map((result) => ({
      ...result.cart_items,
      product: {
        ...result.products,
        artisan: {
          ...result.artisan_profiles,
          user: result.users,
        },
      },
    }));
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.userId, item.userId),
          eq(cartItems.productId, item.productId)
        )
      );

    if (existingItem) {
      // Update quantity
      const [updatedItem] = await db
        .update(cartItems)
        .set({ quantity: (existingItem.quantity || 0) + (item.quantity || 0) })
        .where(eq(cartItems.id, existingItem.id))
        .returning();
      return updatedItem;
    } else {
      // Create new cart item
      const [newItem] = await db.insert(cartItems).values(item).returning();
      return newItem;
    }
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const [item] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return item;
  }

  async removeFromCart(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async createOrderItems(items: Omit<OrderItem, "id" | "createdAt">[]): Promise<OrderItem[]> {
    const insertedOrderItems = await db.insert(orderItems).values(items).returning();
    return insertedOrderItems;
  }

  async getOrder(id: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const items = await db
      .select()
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return {
      ...order,
      orderItems: items.map((item) => ({
        ...item.order_items,
        product: item.products,
      })),
    };
  }

  async getUserOrders(userId: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] })[]> {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    const ordersWithItems = await Promise.all(
      userOrders.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .innerJoin(products, eq(orderItems.productId, products.id))
          .where(eq(orderItems.orderId, order.id));

        return {
          ...order,
          orderItems: items.map((item) => ({
            ...item.order_items,
            product: item.products,
          })),
        };
      })
    );

    return ordersWithItems;
  }

  async getArtisanOrders(artisanId: string): Promise<(OrderItem & { order: Order; product: Product })[]> {
    const results = await db
      .select()
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.artisanId, artisanId))
      .orderBy(desc(orders.createdAt));

    return results.map((result) => ({
      ...result.order_items,
      order: result.orders,
      product: result.products,
    }));
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getProductReviews(productId: string): Promise<(Review & { user: User })[]> {
    const results = await db
      .select()
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt));

    return results.map((result) => ({
      ...result.reviews,
      user: result.users,
    }));
  }

  async getArtisanStats(artisanId: string): Promise<{
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
    averageRating: number;
  }> {
    const [productStats] = await db
      .select({
        totalProducts: sql<number>`count(*)`,
        averageRating: sql<number>`avg(${products.rating})`,
      })
      .from(products)
      .where(eq(products.artisanId, artisanId));

    const [orderStats] = await db
      .select({
        totalOrders: sql<number>`count(*)`,
        totalRevenue: sql<number>`sum(${orderItems.price} * ${orderItems.quantity})`,
      })
      .from(orderItems)
      .where(eq(orderItems.artisanId, artisanId));

    return {
      totalProducts: productStats?.totalProducts || 0,
      totalOrders: orderStats?.totalOrders || 0,
      totalRevenue: Number(orderStats?.totalRevenue || 0),
      averageRating: Number(productStats?.averageRating || 0),
    };
  }
}

export const storage = new DatabaseStorage();
