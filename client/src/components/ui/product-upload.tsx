import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { productApi, categoryApi } from "@/lib/api";
import { Upload, Loader2, Sparkles, X, ImageIcon } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  categoryId: z.string().min(1, "Category is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  shortDescription: z.string().optional(),
  price: z.number().min(1, "Price must be greater than 0"),
  originalPrice: z.number().optional(),
  images: z.array(z.string()).min(1, "At least one image is required"),
  materials: z.string().optional(),
  dimensions: z.string().optional(),
  colors: z.string().optional(),
  occasion: z.string().optional(),
  craftStory: z.string().optional(),
  productionTime: z.string().optional(),
  quantity: z.number().min(1, "Quantity must be at least 1"),
});

interface ProductUploadProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ProductUpload({ isOpen, onClose, onSuccess }: ProductUploadProps) {
  const [step, setStep] = useState(1);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [generatedDescription, setGeneratedDescription] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      categoryId: "",
      description: "",
      shortDescription: "",
      price: 0,
      originalPrice: undefined,
      images: [],
      materials: "",
      dimensions: "",
      colors: "",
      occasion: "",
      craftStory: "",
      productionTime: "",
      quantity: 1,
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: categoryApi.getAll,
  });

  const generateDescriptionMutation = useMutation({
    mutationFn: productApi.generateDescription,
    onSuccess: (data) => {
      setGeneratedDescription(data);
      form.setValue("description", data.fullDescription);
      form.setValue("shortDescription", data.shortDescription);
      form.setValue("craftStory", data.craftStory);
      
      toast({
        title: "Description generated!",
        description: "AI has created compelling descriptions for your product.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to generate description",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: productApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product uploaded successfully!",
        description: "Your product is now live on the marketplace.",
      });
      resetForm();
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    form.reset();
    setStep(1);
    setUploadedImages([]);
    setGeneratedDescription(null);
    onClose();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setUploadedImages((prev) => [...prev, imageUrl]);
        form.setValue("images", [...form.getValues("images"), imageUrl]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newImages = uploadedImages.filter((_, i) => i !== index);
    setUploadedImages(newImages);
    form.setValue("images", newImages);
  };

  const generateDescription = () => {
    const formData = form.getValues();
    const selectedCategory = categories.find(c => c.id === formData.categoryId);
    
    generateDescriptionMutation.mutate({
      productName: formData.name,
      category: selectedCategory?.name || "",
      materials: formData.materials,
      craftStory: formData.craftStory,
    });
  };

  const handleSubmit = (data: z.infer<typeof productSchema>) => {
    createProductMutation.mutate(data);
  };

  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetForm}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="product-upload-modal">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            Add New Product - Step {step} of 3
          </DialogTitle>
        </DialogHeader>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= stepNumber
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {stepNumber}
                </div>
                <span className={`ml-2 text-sm ${step >= stepNumber ? 'text-primary' : 'text-muted-foreground'}`}>
                  {stepNumber === 1 ? 'Images' : stepNumber === 2 ? 'Details' : 'Review'}
                </span>
                {stepNumber < 3 && <div className="w-16 h-0.5 bg-border ml-4"></div>}
              </div>
            ))}
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Step 1: Images */}
            {step === 1 && (
              <div className="space-y-6" data-testid="upload-step-1">
                <h3 className="text-xl font-semibold text-foreground">Upload Product Images</h3>
                
                {/* Image Upload Area */}
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors">
                  <div className="mx-auto w-16 h-16 bg-muted rounded-lg flex items-center justify-center mb-4">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h4 className="text-lg font-medium text-foreground mb-2">Upload Product Images</h4>
                  <p className="text-muted-foreground mb-4">
                    Drag and drop images or click to browse. Maximum 8 images, 10MB each.
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                    data-testid="image-upload-input"
                  />
                  <label htmlFor="image-upload">
                    <Button type="button" asChild>
                      <span>Choose Images</span>
                    </Button>
                  </label>
                </div>

                {/* Uploaded Images Preview */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {uploadedImages.map((image, index) => (
                      <div key={index} className="relative group" data-testid={`uploaded-image-${index}`}>
                        <img
                          src={image}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-6 w-6"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        {index === 0 && (
                          <Badge className="absolute bottom-1 left-1 text-xs">Main</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={uploadedImages.length === 0}
                    data-testid="next-to-details"
                  >
                    Next: Product Details
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Product Details */}
            {step === 2 && (
              <div className="space-y-6" data-testid="upload-step-2">
                <h3 className="text-xl font-semibold text-foreground">Product Information</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Kanchipuram Silk Saree" {...field} data-testid="product-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="product-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (₹) *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="15000"
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                                data-testid="product-price"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="originalPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Original Price (₹)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="20000"
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                                data-testid="product-original-price"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity Available</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid="product-quantity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="materials"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Materials Used</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Pure Silk, Gold Zari" {...field} data-testid="product-materials" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dimensions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dimensions</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 6 yards length" {...field} data-testid="product-dimensions" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="colors"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Colors</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Red, Gold, Maroon" {...field} data-testid="product-colors" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="occasion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Occasion</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="product-occasion">
                                <SelectValue placeholder="Select occasion (Optional)" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="wedding">Wedding</SelectItem>
                              <SelectItem value="festival">Festival</SelectItem>
                              <SelectItem value="daily">Daily Wear</SelectItem>
                              <SelectItem value="celebration">Celebration</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* AI Description Generation */}
                <Card className="bg-secondary/5 border-secondary/20">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-3">
                      <Sparkles className="h-5 w-5 text-secondary mt-1" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground mb-2">AI-Powered Description</h4>
                        <p className="text-sm text-muted-foreground mb-4">
                          Let our AI create compelling descriptions for your product
                        </p>
                        
                        <FormField
                          control={form.control}
                          name="craftStory"
                          render={({ field }) => (
                            <FormItem className="mb-4">
                              <FormLabel>Tell us about your craft</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Describe your craft techniques, heritage, and what makes it special..."
                                  {...field}
                                  data-testid="craft-story-input"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <Button
                          type="button"
                          onClick={generateDescription}
                          disabled={generateDescriptionMutation.isPending || !form.watch("name")}
                          data-testid="generate-description-button"
                        >
                          {generateDescriptionMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Sparkles className="mr-2 h-4 w-4" />
                              Generate Description
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Generated Description Preview */}
                {generatedDescription && (
                  <Card className="bg-accent/5 border-accent/20">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-foreground mb-3">Generated Descriptions</h4>
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Description</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={4} data-testid="generated-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="shortDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Short Description</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="generated-short-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep} data-testid="back-to-images">
                    Previous
                  </Button>
                  <Button type="button" onClick={nextStep} data-testid="next-to-review">
                    Next: Review
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Publish */}
            {step === 3 && (
              <div className="space-y-6" data-testid="upload-step-3">
                <h3 className="text-xl font-semibold text-foreground">Review & Publish</h3>
                
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Product Preview */}
                  <div>
                    <h4 className="font-semibold text-foreground mb-4">Product Preview</h4>
                    <Card>
                      <CardContent className="p-4">
                        {uploadedImages.length > 0 && (
                          <img
                            src={uploadedImages[0]}
                            alt="Product preview"
                            className="w-full h-48 object-cover rounded-lg mb-4"
                          />
                        )}
                        <h5 className="font-semibold text-foreground text-lg mb-1">
                          {form.watch("name") || "Product Name"}
                        </h5>
                        <p className="text-primary font-bold text-xl mb-2">
                          ₹{form.watch("price")?.toLocaleString() || "0"}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {form.watch("shortDescription") || form.watch("description") || "Product description will appear here"}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Product Details Summary */}
                  <div>
                    <h4 className="font-semibold text-foreground mb-4">Product Details</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category:</span>
                        <span className="text-foreground">
                          {categories.find(c => c.id === form.watch("categoryId"))?.name || "Not selected"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Materials:</span>
                        <span className="text-foreground">{form.watch("materials") || "Not specified"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quantity:</span>
                        <span className="text-foreground">{form.watch("quantity")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Images:</span>
                        <span className="text-foreground">{uploadedImages.length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep} data-testid="back-to-details">
                    Previous
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createProductMutation.isPending}
                    data-testid="publish-product-button"
                  >
                    {createProductMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      "Publish Product"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
