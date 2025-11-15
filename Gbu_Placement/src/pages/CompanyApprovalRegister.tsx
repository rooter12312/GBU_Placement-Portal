import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react';

export default function CompanyApprovalRegister() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    email: '',
    contact_person: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gst_cin_number: '',
    hr_contact_name: '',
    hr_contact_email: '',
    hr_contact_phone: '',
    registration_certificate_url: ''
  });

  const [fileInfo, setFileInfo] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.company_name.trim()) newErrors.company_name = 'Company name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Invalid email format';
    if (!formData.contact_person.trim()) newErrors.contact_person = 'Contact person name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.gst_cin_number.trim()) newErrors.gst_cin_number = 'GST/CIN number is required';
    if (!formData.hr_contact_name.trim()) newErrors.hr_contact_name = 'HR contact name is required';
    if (!formData.hr_contact_email.trim()) newErrors.hr_contact_email = 'HR contact email is required';
    if (!formData.hr_contact_email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.hr_contact_email = 'Invalid HR email format';
    if (!formData.hr_contact_phone.trim()) newErrors.hr_contact_phone = 'HR contact phone is required';
    if (!formData.registration_certificate_url) newErrors.registration_certificate_url = 'Registration certificate is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload a PDF, JPG, or PNG file',
          variant: 'destructive'
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'File must be less than 5MB',
          variant: 'destructive'
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setFormData(prev => ({
          ...prev,
          registration_certificate_url: url
        }));
        setFileInfo(`${file.name} (${(file.size / 1024).toFixed(2)} KB)`);
        if (errors.registration_certificate_url) {
          setErrors(prev => ({
            ...prev,
            registration_certificate_url: ''
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fix all errors before submitting',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);

    try {
      const bodyData = {
        company_name: formData.company_name.trim(),
        email: formData.email.trim(),
        contact_person: formData.contact_person.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        gst_cin_number: formData.gst_cin_number.trim(),
        hr_contact_name: formData.hr_contact_name.trim(),
        hr_contact_email: formData.hr_contact_email.trim(),
        hr_contact_phone: formData.hr_contact_phone.trim(),
        registration_certificate_url: formData.registration_certificate_url
      };

      console.log('Submitting company registration:', bodyData);

      const response = await fetch('http://localhost:5000/api/company/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(bodyData)
      });

      const data = await response.json();
      console.log('Response:', data);

      if (!response.ok) {
        toast({
          title: 'Registration Failed',
          description: data.message || 'Failed to submit registration',
          variant: 'destructive'
        });
        return;
      }

      // Store registration ID for status tracking
      localStorage.setItem('registrationId', data.registrationId);
      localStorage.setItem('companyEmail', formData.email);

      toast({
        title: 'Success!',
        description: 'Registration submitted successfully. Your request is pending admin approval.'
      });

      // Redirect to status page
      setTimeout(() => {
        navigate(`/company/registration-status/${data.registrationId}`);
      }, 1000);

    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Registration failed',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-3xl">Company Registration</CardTitle>
            <CardDescription className="text-blue-100">
              Fill in your company details for admin approval
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Company Information */}
              <div className="space-y-4 pb-6 border-b">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">1</span>
                  Company Information
                </h3>

                <div>
                  <Label htmlFor="company_name" className="text-gray-700">Company Name *</Label>
                  <Input
                    id="company_name"
                    name="company_name"
                    placeholder="e.g., Tech Solutions Pvt Ltd"
                    value={formData.company_name}
                    onChange={handleInputChange}
                    className={errors.company_name ? 'border-red-500' : ''}
                  />
                  {errors.company_name && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.company_name}</p>}
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-700">Company Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="company@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.email}</p>}
                </div>

                <div>
                  <Label htmlFor="gst_cin_number" className="text-gray-700">GST/CIN Number *</Label>
                  <Input
                    id="gst_cin_number"
                    name="gst_cin_number"
                    placeholder="e.g., 29ABCDE1234F2Z5"
                    value={formData.gst_cin_number}
                    onChange={handleInputChange}
                    className={errors.gst_cin_number ? 'border-red-500' : ''}
                  />
                  {errors.gst_cin_number && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.gst_cin_number}</p>}
                </div>

                <div>
                  <Label htmlFor="contact_person" className="text-gray-700">Contact Person Name *</Label>
                  <Input
                    id="contact_person"
                    name="contact_person"
                    placeholder="e.g., Raj Kumar"
                    value={formData.contact_person}
                    onChange={handleInputChange}
                    className={errors.contact_person ? 'border-red-500' : ''}
                  />
                  {errors.contact_person && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.contact_person}</p>}
                </div>

                <div>
                  <Label htmlFor="phone" className="text-gray-700">Contact Phone *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    placeholder="e.g., +91-9876543210"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={errors.phone ? 'border-red-500' : ''}
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.phone}</p>}
                </div>
              </div>

              {/* HR Contact Details */}
              <div className="space-y-4 pb-6 border-b">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">2</span>
                  HR Contact Details
                </h3>

                <div>
                  <Label htmlFor="hr_contact_name" className="text-gray-700">HR Contact Name *</Label>
                  <Input
                    id="hr_contact_name"
                    name="hr_contact_name"
                    placeholder="e.g., Priya Singh"
                    value={formData.hr_contact_name}
                    onChange={handleInputChange}
                    className={errors.hr_contact_name ? 'border-red-500' : ''}
                  />
                  {errors.hr_contact_name && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.hr_contact_name}</p>}
                </div>

                <div>
                  <Label htmlFor="hr_contact_email" className="text-gray-700">HR Contact Email *</Label>
                  <Input
                    id="hr_contact_email"
                    name="hr_contact_email"
                    type="email"
                    placeholder="hr@company.com"
                    value={formData.hr_contact_email}
                    onChange={handleInputChange}
                    className={errors.hr_contact_email ? 'border-red-500' : ''}
                  />
                  {errors.hr_contact_email && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.hr_contact_email}</p>}
                </div>

                <div>
                  <Label htmlFor="hr_contact_phone" className="text-gray-700">HR Contact Phone *</Label>
                  <Input
                    id="hr_contact_phone"
                    name="hr_contact_phone"
                    placeholder="e.g., +91-9876543211"
                    value={formData.hr_contact_phone}
                    onChange={handleInputChange}
                    className={errors.hr_contact_phone ? 'border-red-500' : ''}
                  />
                  {errors.hr_contact_phone && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.hr_contact_phone}</p>}
                </div>
              </div>

              {/* Security Credentials */}
              <div className="space-y-4 pb-6 border-b">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">3</span>
                  Security Credentials
                </h3>

                <div>
                  <Label htmlFor="password" className="text-gray-700">Password *</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={errors.password ? 'border-red-500' : ''}
                  />
                  {errors.password && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.password}</p>}
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="text-gray-700">Confirm Password *</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={errors.confirmPassword ? 'border-red-500' : ''}
                  />
                  {errors.confirmPassword && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.confirmPassword}</p>}
                </div>
              </div>

              {/* Documents */}
              <div className="space-y-4 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">4</span>
                  Required Documents
                </h3>

                <div>
                  <Label className="text-gray-700 block mb-2">Registration Certificate (GST/CIN Certificate) *</Label>
                  <div className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                    errors.registration_certificate_url ? 'border-red-400 bg-red-50' : 'border-blue-300 bg-blue-50 hover:bg-blue-100'
                  }`}>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="certificate-upload"
                    />
                    <label htmlFor="certificate-upload" className="cursor-pointer">
                      {fileInfo ? (
                        <div className="flex flex-col items-center gap-2">
                          <CheckCircle2 className="w-8 h-8 text-green-600" />
                          <p className="text-sm text-green-700 font-semibold">{fileInfo}</p>
                          <p className="text-xs text-gray-600">Click to change</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="w-8 h-8 text-blue-600" />
                          <p className="text-sm font-semibold text-gray-700">Upload certificate</p>
                          <p className="text-xs text-gray-600">PDF, JPG, PNG • Max 5MB</p>
                        </div>
                      )}
                    </label>
                  </div>
                  {errors.registration_certificate_url && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><AlertCircle size={14} />{errors.registration_certificate_url}</p>}
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                {loading ? 'Submitting...' : 'Submit Registration for Approval'}
              </Button>

              <p className="text-xs text-gray-600 text-center">
                Already have an account? <a href="/company-login" className="text-blue-600 hover:underline">Login here</a>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
