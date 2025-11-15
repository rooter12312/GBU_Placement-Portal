import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Building2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import StudentLoginForm from "./forms/StudentLoginForm";
import CompanyLoginForm from "./forms/CompanyLoginForm";
import AdminLoginForm from "./forms/AdminLoginForm";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "student" | "company" | "admin";
}

// Helper function to process login response
async function processLoginResponse(response: Response) {
  if (!response) {
    throw new Error('No response received from server');
  }

  // Log response details for debugging
  console.log('Response received:', {
    status: response.status,
    statusText: response.statusText,
    timestamp: new Date().toISOString()
  });

  // Read response body once
  const responseText = await response.text();
  
  // Check response status
  if (!response.ok) {
    console.error('Server error response:', responseText);
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  // Check for empty response
  if (!responseText || !responseText.trim()) {
    console.error('Empty response received');
    throw new Error('Server returned an empty response');
  }

  console.log('Raw response:', responseText);

  // Try to parse as JSON
  try {
    const responseData = JSON.parse(responseText);
    
    // Validate response structure
    if (!responseData || typeof responseData !== 'object') {
      throw new Error('Invalid response format: expected JSON object');
    }

    console.log('Parsed response data:', responseData);

    if (!responseData.success) {
      throw new Error(responseData.message || 'Login failed');
    }

    return responseData;
  } catch (parseError) {
    console.error('Failed to parse response:', {
      error: parseError,
      response: responseText,
      contentType: response.headers.get('content-type')
    });
    throw new Error(
      'Could not parse server response as JSON. ' +
      (process.env.NODE_ENV === 'development' ? 
        `\nResponse text: ${responseText.substring(0, 100)}...` : '')
    );
  }
}

const LoginDialog = ({ open, onOpenChange, defaultTab = "student" }: LoginDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"student" | "company" | "admin">(defaultTab);
  const { toast } = useToast();

  const handleSubmit = async (userType: string, credentials: any) => {
    setIsLoading(true);
    let response;

    try {
      console.log('Attempting login:', { userType, email: credentials.email });
      
      // Add timeout to fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...credentials,
          userType
        }),
        credentials: 'include', // Important for session cookies
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Check if response exists
      if (!response) {
        throw new Error('No response received from server');
      }

      const responseData = await processLoginResponse(response);
      
      // Show success message
      toast({
        title: "Welcome back!",
        description: "Successfully logged in",
        variant: "default",
      });
      
      // Determine redirect path based on user type
      let redirectPath;
      switch (userType) {
        case 'admin':
          redirectPath = '/admin/dashboard';
          break;
        case 'company':
          redirectPath = '/company/dashboard';
          break;
        case 'student':
          redirectPath = '/dashboard';
          break;
        default:
          redirectPath = '/';
      }
      
      // Store user data in localStorage for persistence
      localStorage.setItem('user', JSON.stringify({
        ...responseData.user,
        userType,
        loginTime: new Date().toISOString()
      }));
      
      // Redirect after a short delay to show the success message
      setTimeout(() => {
        window.location.href = redirectPath;
      }, 500);
    } catch (error) {
      console.error('Login Error:', error);

      // Handle different types of errors
      let errorMessage = "An unexpected error occurred";
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = "Login request timed out. Please try again.";
        } else if (error.message.includes('JSON')) {
          errorMessage = "Server response was invalid. Please try again later.";
        } else {
          errorMessage = error.message;
        }
      }

      // Handle network errors
      if (!navigator.onLine) {
        errorMessage = "No internet connection. Please check your network.";
      }

      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
        duration: 5000, // Show error for 5 seconds
      });

      // Log the failed attempt
      console.log('Failed login attempt:', {
        userType,
        email: credentials.email,
        error: errorMessage,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">Sign In to GBU Career Portal</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "student" | "company" | "admin")} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="student" className="text-xs">
              <User className="h-4 w-4 mr-1" />
              Student
            </TabsTrigger>
            <TabsTrigger value="company" className="text-xs">
              <Building2 className="h-4 w-4 mr-1" />
              Company
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-xs">
              <Shield className="h-4 w-4 mr-1" />
              Admin
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student" className="mt-6">
            <StudentLoginForm 
              isLoading={isLoading} 
              onSubmit={(data) => handleSubmit("student", data)} 
            />
          </TabsContent>

          <TabsContent value="company" className="mt-6">
            <CompanyLoginForm 
              isLoading={isLoading} 
              onSubmit={(data) => handleSubmit("company", data)} 
            />
          </TabsContent>

          <TabsContent value="admin" className="mt-6">
            <AdminLoginForm 
              isLoading={isLoading} 
              onSubmit={(data) => handleSubmit("admin", data)} 
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default LoginDialog;