import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Building2, Mail, Lock, Eye, EyeOff } from "lucide-react";

interface CompanyLoginFormProps {
  isLoading: boolean;
  // Simplified: Only email and password for login
  onSubmit: (data: { email: string; password: string }) => void;
}

const CompanyLoginForm: React.FC<CompanyLoginFormProps> = React.memo(({ isLoading, onSubmit }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">Company Representative</h3>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            // Simple validation: both fields required, email format basic check
            if (!email || !password) {
              return;
            }
            // Basic email pattern validation
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
              return;
            }
            // Submit only email and password
            onSubmit({ email, password });
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="company-email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="company-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company-password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="company-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="pl-10 pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1 h-8 w-8 p-0"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading} variant="company">
            {isLoading ? "Signing In..." : "Sign In as Company Representative"}
          </Button>

          <div className="text-center">
            <Button variant="link" size="sm" className="text-sm" onClick={() => navigate('/forgot-password')}>
              Forgot Password?
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
});

CompanyLoginForm.displayName = "CompanyLoginForm";

export default CompanyLoginForm;
