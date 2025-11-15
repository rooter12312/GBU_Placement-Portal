import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Shield, Mail, Lock, Eye, EyeOff } from "lucide-react";

interface AdminLoginFormProps {
  isLoading: boolean;
  onSubmit: (data: { email: string; password: string }) => void;
}

const AdminLoginForm: React.FC<AdminLoginFormProps> = React.memo(({ isLoading, onSubmit }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">Administrator</h3>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ email, password });
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="admin-email"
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
            <Label htmlFor="admin-password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="admin-password"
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

          <Button type="submit" className="w-full" disabled={isLoading} variant="admin">
            {isLoading ? "Signing In..." : "Sign In as Administrator"}
          </Button>

          <div className="text-center space-y-2">
            <Button variant="link" size="sm" className="text-sm" onClick={() => navigate('/forgot-password')}>
              Forgot Password?
            </Button>
            <p className="text-sm text-muted-foreground">
              Don't have an admin account? <Button variant="link" size="sm" className="p-0" onClick={() => navigate('/admin-register')}>Register here</Button>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
});

AdminLoginForm.displayName = "AdminLoginForm";

export default AdminLoginForm;
