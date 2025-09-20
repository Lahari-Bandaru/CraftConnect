import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { productApi, categoryApi } from "@/lib/api";
import ProductCard from "@/components/ui/product-card";
import { Search, Filter, Grid, List, SlidersHorizontal } from "lucide-react";

export default function Marketplace() {
  const [location] = useLocation();
  const { addItem } = useCart();
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Extract filters from URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchQuery(params.get('search') || '');
    setSelectedCategory(params.get('category') || '');
  }, [location]);

  // Build filters object for API call
  const filters = {
    ...(searchQuery && { search: searchQuery }),
    ...(selectedCategory && selectedCategory !== 'all' && { category: selectedCategory }),
    ...(priceRange && priceRange !== 'all' && (() => {
      switch (priceRange) {
        case 'under-1000': return { maxPrice: 1000 };
        case '1000-5000': return { minPrice: 1000, maxPrice: 5000 };
        case '5000-15000': return { minPrice: 5000, maxPrice: 15000 };
        case 'above-15000': return { minPrice: 15000 };
        default: return {};
      }
    })()),
  };

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products", filters],
    queryFn: () => productApi.getAll(filters),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: categoryApi.getAll,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL with search params
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategory) params.set('category', selectedCategory);
    window.history.pushState({}, '', `/marketplace?${params.toString()}`);
  };

  const handleAddToCart = (productId: string) => {
    addItem({ productId, quantity: 1 });
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setPriceRange("");
    setSortBy("");
    window.history.pushState({}, '', '/marketplace');
  };

  const hasActiveFilters = searchQuery || selectedCategory || priceRange;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-4xl font-bold text-foreground mb-2" data-testid="marketplace-title">
            Craft Marketplace
          </h1>
          <p className="text-xl text-muted-foreground">
            Discover authentic handcrafted treasures from skilled artisans
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8" data-testid="filters-card">
          <CardContent className="p-6">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search for crafts, artisans, or regions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4"
                  data-testid="search-input"
                />
                <Button 
                  type="submit" 
                  className="absolute right-2 top-1/2 transform -translate-y-1/2"
                  size="sm"
                  data-testid="search-button"
                >
                  Search
                </Button>
              </div>
            </form>

            {/* Filter Controls */}
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger data-testid="category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Price Range</label>
                <Select value={priceRange} onValueChange={setPriceRange}>
                  <SelectTrigger data-testid="price-filter">
                    <SelectValue placeholder="All Prices" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="under-1000">Under ₹1,000</SelectItem>
                    <SelectItem value="1000-5000">₹1,000 - ₹5,000</SelectItem>
                    <SelectItem value="5000-15000">₹5,000 - ₹15,000</SelectItem>
                    <SelectItem value="above-15000">Above ₹15,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger data-testid="sort-filter">
                    <SelectValue placeholder="Featured" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">View</label>
                <div className="flex space-x-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="flex-1"
                    data-testid="grid-view-button"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="flex-1"
                    data-testid="list-view-button"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {hasActiveFilters && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-foreground">Active filters:</span>
                {searchQuery && (
                  <Badge variant="secondary" data-testid="search-filter-badge">
                    Search: {searchQuery}
                  </Badge>
                )}
                {selectedCategory && (
                  <Badge variant="secondary" data-testid="category-filter-badge">
                    Category: {categories.find(c => c.id === selectedCategory)?.name}
                  </Badge>
                )}
                {priceRange && (
                  <Badge variant="secondary" data-testid="price-filter-badge">
                    Price: {priceRange.replace('-', ' - ₹').replace('under', 'Under ₹').replace('above', 'Above ₹')}
                  </Badge>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFilters}
                  data-testid="clear-filters-button"
                >
                  Clear all
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-muted-foreground" data-testid="results-count">
              {productsLoading ? "Loading..." : `Showing ${products.length} products`}
            </p>
          </div>
        </div>

        {/* Products Grid/List */}
        {productsLoading ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {[...Array(8)].map((_, i) => (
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
        ) : products.length === 0 ? (
          <div className="text-center py-12" data-testid="no-products-message">
            <SlidersHorizontal className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No products found</h3>
            <p className="text-muted-foreground mb-6">
              {hasActiveFilters 
                ? "Try adjusting your filters to see more results." 
                : "No products are available at the moment."}
            </p>
            {hasActiveFilters && (
              <Button onClick={clearFilters} variant="outline" data-testid="clear-filters-cta">
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`} data-testid="products-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={() => handleAddToCart(product.id)}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}

        {/* Load More / Pagination could go here */}
        {products.length > 0 && (
          <div className="text-center mt-12">
            <p className="text-muted-foreground text-sm">
              Showing {products.length} of {products.length} products
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
