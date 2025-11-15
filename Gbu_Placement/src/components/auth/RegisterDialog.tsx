import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Building2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import StudentRegisterForm from "./forms/StudentRegisterForm";
import CompanyRegisterForm from "./forms/CompanyRegisterForm";
import AdminRegisterForm from "./forms/AdminRegisterForm";

interface RegisterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "student" | "company" | "admin";
}

const RegisterDialog = ({ open, onOpenChange, defaultTab = "student" }: RegisterDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<RegisterDialogProps["defaultTab"]>(defaultTab);
  const { toast } = useToast();

  const handleSubmit = async (userType: string, data: any) => {
    console.log('🟡 RegisterDialog.handleSubmit received data:', data);
    console.log('🟡 Data type:', typeof data);
    console.log('🟡 Data keys:', data ? Object.keys(data) : 'null/undefined');
    
    setIsLoading(true);

    try {
      console.log('RegisterDialog.handleSubmit - Attempting registration:', { userType, data });
      console.log('RegisterDialog.handleSubmit - Data keys:', Object.keys(data));
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      let endpoint: string;
      if (userType === 'company') {
        endpoint = '/api/company/register';
      } else if (userType === 'admin') {
        endpoint = '/api/admin/register';
      } else {
        endpoint = '/api/register';
      }

      console.log('RegisterDialog.handleSubmit - Sending to endpoint:', endpoint, 'with data:', JSON.stringify(data));

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(data),
        credentials: 'include',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const responseText = await response.text();

      if (!response.ok) {
        const errorData = JSON.parse(responseText);
        throw new Error(errorData.message || `Server error: ${response.status}`);
      }

      const responseData = JSON.parse(responseText);

      if (!responseData.success) {
        throw new Error(responseData.message || 'Registration failed');
      }

      toast({
        title: "Registration Successful!",
        description: `Account created successfully. Redirecting to login...`,
        variant: "default",
      });

      // Close dialog and redirect to login after a short delay
      setTimeout(() => {
        onOpenChange(false);
        window.location.href = '/';
      }, 1500);
    } catch (error) {
      console.error('Registration Error:', error);

      let errorMessage = "Registration failed";
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = "Registration request timed out. Please try again.";
        } else {
          errorMessage = error.message;
        }
      }

      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive",
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">Register on GBU Career Portal</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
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
            <StudentRegisterForm 
              isLoading={isLoading} 
              onSubmit={(data) => handleSubmit("student", data)} 
            />
          </TabsContent>

          <TabsContent value="company" className="mt-6">
            <CompanyRegisterForm 
              isLoading={isLoading} 
              onSubmit={(data) => handleSubmit("company", data)} 
            />
          </TabsContent>

          <TabsContent value="admin" className="mt-6">
            <AdminRegisterForm 
              isLoading={isLoading} 
              onSubmit={(data) => handleSubmit("admin", data)} 
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default RegisterDialog;
