import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/hooks/use-cart";
import { productApi } from "@/lib/api";
import { 
  Star, 
  Heart, 
  Share2, 
  ChevronLeft, 
  Plus, 
  Minus, 
  ShoppingCart,
  Truck,
  Shield,
  RotateCcw,
  Award
} from "lucide-react";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ["/api/products", params?.id],
    queryFn: () => productApi.getById(params!.id),
    enabled: !!params?.id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["/api/products", params?.id, "reviews"],
    queryFn: () => productApi.getReviews(params!.id),
    enabled: !!params?.id,
  });

  const handleAddToCart = () => {
    if (product) {
      addItem({ productId: product.id, quantity });
    }
  };

  const updateQuantity = (change: number) => {
    setQuantity(Math.max(1, quantity + change));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-6 bg-muted rounded w-96 mb-6"></div>
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="space-y-4">
                <div className="aspect-square bg-muted rounded-xl"></div>
                <div className="grid grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="aspect-square bg-muted rounded-lg"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="h-8 bg-muted rounded w-3/4"></div>
                <div className="h-6 bg-muted rounded w-1/2"></div>
                <div className="h-24 bg-muted rounded"></div>
                <div className="h-12 bg-muted rounded w-1/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Product not found</h1>
          <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist.</p>
          <Link href="/marketplace">
            <Button>Back to Marketplace</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6" data-testid="breadcrumb">
          <Link href="/marketplace" className="hover:text-foreground transition-colors">
            Marketplace
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 mb-12">
          {/* Product Images */}
          <div className="space-y-4" data-testid="product-images">
            {/* Main Image */}
            <div className="aspect-square rounded-xl overflow-hidden bg-muted">
              <img
                src={product.images[selectedImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="main-product-image"
              />
            </div>
            
            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index ? 'border-primary' : 'border-border'
                    }`}
                    data-testid={`thumbnail-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="space-y-6" data-testid="product-info">
            {/* Product Header */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="secondary" data-testid="product-category">
                  {product.category?.name}
                </Badge>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    data-testid="wishlist-button"
                  >
                    <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button variant="ghost" size="sm" data-testid="share-button">
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
              
              <h1 className="font-serif text-4xl font-bold text-foreground mb-4" data-testid="product-title">
                {product.name}
              </h1>
              
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(product.rating) 
                          ? 'fill-yellow-400 text-yellow-400' 
                          : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-foreground font-medium" data-testid="product-rating">
                    {product.rating}
                  </span>
                  <span className="ml-1 text-muted-foreground">
                    ({product.totalReviews} reviews)
                  </span>
                </div>
              </div>

              <p className="text-lg text-muted-foreground leading-relaxed" data-testid="product-description">
                {product.description}
              </p>
            </div>

            {/* Pricing */}
            <div className="border-t border-border pt-6">
              <div className="flex items-center space-x-4 mb-6">
                <span className="text-3xl font-bold text-foreground" data-testid="product-price">
                  ₹{product.price.toLocaleString()}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ₹{product.originalPrice.toLocaleString()}
                    </span>
                    <Badge variant="destructive">
                      {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                    </Badge>
                  </>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Quantity</label>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(-1)}
                      disabled={quantity <= 1}
                      data-testid="decrease-quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="text-lg font-medium w-16 text-center" data-testid="quantity-display">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(1)}
                      data-testid="increase-quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 mb-8">
                <Button 
                  className="flex-1" 
                  onClick={handleAddToCart}
                  data-testid="add-to-cart-button"
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
                <Button variant="secondary" className="flex-1" data-testid="buy-now-button">
                  Buy Now
                </Button>
              </div>

              {/* Product Features */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  <span>Free shipping above ₹2,000</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span>Secure payments</span>
                </div>
                <div className="flex items-center space-x-2">
                  <RotateCcw className="h-4 w-4 text-muted-foreground" />
                  <span>7-day return policy</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <span>Authentic handmade</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Artisan Information */}
        {product.artisan && (
          <Card className="mb-12" data-testid="artisan-info">
            <CardContent className="p-8">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Meet the Artisan</h2>
              <div className="grid md:grid-cols-3 gap-8 items-center">
                <div className="md:col-span-2">
                  <div className="flex items-start space-x-6">
                    <img
                      src={product.artisan.profileImage || "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=100&h=100&fit=crop&crop=face"}
                      alt={`${product.artisan.user.firstName} ${product.artisan.user.lastName}`}
                      className="w-20 h-20 rounded-full object-cover"
                      data-testid="artisan-image"
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="artisan-name">
                        {product.artisan.user.firstName} {product.artisan.user.lastName}
                      </h3>
                      <p className="text-muted-foreground mb-4" data-testid="artisan-location">
                        {product.artisan.craftSpecialty} • {product.artisan.state}
                      </p>
                      <p className="text-muted-foreground leading-relaxed" data-testid="artisan-bio">
                        {product.artisan.bio || `With ${product.artisan.experienceYears || 'many'} years of experience, ${product.artisan.user.firstName} continues the traditional art of ${product.artisan.craftSpecialty}, creating pieces that honor cultural heritage.`}
                      </p>
                    </div>
                  </div>
                </div>
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary" data-testid="artisan-experience">
                        {product.artisan.experienceYears || 15}+ years
                      </div>
                      <div className="text-sm text-muted-foreground">Experience</div>
                    </div>
                    <Separator />
                    <div className="text-center">
                      <div className="text-2xl font-bold text-secondary">
                        {product.artisan.rating}★
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Rating ({product.artisan.totalReviews} reviews)
                      </div>
                    </div>
                    <Button variant="outline" className="w-full" data-testid="view-artisan-profile">
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Product Details Tabs */}
        <Tabs defaultValue="details" className="mb-12" data-testid="product-tabs">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="story">Craft Story</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="details" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Product Specifications</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    {product.materials && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Materials:</span>
                        <span className="text-foreground">{product.materials}</span>
                      </div>
                    )}
                    {product.dimensions && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Dimensions:</span>
                        <span className="text-foreground">{product.dimensions}</span>
                      </div>
                    )}
                    {product.colors && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Colors:</span>
                        <span className="text-foreground">{product.colors}</span>
                      </div>
                    )}
                    {product.occasion && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Occasion:</span>
                        <span className="text-foreground">{product.occasion}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {product.productionTime && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Production Time:</span>
                        <span className="text-foreground">{product.productionTime}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category:</span>
                      <span className="text-foreground">{product.category?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Availability:</span>
                      <span className="text-green-600">In Stock</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="story" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">The Craft Story</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {product.craftStory || product.description}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="reviews" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Customer Reviews</h3>
                {reviews.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No reviews yet. Be the first to review this product!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-border pb-4 last:border-b-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{review.user?.firstName} {review.user?.lastName}</span>
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating 
                                      ? 'fill-yellow-400 text-yellow-400' 
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-muted-foreground">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
