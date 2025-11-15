import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import CompanyLoginForm from "@/components/auth/forms/CompanyLoginForm";

const CompanyLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Helper to process login response
  async function processLoginResponse(response: Response) {
    if (!response) {
      throw new Error("No response received from server");
    }

    const responseText = await response.text();

    // Try to parse JSON response (works for both success and error)
    let responseData = null;
    try {
      responseData = responseText ? JSON.parse(responseText) : null;
    } catch (parseError) {
      console.error("Failed to parse JSON response:", responseText);
      // If we can't parse JSON, fall back to status-based error
      if (response.status >= 500) {
        throw new Error("Server error, please try again later");
      }
      throw new Error(`Request failed with status ${response.status}`);
    }

    // If we have a structured response, check success flag
    if (responseData && typeof responseData === "object") {
      // Handle explicit failure response (success: false)
      if (responseData.success === false) {
        // Extract and show the server's error message
        const serverMessage = responseData.message || "Login failed";
        throw new Error(serverMessage);
      }

      // Handle success response
      if (responseData.success === true) {
        return responseData;
      }
    }

    // Handle non-OK HTTP status codes
    if (!response.ok) {
      console.error("Server error response:", responseText);
      if (response.status >= 500) {
        throw new Error("Server error, please try again later");
      }
      if (response.status >= 400) {
        throw new Error("Request failed. Please check your input and try again.");
      }
    }

    // If response is OK but we got here, return the data
    if (response.ok && responseData) {
      return responseData;
    }

    // Fallback error
    throw new Error("Unexpected response from server. Please try again later.");
  }

  const handleSubmit = async (credentials: any) => {
    setIsLoading(true);

    try {
      console.log("Attempting company login:", { email: credentials.email });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...credentials,
          userType: "company",
        }),
        credentials: "include",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response) {
        throw new Error("No response received from server");
      }

      const responseData = await processLoginResponse(response);

      toast({
        title: "Welcome back!",
        description: "Successfully logged in",
        variant: "default",
      });

      // Store user data in localStorage for persistence
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...responseData.user,
          userType: "company",
          loginTime: new Date().toISOString(),
        })
      );

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate("/company/dashboard");
      }, 500);
    } catch (error) {
      console.error("Login Error:", error);

      let errorMessage = "An unexpected error occurred";

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "Login request timed out. Please try again.";
        } else if (error.message.includes("JSON")) {
          errorMessage = "Server response was invalid. Please try again later.";
        } else {
          errorMessage = error.message;
        }
      }

      if (!navigator.onLine) {
        errorMessage = "No internet connection. Please check your network.";
      }

      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
        duration: 5000,
      });

      console.log("Failed login attempt:", {
        email: credentials.email,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">Company Login</h1>
          <p className="text-muted-foreground">
            Sign in to your company account
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <CompanyLoginForm
              isLoading={isLoading}
              onSubmit={handleSubmit}
            />

            <div className="mt-6 text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <button
                  onClick={() => navigate("/register")}
                  className="text-primary hover:underline font-medium"
                >
                  Register here
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CompanyLogin;
