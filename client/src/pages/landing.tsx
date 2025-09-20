import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { productApi, categoryApi } from "@/lib/api";
import ProductCard from "@/components/ui/product-card";
import { ArrowRight, Palette, Globe, TrendingUp, Users } from "lucide-react";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const { data: featuredProducts = [], isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products", { featured: true }],
    queryFn: () => productApi.getAll({ featured: true }),
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: categoryApi.getAll,
  });

  const handleAddToCart = (productId: string) => {
    addItem({ productId, quantity: 1 });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-background to-muted hero-pattern py-24" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="font-serif text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                  Preserving Heritage,
                  <span className="text-primary"> Empowering Artisans</span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Discover authentic Indian crafts directly from skilled artisans. Every piece tells a story, every purchase supports a tradition.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/marketplace">
                  <Button size="lg" className="w-full sm:w-auto" data-testid="explore-crafts-button">
                    Explore Crafts
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Button variant="outline" size="lg" className="w-full sm:w-auto" data-testid="join-artisan-button">
                    Join as Artisan
                  </Button>
                )}
              </div>
              <div className="flex items-center space-x-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="stats-artisans">500+</div>
                  <div className="text-sm text-muted-foreground">Artisans</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="stats-crafts">5,000+</div>
                  <div className="text-sm text-muted-foreground">Crafts</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="stats-states">25+</div>
                  <div className="text-sm text-muted-foreground">States</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Indian artisan crafting pottery" 
                className="rounded-xl shadow-2xl w-full"
                data-testid="hero-image"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Empowering Artisans with AI</h2>
            <p className="text-xl text-muted-foreground">Our platform combines traditional craftsmanship with cutting-edge technology</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="craft-card" data-testid="feature-storytelling">
              <CardContent className="p-8 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <Palette className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">AI Storytelling</h3>
                <p className="text-muted-foreground">Automatically generate compelling product descriptions and cultural stories that connect with buyers emotionally.</p>
              </CardContent>
            </Card>

            <Card className="craft-card" data-testid="feature-reach">
              <CardContent className="p-8 text-center">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <Globe className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Global Reach</h3>
                <p className="text-muted-foreground">Connect local artisans with buyers worldwide, expanding markets beyond geographical boundaries.</p>
              </CardContent>
            </Card>

            <Card className="craft-card" data-testid="feature-insights">
              <CardContent className="p-8 text-center">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Market Intelligence</h3>
                <p className="text-muted-foreground">Get AI-powered insights on pricing, demand trends, and seasonal patterns to maximize sales potential.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20" data-testid="categories-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Explore by Craft Tradition</h2>
            <p className="text-xl text-muted-foreground">Discover the rich diversity of Indian craftsmanship</p>
          </div>
          
          {categoriesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse" data-testid={`category-skeleton-${i}`}>
                  <div className="h-48 bg-muted rounded-t-xl"></div>
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No categories available at the moment.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {categories.slice(0, 4).map((category) => (
                <Link key={category.id} href={`/marketplace?category=${category.id}`}>
                  <Card className="craft-card cursor-pointer" data-testid={`category-card-${category.id}`}>
                    <div className="h-48 overflow-hidden rounded-t-xl">
                      <img 
                        src={category.image || `https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop`}
                        alt={category.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-6 text-center">
                      <h3 className="font-serif text-xl font-semibold text-foreground mb-2">{category.name}</h3>
                      <p className="text-muted-foreground mb-4">{category.description}</p>
                      <Badge variant="secondary">Explore</Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-muted/30" data-testid="featured-products-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Featured Crafts</h2>
              <p className="text-xl text-muted-foreground">Handpicked treasures from master artisans</p>
            </div>
            <Link href="/marketplace">
              <Button variant="outline" data-testid="view-all-products">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          {productsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse" data-testid={`product-skeleton-${i}`}>
                  <div className="h-64 bg-muted rounded-t-xl"></div>
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-6 bg-muted rounded w-1/3"></div>
                      <div className="h-10 bg-muted rounded w-24"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Palette className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No featured products available at the moment.</p>
              <p className="text-sm text-muted-foreground mt-2">Check back soon for amazing crafts from talented artisans.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.slice(0, 6).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={() => handleAddToCart(product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary/5" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-4xl font-bold text-foreground mb-4">
            Join Our Community of Artisans
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Share your craft with the world and connect with buyers who appreciate authentic, handmade creations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated && (
              <>
                <Button size="lg" data-testid="get-started-button">
                  Get Started as Artisan
                </Button>
                <Button variant="outline" size="lg" data-testid="learn-more-button">
                  Learn More
                </Button>
              </>
            )}
            {isAuthenticated && (
              <Link href="/marketplace">
                <Button size="lg" data-testid="browse-marketplace-button">
                  Browse Marketplace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
