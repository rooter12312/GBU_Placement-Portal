import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CompanyRegisterFormProps {
  isLoading: boolean;
  onSubmit: (data: any) => void | Promise<void>;
}

// Force new version marker
const VERSION = "2025-11-14-FINAL-v3";

export default function CompanyRegisterForm({ isLoading, onSubmit }: CompanyRegisterFormProps) {
  console.log(`🟢🟢🟢 CompanyRegisterForm ${VERSION} LOADED 🟢🟢🟢`);
  
  const [form, setForm] = useState({
    company_name: "",
    email: "",
    contact_person: "",
    phone: "",
    gst_cin_number: "",
    hr_contact_name: "",
    hr_contact_email: "",
    hr_contact_phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [fileInfo, setFileInfo] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    console.log(`📝 Form field changed: ${name} = ${value}`);
    setForm(prev => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log(`📁 File selected: ${file.name} (${file.type}, ${file.size} bytes)`);
      
      if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
        setError("Please upload a PDF, JPG, or PNG file");
        console.warn(`❌ Invalid file type: ${file.type}`);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("File must be less than 5MB");
        console.warn(`❌ File too large: ${file.size} bytes`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        console.log(`✅ File converted to base64, length: ${url.length}`);
        setForm(prev => ({
          ...prev,
          registration_certificate_url: url
        }));
        setFileInfo(`${file.name} (${(file.size / 1024).toFixed(2)} KB)`);
      };
      reader.onerror = () => {
        setError("Failed to read file");
        console.error("❌ FileReader error");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(`\n🔵 FORM SUBMIT START - Current form state:`, form);
    setError("");

    // Validation
    if (!form.company_name?.trim()) {
      setError("Company name is required");
      return;
    }
    if (!form.email?.trim()) {
      setError("Email is required");
      return;
    }
    if (!form.gst_cin_number?.trim()) {
      setError("GST/CIN number is required");
      return;
    }
    if (!form.contact_person?.trim()) {
      setError("Contact person is required");
      return;
    }
    if (!form.phone?.trim()) {
      setError("Phone is required");
      return;
    }
    if (!form.hr_contact_name?.trim()) {
      setError("HR contact name is required");
      return;
    }
    if (!form.hr_contact_email?.trim()) {
      setError("HR contact email is required");
      return;
    }
    if (!form.hr_contact_phone?.trim()) {
      setError("HR contact phone is required");
      return;
    }
    if (!form.password) {
      setError("Password is required");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }
    if (!form.hr_contact_email.includes("@")) {
      setError("Please enter a valid HR contact email");
      return;
    }
    
    if (!form.registration_certificate_url) {
      setError("Registration certificate is required");
      return;
    }

    console.log(`✅ Client validation PASSED`);

    try {
      // Trim all fields before sending
      const trimmedData = {
        company_name: form.company_name.trim(),
        email: form.email.trim(),
        contact_person: form.contact_person.trim(),
        phone: form.phone.trim(),
        gst_cin_number: form.gst_cin_number.trim(),
        hr_contact_name: form.hr_contact_name.trim(),
        hr_contact_email: form.hr_contact_email.trim(),
        hr_contact_phone: form.hr_contact_phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        registration_certificate_url: form.registration_certificate_url,
      };
      
      console.log(`🟢 ABOUT TO SEND DATA TO onSubmit:`, trimmedData);
      console.log(`🟢 Data keys: ${Object.keys(trimmedData).join(", ")}`);
      await onSubmit(trimmedData);
    } catch (err) {
      console.error(`❌ Error in form:`, err);
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2" data-testid="company-register-form-v3">
      {error && (
        <Alert variant="destructive" className="text-xs py-2">
          <AlertCircle className="h-3 w-3" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="company_name" className="text-xs">Company Name *</Label>
          <Input id="company_name" name="company_name" placeholder="Company" value={form.company_name} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-company_name" />
        </div>
        <div>
          <Label htmlFor="email" className="text-xs">Email *</Label>
          <Input id="email" name="email" type="email" placeholder="company@test.com" value={form.email} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-email" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="gst_cin_number" className="text-xs">GST/CIN *</Label>
          <Input id="gst_cin_number" name="gst_cin_number" placeholder="GST123" value={form.gst_cin_number} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-gst_cin_number" />
        </div>
        <div>
          <Label htmlFor="contact_person" className="text-xs">Contact Person *</Label>
          <Input id="contact_person" name="contact_person" placeholder="Name" value={form.contact_person} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-contact_person" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="phone" className="text-xs">Phone *</Label>
          <Input id="phone" name="phone" placeholder="9876543210" value={form.phone} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-phone" />
        </div>
        <div>
          <Label htmlFor="hr_contact_name" className="text-xs">HR Name *</Label>
          <Input id="hr_contact_name" name="hr_contact_name" placeholder="HR Name" value={form.hr_contact_name} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-hr_contact_name" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="hr_contact_email" className="text-xs">HR Email *</Label>
          <Input id="hr_contact_email" name="hr_contact_email" type="email" placeholder="hr@test.com" value={form.hr_contact_email} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-hr_contact_email" />
        </div>
        <div>
          <Label htmlFor="hr_contact_phone" className="text-xs">HR Phone *</Label>
          <Input id="hr_contact_phone" name="hr_contact_phone" placeholder="9876543211" value={form.hr_contact_phone} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-hr_contact_phone" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="password" className="text-xs">Password *</Label>
          <Input id="password" name="password" type="password" placeholder="Min 6 chars" value={form.password} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-password" />
        </div>
        <div>
          <Label htmlFor="confirmPassword" className="text-xs">Confirm *</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Confirm" value={form.confirmPassword} onChange={handleChange} disabled={isLoading} className="h-8 text-xs" data-testid="input-confirmPassword" />
        </div>
      </div>

      <div>
        <Label htmlFor="certificate" className="text-xs">Certificate (PDF/JPG/PNG) *</Label>
        <Input id="certificate" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileUpload} disabled={isLoading} className="h-8 text-xs" data-testid="input-certificate" />
        {fileInfo && <p className="text-xs text-green-600 mt-1">✓ {fileInfo}</p>}
      </div>

      <Button type="submit" className="w-full text-xs h-8" disabled={isLoading} data-testid="submit-company-register">
        {isLoading ? "Registering..." : "Register"}
      </Button>
    </form>
  );
}
