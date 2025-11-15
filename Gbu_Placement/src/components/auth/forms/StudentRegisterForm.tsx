import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StudentRegisterFormProps {
  isLoading: boolean;
  onSubmit: (data: any) => void | Promise<void>;
}

export default function StudentRegisterForm({ isLoading, onSubmit }: StudentRegisterFormProps) {
  const [form, setForm] = useState({
    username: "",
    fatherName: "",
    rollNo: "",
    dob: "",
    email: "",
    phone: "",
    address: "",
    course: "",
    year: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!form.username || !form.email || !form.password || !form.confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!form.email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }

    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div>
        <Label htmlFor="username">Full Name *</Label>
        <Input
          id="username"
          name="username"
          placeholder="Enter your full name"
          value={form.username}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <div>
        <Label htmlFor="fatherName">Father's Name</Label>
        <Input
          id="fatherName"
          name="fatherName"
          placeholder="Enter father's name"
          value={form.fatherName}
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      <div>
        <Label htmlFor="rollNo">Roll Number</Label>
        <Input
          id="rollNo"
          name="rollNo"
          placeholder="e.g., GBU2024001"
          value={form.rollNo}
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      <div>
        <Label htmlFor="dob">Date of Birth</Label>
        <Input
          id="dob"
          name="dob"
          type="date"
          value={form.dob}
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      <div>
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="your@example.com"
          value={form.email}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <div>
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          name="phone"
          placeholder="10 digit mobile number"
          value={form.phone}
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          placeholder="Enter your address"
          value={form.address}
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      <div>
        <Label htmlFor="course">Course</Label>
        <Input
          id="course"
          name="course"
          placeholder="e.g., B.Tech, B.Sc"
          value={form.course}
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      <div>
        <Label htmlFor="year">Year</Label>
        <select
          id="year"
          name="year"
          value={form.year}
          onChange={handleChange as any}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Select year</option>
          <option value="1st">1st Year</option>
          <option value="2nd">2nd Year</option>
          <option value="3rd">3rd Year</option>
          <option value="4th">4th Year</option>
        </select>
      </div>

      <div>
        <Label htmlFor="password">Password *</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Minimum 6 characters"
          value={form.password}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <div>
        <Label htmlFor="confirmPassword">Confirm Password *</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter password"
          value={form.confirmPassword}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Registering..." : "Register"}
      </Button>
    </form>
  );
}
