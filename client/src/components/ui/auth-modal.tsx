import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { artisanApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
});

const artisanSchema = registerSchema.extend({
  craftSpecialty: z.string().min(1, "Craft specialty is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().optional(),
  experienceYears: z.number().min(0).optional(),
  bio: z.string().optional(),
});

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'register' | 'artisan';
  onModeChange: (mode: 'login' | 'register' | 'artisan') => void;
}

export default function AuthModal({ isOpen, onClose, mode, onModeChange }: AuthModalProps) {
  const [step, setStep] = useState(1);
  const { login, register, isLoginPending, isRegisterPending } = useAuth();
  const { toast } = useToast();

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phone: "",
    },
  });

  const artisanForm = useForm({
    resolver: zodResolver(artisanSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phone: "",
      craftSpecialty: "",
      state: "",
      city: "",
      experienceYears: undefined,
      bio: "",
    },
  });

  const handleLogin = (data: z.infer<typeof loginSchema>) => {
    login(data, {
      onSuccess: () => {
        onClose();
        loginForm.reset();
      },
    });
  };

  const handleRegister = (data: z.infer<typeof registerSchema>) => {
    register(data, {
      onSuccess: () => {
        onClose();
        registerForm.reset();
      },
    });
  };

  const handleArtisanRegister = async (data: z.infer<typeof artisanSchema>) => {
    const { craftSpecialty, state, city, experienceYears, bio, ...userData } = data;
    
    // First register the user
    register({ ...userData, role: 'artisan' }, {
      onSuccess: async () => {
        try {
          // Then create the artisan profile
          await artisanApi.createProfile({
            craftSpecialty,
            state,
            city,
            experienceYears,
            bio,
          });
          
          onClose();
          artisanForm.reset();
          setStep(1);
          
          toast({
            title: "Application submitted!",
            description: "Your artisan application has been submitted for review.",
          });
        } catch (error: any) {
          toast({
            title: "Profile creation failed",
            description: error.message,
            variant: "destructive",
          });
        }
      },
    });
  };

  const resetAndClose = () => {
    onClose();
    setStep(1);
    loginForm.reset();
    registerForm.reset();
    artisanForm.reset();
  };

  const getTitle = () => {
    switch (mode) {
      case 'login':
        return 'Welcome Back';
      case 'register':
        return 'Create Account';
      case 'artisan':
        return step === 1 ? 'Join as Artisan - Personal Info' : 'Join as Artisan - Craft Details';
      default:
        return 'Authentication';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetAndClose}>
      <DialogContent className="sm:max-w-md" data-testid="auth-modal">
        <DialogHeader>
          <DialogTitle className="text-center font-serif text-2xl">
            {getTitle()}
          </DialogTitle>
        </DialogHeader>

        {mode === 'login' && (
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <FormField
                control={loginForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="your@email.com" {...field} data-testid="login-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Enter your password" {...field} data-testid="login-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoginPending}
                data-testid="login-submit"
              >
                {isLoginPending ? "Signing in..." : "Sign In"}
              </Button>

              <div className="text-center text-sm">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => onModeChange('register')}
                  className="text-primary hover:underline"
                  data-testid="switch-to-register"
                >
                  Sign up
                </button>
              </div>
            </form>
          </Form>
        )}

        {mode === 'register' && (
          <Form {...registerForm}>
            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={registerForm.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input placeholder="First name" {...field} data-testid="register-firstname" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={registerForm.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Last name" {...field} data-testid="register-lastname" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={registerForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="your@email.com" {...field} data-testid="register-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={registerForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Create a password" {...field} data-testid="register-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={registerForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="+91 98765 43210" {...field} data-testid="register-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isRegisterPending}
                data-testid="register-submit"
              >
                {isRegisterPending ? "Creating Account..." : "Create Account"}
              </Button>

              <div className="text-center text-sm">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => onModeChange('login')}
                  className="text-primary hover:underline"
                  data-testid="switch-to-login"
                >
                  Sign in
                </button>
              </div>
            </form>
          </Form>
        )}

        {mode === 'artisan' && (
          <Form {...artisanForm}>
            <form onSubmit={artisanForm.handleSubmit(handleArtisanRegister)} className="space-y-4">
              {step === 1 && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={artisanForm.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name</FormLabel>
                          <FormControl>
                            <Input placeholder="First name" {...field} data-testid="artisan-firstname" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={artisanForm.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Last name" {...field} data-testid="artisan-lastname" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={artisanForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="your@email.com" {...field} data-testid="artisan-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={artisanForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Create a password" {...field} data-testid="artisan-password" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={artisanForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 98765 43210" {...field} data-testid="artisan-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="button" 
                    className="w-full" 
                    onClick={() => setStep(2)}
                    data-testid="artisan-next-step"
                  >
                    Next: Craft Details
                  </Button>
                </>
              )}

              {step === 2 && (
                <>
                  <FormField
                    control={artisanForm.control}
                    name="craftSpecialty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Craft Specialty</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="artisan-craft-specialty">
                              <SelectValue placeholder="Select your craft specialty" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="textiles">Textiles & Weaving</SelectItem>
                            <SelectItem value="pottery">Pottery & Ceramics</SelectItem>
                            <SelectItem value="jewelry">Jewelry Making</SelectItem>
                            <SelectItem value="woodwork">Woodwork</SelectItem>
                            <SelectItem value="paintings">Paintings & Art</SelectItem>
                            <SelectItem value="metalwork">Metalwork</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={artisanForm.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="artisan-state">
                                <SelectValue placeholder="Select state" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                              <SelectItem value="rajasthan">Rajasthan</SelectItem>
                              <SelectItem value="gujarat">Gujarat</SelectItem>
                              <SelectItem value="west-bengal">West Bengal</SelectItem>
                              <SelectItem value="uttar-pradesh">Uttar Pradesh</SelectItem>
                              <SelectItem value="kerala">Kerala</SelectItem>
                              <SelectItem value="karnataka">Karnataka</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={artisanForm.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Your city" {...field} data-testid="artisan-city" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={artisanForm.control}
                    name="experienceYears"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Years of experience"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            data-testid="artisan-experience"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={artisanForm.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tell us about your craft</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe your craft tradition, techniques, and story..."
                            className="resize-none"
                            {...field}
                            data-testid="artisan-bio"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex space-x-4">
                    <Button 
                      type="button" 
                      variant="outline"
                      className="flex-1" 
                      onClick={() => setStep(1)}
                      data-testid="artisan-back-step"
                    >
                      Back
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      disabled={isRegisterPending}
                      data-testid="artisan-submit"
                    >
                      {isRegisterPending ? "Submitting..." : "Submit Application"}
                    </Button>
                  </div>
                </>
              )}
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
