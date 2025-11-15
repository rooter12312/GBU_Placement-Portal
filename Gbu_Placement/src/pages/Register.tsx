import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Building2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import StudentRegisterForm from "@/components/auth/forms/StudentRegisterForm";
import CompanyRegisterForm from "@/components/auth/forms/CompanyRegisterForm";
import AdminRegisterForm from "@/components/auth/forms/AdminRegisterForm";

interface RegistrationData {
  [key: string]: string;
}

const Register = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"student" | "company" | "admin">(
    "student"
  );
  const { toast } = useToast();

  // Helper to process registration response
  async function processRegistrationResponse(response: Response) {
    if (!response) {
      throw new Error("No response received from server");
    }

    const responseText = await response.text();

    if (!response.ok) {
      console.error("Server error response:", responseText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    if (!responseText || !responseText.trim()) {
      console.error("Empty response received");
      throw new Error("Server returned an empty response");
    }

    console.log("Raw response:", responseText);

    try {
      const responseData = JSON.parse(responseText);

      if (!responseData || typeof responseData !== "object") {
        throw new Error("Invalid response format: expected JSON object");
      }

      console.log("Parsed response data:", responseData);

      if (!responseData.success) {
        throw new Error(responseData.message || "Registration failed");
      }

      return responseData;
    } catch (parseError) {
      console.error("Failed to parse response:", {
        error: parseError,
        response: responseText,
        contentType: response.headers.get("content-type"),
      });
      throw new Error(
        "Could not parse server response as JSON. " +
          (process.env.NODE_ENV === "development"
            ? `\nResponse text: ${responseText.substring(0, 100)}...`
            : "")
      );
    }
  }

  const handleStudentRegister = async (data: RegistrationData) => {
    setIsLoading(true);
    try {
      console.log("Attempting student registration:", {
        email: data.email,
        username: data.username,
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          username: data.username,
          fatherName: data.fatherName,
          rollNo: data.rollNo,
          dob: data.dob,
          email: data.email,
          phone: data.phone,
          address: data.address,
          course: data.course,
          year: data.year,
          password: data.password,
        }),
        credentials: "include",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseData = await processRegistrationResponse(response);

      toast({
        title: "Success!",
        description: "Student registration successful. Please log in.",
        variant: "default",
      });

      // Store registration info and redirect to login
      localStorage.setItem(
        "lastRegisteredEmail",
        JSON.stringify({
          email: data.email,
          userType: "student",
          timestamp: new Date().toISOString(),
        })
      );

      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      console.error("Student Registration Error:", error);
      let errorMessage = "An unexpected error occurred";

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "Registration request timed out. Please try again.";
        } else {
          errorMessage = error.message;
        }
      }

      if (!navigator.onLine) {
        errorMessage = "No internet connection. Please check your network.";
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

  const handleCompanyRegister = async (data: RegistrationData) => {
    setIsLoading(true);
    try {
      console.log("🟢 Register.tsx handleCompanyRegister received:", data);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      // Send all fields exactly as received from the form
      const payload = {
        company_name: data.company_name,
        email: data.email,
        contact_person: data.contact_person,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword,
        gst_cin_number: data.gst_cin_number,
        hr_contact_name: data.hr_contact_name,
        hr_contact_email: data.hr_contact_email,
        hr_contact_phone: data.hr_contact_phone,
        registration_certificate_url: data.registration_certificate_url,
      };

      console.log("🟢 Sending payload:", payload);

      const response = await fetch("/api/company/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        credentials: "include",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseData = await processRegistrationResponse(response);

      toast({
        title: "Success!",
        description: "Company registration successful. Please log in.",
        variant: "default",
      });

      localStorage.setItem(
        "lastRegisteredEmail",
        JSON.stringify({
          email: data.email,
          userType: "company",
          timestamp: new Date().toISOString(),
        })
      );

      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      console.error("Company Registration Error:", error);
      let errorMessage = "An unexpected error occurred";

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "Registration request timed out. Please try again.";
        } else {
          errorMessage = error.message;
        }
      }

      if (!navigator.onLine) {
        errorMessage = "No internet connection. Please check your network.";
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

  const handleAdminRegister = async (data: RegistrationData) => {
    setIsLoading(true);
    try {
      console.log("Attempting admin registration:", { email: data.email });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch("/api/admin/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          username: data.username,
          email: data.email,
          password: data.password,
          adminKey: data.adminKey,
        }),
        credentials: "include",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseData = await processRegistrationResponse(response);

      toast({
        title: "Success!",
        description: "Admin registration successful. Please log in.",
        variant: "default",
      });

      localStorage.setItem(
        "lastRegisteredEmail",
        JSON.stringify({
          email: data.email,
          userType: "admin",
          timestamp: new Date().toISOString(),
        })
      );

      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      console.error("Admin Registration Error:", error);
      let errorMessage = "An unexpected error occurred";

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "Registration request timed out. Please try again.";
        } else {
          errorMessage = error.message;
        }
      }

      if (!navigator.onLine) {
        errorMessage = "No internet connection. Please check your network.";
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
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-center mb-2">
          Join GBU Career Portal
        </h1>
        <p className="text-center text-muted-foreground">
          Register your account to get started
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as any)}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="student" className="text-xs sm:text-sm">
            <User className="h-4 w-4 mr-2" />
            Student
          </TabsTrigger>
          <TabsTrigger value="company" className="text-xs sm:text-sm">
            <Building2 className="h-4 w-4 mr-2" />
            Company
          </TabsTrigger>
          <TabsTrigger value="admin" className="text-xs sm:text-sm">
            <Shield className="h-4 w-4 mr-2" />
            Admin
          </TabsTrigger>
        </TabsList>

        <TabsContent value="student" className="mt-6">
          <StudentRegisterForm
            isLoading={isLoading}
            onSubmit={handleStudentRegister}
          />
        </TabsContent>

        <TabsContent value="company" className="mt-6">
          <CompanyRegisterForm
            isLoading={isLoading}
            onSubmit={handleCompanyRegister}
          />
        </TabsContent>

        <TabsContent value="admin" className="mt-6">
          <AdminRegisterForm
            isLoading={isLoading}
            onSubmit={handleAdminRegister}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Register;
