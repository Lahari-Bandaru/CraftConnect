import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import AuthModal from "@/components/ui/auth-modal";
import Cart from "@/components/ui/cart";
import { Search, ShoppingCart, User, Menu } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'artisan'>('login');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();

  const openAuthModal = (mode: 'login' | 'register' | 'artisan') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to marketplace with search query
      window.location.href = `/marketplace?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <>
      <nav className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-card/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Main Navigation */}
            <div className="flex items-center space-x-8">
              <Link href="/" data-testid="logo-link">
                <span className="font-serif text-2xl font-bold text-primary hover:text-primary/80 transition-colors">
                  CraftConnect AI
                </span>
              </Link>
              
              <div className="hidden md:flex space-x-6">
                <Link href="/marketplace" data-testid="nav-marketplace">
                  <span className={`text-sm font-medium transition-colors hover:text-foreground ${
                    location === '/marketplace' ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    Marketplace
                  </span>
                </Link>
                <Link href="/categories" data-testid="nav-categories">
                  <span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Categories
                  </span>
                </Link>
                <Link href="/artisans" data-testid="nav-artisans">
                  <span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Artisans
                  </span>
                </Link>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <form onSubmit={handleSearch} className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search for crafts, artisans..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4"
                  data-testid="search-input"
                />
              </form>
            </div>

            {/* Right Side Navigation */}
            <div className="flex items-center space-x-4">
              {/* Cart */}
              <Button
                variant="ghost"
                size="sm"
                className="relative"
                onClick={() => setIsCartOpen(true)}
                data-testid="cart-button"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge 
                    variant="default" 
                    className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    data-testid="cart-count"
                  >
                    {totalItems}
                  </Badge>
                )}
              </Button>

              {/* Authentication */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" data-testid="user-menu">
                      <User className="h-5 w-5 mr-2" />
                      <span className="hidden sm:inline">
                        {user?.firstName}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link href="/profile" data-testid="nav-profile">Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders" data-testid="nav-orders">My Orders</Link>
                    </DropdownMenuItem>
                    {user?.role === 'artisan' && (
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard" data-testid="nav-dashboard">Dashboard</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => logout()} data-testid="logout-button">
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => openAuthModal('login')}
                    data-testid="login-button"
                  >
                    Login
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => openAuthModal('register')}
                    data-testid="signup-button"
                  >
                    Sign Up
                  </Button>
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => openAuthModal('artisan')}
                    data-testid="join-artisan-button"
                  >
                    Join as Artisan
                  </Button>
                </div>
              )}

              {/* Mobile menu */}
              <Button variant="ghost" size="sm" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authMode}
        onModeChange={setAuthMode}
      />

      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </>
  );
}
