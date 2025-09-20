import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { artisanApi, productApi } from "@/lib/api";
import ProductUpload from "@/components/ui/product-upload";
import { 
  Plus, 
  Package, 
  DollarSign, 
  ShoppingBag, 
  Star,
  Eye,
  Edit,
  Trash2,
  TrendingUp,
  Users,
  Calendar
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Fetch artisan data
  const { data: artisanProfile } = useQuery({
    queryKey: ["/api/artisan/profile"],
    queryFn: artisanApi.getProfile,
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/artisan/stats"],
    queryFn: artisanApi.getStats,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["/api/artisan/orders"],
    queryFn: artisanApi.getOrders,
  });

  const { data: products = [] } = useQuery({
    queryKey: ["/api/products", { artisan: artisanProfile?.id }],
    queryFn: () => artisanProfile ? productApi.getAll({ artisan: artisanProfile.id }) : [],
    enabled: !!artisanProfile?.id,
  });

  if (!user || user.role !== 'artisan') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Access Denied</h1>
          <p className="text-muted-foreground">This page is only accessible to artisans.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-4xl font-bold text-foreground mb-2" data-testid="dashboard-title">
              Artisan Dashboard
            </h1>
            <p className="text-xl text-muted-foreground">
              Welcome back, {user.firstName}!
            </p>
          </div>
          <Button 
            onClick={() => setIsUploadModalOpen(true)}
            data-testid="add-product-button"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add New Product
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="stats-products">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Products</p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.totalProducts || products.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Package className="h-6 w-6 text-primary" />
                </div>
              </div>
              <p className="text-sm text-secondary mt-2">
                +{products.filter(p => new Date(p.createdAt!) > new Date(Date.now() - 30*24*60*60*1000)).length} this month
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stats-revenue">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold text-foreground">
                    ₹{(stats?.totalRevenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-secondary" />
                </div>
              </div>
              <p className="text-sm text-secondary mt-2">+12% from last month</p>
            </CardContent>
          </Card>

          <Card data-testid="stats-orders">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.totalOrders || orders.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-accent" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {orders.filter(o => o.order.status === 'pending').length} pending
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stats-rating">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.averageRating?.toFixed(1) || artisanProfile?.rating || '4.8'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Star className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                from {artisanProfile?.totalReviews || 0} reviews
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="products" className="space-y-6" data-testid="dashboard-tabs">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="products">My Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-foreground">My Products</h2>
              <Button 
                onClick={() => setIsUploadModalOpen(true)}
                variant="outline"
                data-testid="add-product-tab-button"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </div>

            {products.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No products yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Start by adding your first craft to the marketplace.
                  </p>
                  <Button onClick={() => setIsUploadModalOpen(true)}>
                    Add Your First Product
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <Card key={product.id} data-testid={`product-item-${product.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-6">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-20 h-20 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-semibold text-foreground">
                              {product.name}
                            </h3>
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="sm" data-testid={`edit-product-${product.id}`}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" data-testid={`delete-product-${product.id}`}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span className="flex items-center">
                              <Eye className="h-4 w-4 mr-1" />
                              {product.views} views
                            </span>
                            <Badge variant={product.isActive ? "default" : "secondary"}>
                              {product.isActive ? "Active" : "Inactive"}
                            </Badge>
                            <span className="font-semibold text-foreground">
                              ₹{product.price.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-semibold text-foreground">Recent Orders</h2>
            
            {orders.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No orders yet</h3>
                  <p className="text-muted-foreground">
                    Orders will appear here once customers start purchasing your products.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.slice(0, 10).map((orderItem) => (
                  <Card key={orderItem.id} data-testid={`order-item-${orderItem.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <img
                            src={orderItem.product.images[0]}
                            alt={orderItem.product.name}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                          <div>
                            <h4 className="font-medium text-foreground">
                              {orderItem.product.name}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              Quantity: {orderItem.quantity}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Order Date: {new Date(orderItem.order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-foreground">
                            ₹{(orderItem.price * orderItem.quantity).toLocaleString()}
                          </p>
                          <Badge 
                            variant={
                              orderItem.order.status === 'delivered' ? 'default' :
                              orderItem.order.status === 'shipped' ? 'secondary' :
                              orderItem.order.status === 'confirmed' ? 'outline' : 'destructive'
                            }
                          >
                            {orderItem.order.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-2xl font-semibold text-foreground">Analytics</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Sales Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Calendar className="h-8 w-8 mx-auto mb-2" />
                      <p>Sales chart will be implemented with a charting library</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Top Products
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {products.slice(0, 5).map((product, index) => (
                      <div key={product.id} className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium text-muted-foreground">
                            #{index + 1}
                          </span>
                          <span className="text-sm font-medium text-foreground">
                            {product.name}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {product.views} views
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-semibold text-foreground">Artisan Profile</h2>
            
            <Card data-testid="artisan-profile-card">
              <CardContent className="p-6">
                <div className="flex items-start space-x-6">
                  <img
                    src={artisanProfile?.profileImage || "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=100&h=100&fit=crop&crop=face"}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {user.firstName} {user.lastName}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {artisanProfile?.craftSpecialty} • {artisanProfile?.state}
                    </p>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Experience:</span>
                        <span className="ml-2 text-foreground">
                          {artisanProfile?.experienceYears || 'Not specified'} years
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Email:</span>
                        <span className="ml-2 text-foreground">{user.email}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Phone:</span>
                        <span className="ml-2 text-foreground">{user.phone || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">City:</span>
                        <span className="ml-2 text-foreground">
                          {artisanProfile?.city || 'Not specified'}
                        </span>
                      </div>
                    </div>
                    {artisanProfile?.bio && (
                      <div className="mt-4">
                        <p className="text-sm text-muted-foreground">
                          <strong>About:</strong> {artisanProfile.bio}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-border">
                  <Button variant="outline" data-testid="edit-profile-button">
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Product Upload Modal */}
        <ProductUpload
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onSuccess={() => {
            setIsUploadModalOpen(false);
            // Refresh products list
            window.location.reload();
          }}
        />
      </div>
    </div>
  );
}
