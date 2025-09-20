import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import Stripe from "stripe";
import multer from "multer";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertArtisanProfileSchema, 
  insertProductSchema,
  insertCartItemSchema,
  insertOrderSchema,
  insertReviewSchema 
} from "@shared/schema";
import { generateProductDescription, generateMarketingContent } from "./openai";
import "./types"; // Import type definitions

// Stripe setup
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

// Multer setup for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  const requireArtisan = async (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user || user.role !== 'artisan') {
      return res.status(403).json({ message: "Artisan access required" });
    }
    
    const artisanProfile = await storage.getArtisanProfile(user.id);
    if (!artisanProfile) {
      return res.status(403).json({ message: "Artisan profile required" });
    }
    
    req.user = user;
    req.artisan = artisanProfile;
    next();
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Set session
      req.session.userId = user.id;

      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName,
          role: user.role 
        } 
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Set session
      req.session.userId = user.id;

      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName,
          role: user.role 
        } 
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/user", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ 
        id: user.id, 
        email: user.email, 
        firstName: user.firstName, 
        lastName: user.lastName,
        role: user.role 
      });
    } catch (error: any) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Artisan routes
  app.post("/api/artisan/profile", requireAuth, async (req, res) => {
    try {
      const profileData = insertArtisanProfileSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const profile = await storage.createArtisanProfile(profileData);
      
      // Update user role to artisan
      await storage.updateUser(req.session.userId, { role: 'artisan' });

      res.json(profile);
    } catch (error: any) {
      console.error("Create artisan profile error:", error);
      res.status(400).json({ message: error.message || "Failed to create artisan profile" });
    }
  });

  app.get("/api/artisan/profile", requireAuth, async (req, res) => {
    try {
      const profile = await storage.getArtisanProfile(req.session.userId);
      res.json(profile);
    } catch (error: any) {
      console.error("Get artisan profile error:", error);
      res.status(500).json({ message: "Failed to get artisan profile" });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      console.error("Get categories error:", error);
      res.status(500).json({ message: "Failed to get categories" });
    }
  });

  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const { category, artisan, search, minPrice, maxPrice, featured } = req.query;
      
      const filters: any = {};
      if (category) filters.category = category as string;
      if (artisan) filters.artisan = artisan as string;
      if (search) filters.search = search as string;
      if (minPrice) filters.minPrice = Number(minPrice);
      if (maxPrice) filters.maxPrice = Number(maxPrice);
      if (featured) filters.featured = featured === 'true';

      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (error: any) {
      console.error("Get products error:", error);
      res.status(500).json({ message: "Failed to get products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Increment view count
      await storage.incrementProductViews(req.params.id);

      res.json(product);
    } catch (error: any) {
      console.error("Get product error:", error);
      res.status(500).json({ message: "Failed to get product" });
    }
  });

  app.post("/api/products", requireArtisan, upload.array('images', 8), async (req, res) => {
    try {
      const productData = insertProductSchema.parse({
        ...req.body,
        artisanId: req.artisan.id,
        price: req.body.price ? parseFloat(req.body.price) : undefined,
        originalPrice: req.body.originalPrice ? parseFloat(req.body.originalPrice) : undefined,
        images: req.body.images ? JSON.parse(req.body.images) : [],
      });

      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      console.error("Create product error:", error);
      res.status(400).json({ message: error.message || "Failed to create product" });
    }
  });

  app.put("/api/products/:id", requireArtisan, async (req, res) => {
    try {
      // Verify product belongs to artisan
      const product = await storage.getProductById(req.params.id);
      if (!product || product.artisanId !== req.artisan.id) {
        return res.status(404).json({ message: "Product not found" });
      }

      const updates = {
        ...req.body,
        price: req.body.price ? parseFloat(req.body.price) : undefined,
        originalPrice: req.body.originalPrice ? parseFloat(req.body.originalPrice) : undefined,
      };

      const updatedProduct = await storage.updateProduct(req.params.id, updates);
      res.json(updatedProduct);
    } catch (error: any) {
      console.error("Update product error:", error);
      res.status(400).json({ message: error.message || "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", requireArtisan, async (req, res) => {
    try {
      // Verify product belongs to artisan
      const product = await storage.getProductById(req.params.id);
      if (!product || product.artisanId !== req.artisan.id) {
        return res.status(404).json({ message: "Product not found" });
      }

      await storage.deleteProduct(req.params.id);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      console.error("Delete product error:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // AI-powered product description generation
  app.post("/api/products/generate-description", requireArtisan, async (req, res) => {
    try {
      const { productName, category, materials, craftStory, techniques } = req.body;
      
      const description = await generateProductDescription({
        productName,
        category,
        materials,
        craftStory,
        techniques,
        artisanName: `${req.user.firstName} ${req.user.lastName}`,
        region: req.artisan.state,
      });

      res.json(description);
    } catch (error: any) {
      console.error("Generate description error:", error);
      res.status(500).json({ message: "Failed to generate description" });
    }
  });

  // Cart routes
  app.get("/api/cart", requireAuth, async (req, res) => {
    try {
      const cartItems = await storage.getCartItems(req.session.userId);
      res.json(cartItems);
    } catch (error: any) {
      console.error("Get cart error:", error);
      res.status(500).json({ message: "Failed to get cart items" });
    }
  });

  app.post("/api/cart", requireAuth, async (req, res) => {
    try {
      const cartItemData = insertCartItemSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const cartItem = await storage.addToCart(cartItemData);
      res.json(cartItem);
    } catch (error: any) {
      console.error("Add to cart error:", error);
      res.status(400).json({ message: error.message || "Failed to add to cart" });
    }
  });

  app.put("/api/cart/:id", requireAuth, async (req, res) => {
    try {
      const { quantity } = req.body;
      const cartItem = await storage.updateCartItem(req.params.id, quantity);
      res.json(cartItem);
    } catch (error: any) {
      console.error("Update cart item error:", error);
      res.status(400).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", requireAuth, async (req, res) => {
    try {
      await storage.removeFromCart(req.params.id);
      res.json({ message: "Item removed from cart" });
    } catch (error: any) {
      console.error("Remove from cart error:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  // Payment routes
  app.post("/api/create-payment-intent", requireAuth, async (req, res) => {
    try {
      const { amount, currency = "inr" } = req.body;
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to paise
        currency,
        metadata: {
          userId: req.session.userId,
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Create payment intent error:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Order routes
  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const orderData = insertOrderSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const order = await storage.createOrder(orderData);

      // Get cart items and create order items
      const cartItems = await storage.getCartItems(req.session.userId);
      
      const orderItemsData = cartItems.map(item => ({
        orderId: order.id,
        productId: item.productId,
        artisanId: item.product.artisanId,
        quantity: item.quantity,
        price: item.product.price,
      }));

      await storage.createOrderItems(orderItemsData);

      // Clear cart
      await storage.clearCart(req.session.userId);

      res.json(order);
    } catch (error: any) {
      console.error("Create order error:", error);
      res.status(400).json({ message: error.message || "Failed to create order" });
    }
  });

  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const orders = await storage.getUserOrders(req.session.userId);
      res.json(orders);
    } catch (error: any) {
      console.error("Get orders error:", error);
      res.status(500).json({ message: "Failed to get orders" });
    }
  });

  app.get("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order || order.userId !== req.session.userId) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(order);
    } catch (error: any) {
      console.error("Get order error:", error);
      res.status(500).json({ message: "Failed to get order" });
    }
  });

  // Artisan dashboard routes
  app.get("/api/artisan/orders", requireArtisan, async (req, res) => {
    try {
      const orders = await storage.getArtisanOrders(req.artisan.id);
      res.json(orders);
    } catch (error: any) {
      console.error("Get artisan orders error:", error);
      res.status(500).json({ message: "Failed to get artisan orders" });
    }
  });

  app.get("/api/artisan/stats", requireArtisan, async (req, res) => {
    try {
      const stats = await storage.getArtisanStats(req.artisan.id);
      res.json(stats);
    } catch (error: any) {
      console.error("Get artisan stats error:", error);
      res.status(500).json({ message: "Failed to get artisan stats" });
    }
  });

  // Review routes
  app.post("/api/reviews", requireAuth, async (req, res) => {
    try {
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error: any) {
      console.error("Create review error:", error);
      res.status(400).json({ message: error.message || "Failed to create review" });
    }
  });

  app.get("/api/products/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getProductReviews(req.params.id);
      res.json(reviews);
    } catch (error: any) {
      console.error("Get product reviews error:", error);
      res.status(500).json({ message: "Failed to get product reviews" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
