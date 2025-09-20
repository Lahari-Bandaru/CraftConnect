import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Heart, Eye } from "lucide-react";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
  viewMode?: 'grid' | 'list';
}

export default function ProductCard({ product, onAddToCart, viewMode = 'grid' }: ProductCardProps) {
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart();
  };

  if (viewMode === 'list') {
    return (
      <Link href={`/product/${product.id}`}>
        <Card className="craft-card cursor-pointer hover:shadow-lg transition-all duration-300" data-testid={`product-card-${product.id}`}>
          <CardContent className="p-6">
            <div className="flex space-x-6">
              {/* Product Image */}
              <div className="flex-shrink-0">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-32 h-32 rounded-lg object-cover"
                />
              </div>

              {/* Product Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-xs">
                      {product.category?.name}
                    </Badge>
                    {product.isFeatured && (
                      <Badge variant="default" className="text-xs">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center text-yellow-500">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm ml-1 text-foreground">{product.rating}</span>
                  </div>
                </div>
                
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2 line-clamp-2">
                  {product.name}
                </h3>
                
                <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                  {product.shortDescription || product.description}
                </p>
                
                <div className="flex items-center text-xs text-muted-foreground mb-3 space-x-4">
                  <span>
                    by {product.artisan?.user?.firstName} {product.artisan?.user?.lastName}
                  </span>
                  <span className="flex items-center">
                    <Eye className="h-3 w-3 mr-1" />
                    {product.views}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-foreground">
                      ₹{product.price.toLocaleString()}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-sm text-muted-foreground line-through">
                        ₹{product.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <Button 
                    onClick={handleAddToCart}
                    size="sm"
                    data-testid={`add-to-cart-${product.id}`}
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="craft-card cursor-pointer hover:shadow-lg transition-all duration-300 group" data-testid={`product-card-${product.id}`}>
        <div className="relative overflow-hidden rounded-t-xl">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Overlay Badges */}
          <div className="absolute top-3 left-3 flex flex-col space-y-2">
            {product.isFeatured && (
              <Badge variant="default" className="bg-accent text-accent-foreground">
                Featured
              </Badge>
            )}
            {product.originalPrice && product.originalPrice > product.price && (
              <Badge variant="destructive">
                {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-3 right-3 p-2 bg-card/80 hover:bg-card rounded-full"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // TODO: Implement wishlist functionality
            }}
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
        
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary" className="text-xs">
              {product.category?.name}
            </Badge>
            <div className="flex items-center text-yellow-500">
              <Star className="h-4 w-4 fill-current" />
              <span className="text-sm ml-1 text-foreground">{product.rating}</span>
            </div>
          </div>
          
          <h3 className="font-serif text-lg font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
            {product.shortDescription || product.description}
          </p>
          
          <div className="flex items-center text-xs text-muted-foreground mb-3 space-x-3">
            <span>
              by {product.artisan?.user?.firstName} {product.artisan?.user?.lastName}
            </span>
            <span className="flex items-center">
              <Eye className="h-3 w-3 mr-1" />
              {product.views}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-foreground">
                ₹{product.price.toLocaleString()}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  ₹{product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <Button 
              onClick={handleAddToCart}
              size="sm"
              data-testid={`add-to-cart-${product.id}`}
            >
              Add to Cart
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
