import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useLocation } from "wouter";

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Cart({ isOpen, onClose }: CartProps) {
  const [, setLocation] = useLocation();
  const { cartItems, totalAmount, updateItem, removeItem } = useCart();
  const { isAuthenticated } = useAuth();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      // Close cart and show auth modal
      onClose();
      // TODO: Open auth modal
      return;
    }

    onClose();
    setLocation("/checkout");
  };

  const updateQuantity = (itemId: string, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity <= 0) {
      removeItem(itemId);
    } else {
      updateItem({ id: itemId, quantity: newQuantity });
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg" data-testid="cart-sheet">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span>Shopping Cart</span>
            {cartItems.length > 0 && (
              <Badge variant="secondary" data-testid="cart-items-count">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-6">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">Your cart is empty</h3>
              <p className="text-muted-foreground mb-6">
                Discover amazing crafts from talented artisans
              </p>
              <Button onClick={() => { onClose(); setLocation("/marketplace"); }} data-testid="browse-products">
                Browse Products
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex space-x-4" data-testid={`cart-item-${item.id}`}>
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                    <img
                      src={item.product?.images[0] || "/placeholder.jpg"}
                      alt={item.product?.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-foreground line-clamp-2">
                      {item.product?.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      by {item.product?.artisan?.user?.firstName} {item.product?.artisan?.user?.lastName}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-medium text-foreground">
                        ₹{item.product?.price?.toLocaleString()}
                      </span>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => updateQuantity(item.id, item.quantity, -1)}
                          data-testid={`decrease-quantity-${item.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-sm font-medium w-8 text-center" data-testid={`quantity-${item.id}`}>
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => updateQuantity(item.id, item.quantity, 1)}
                          data-testid={`increase-quantity-${item.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removeItem(item.id)}
                    data-testid={`remove-item-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Summary */}
        {cartItems.length > 0 && (
          <div className="border-t border-border pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-medium text-foreground">Total</span>
              <span className="text-lg font-bold text-foreground" data-testid="cart-total">
                ₹{totalAmount.toLocaleString()}
              </span>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Button 
                className="w-full" 
                onClick={handleCheckout}
                data-testid="checkout-button"
              >
                {isAuthenticated ? 'Proceed to Checkout' : 'Sign in to Checkout'}
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={() => { onClose(); setLocation("/marketplace"); }}
                data-testid="continue-shopping"
              >
                Continue Shopping
              </Button>
            </div>

            <div className="text-xs text-muted-foreground text-center">
              <p>Free shipping on orders above ₹2,000</p>
              <p>Secure payment with 256-bit SSL encryption</p>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
