import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

export default function CompanyRegistrationForm() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [registrationCertificate, setRegistrationCertificate] = useState(null);
  const [certificateName, setCertificateName] = useState('');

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
    hr_contact_phone: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // In production, upload to cloud storage (AWS S3, Firebase, etc.)
      // For now, we'll create a blob URL
      const blobUrl = URL.createObjectURL(file);
      setRegistrationCertificate(blobUrl);
      setCertificateName(file.name);
      toast({
        title: 'File selected',
        description: `${file.name} ready for upload`
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validation
      if (!formData.company_name || !formData.email || !formData.password) {
        toast({
          title: 'Error',
          description: 'Please fill in all required fields',
          variant: 'destructive'
        });
        setLoading(false);
        return;
      }

      if (!registrationCertificate) {
        toast({
          title: 'Error',
          description: 'Please upload registration certificate',
          variant: 'destructive'
        });
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        toast({
          title: 'Error',
          description: 'Passwords do not match',
          variant: 'destructive'
        });
        setLoading(false);
        return;
      }

      // Submit registration request
      const response = await fetch('/api/company/register-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          registration_certificate_url: registrationCertificate
        })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success!',
          description: 'Registration submitted. Awaiting admin approval.'
        });

        // Store registration ID for status tracking
        localStorage.setItem('companyRegistrationId', data.registrationId);
        localStorage.setItem('companyEmail', formData.email);

        // Redirect to status page
        setTimeout(() => {
          navigate(`/company/registration-status/${data.registrationId}`);
        }, 1500);
      } else {
        toast({
          title: 'Registration Failed',
          description: data.message || 'Please try again',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: 'Error',
        description: 'Network error. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Company Registration</CardTitle>
            <CardDescription>
              Register your company to post job openings. Admin approval required.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Alert */}
              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription>
                  ℹ️ Your registration will be reviewed by university admin. You'll receive approval/rejection via email.
                </AlertDescription>
              </Alert>

              {/* Company Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Company Information</h3>

                <div>
                  <Label htmlFor="company_name">Company Name *</Label>
                  <Input
                    id="company_name"
                    name="company_name"
                    placeholder="Enter company name"
                    value={formData.company_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="gst_cin_number">GST/CIN Number *</Label>
                  <Input
                    id="gst_cin_number"
                    name="gst_cin_number"
                    placeholder="e.g., 18AABCU1234D1Z0"
                    value={formData.gst_cin_number}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="company@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Min 6 characters"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Primary Contact */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Primary Contact</h3>

                <div>
                  <Label htmlFor="contact_person">Contact Person Name *</Label>
                  <Input
                    id="contact_person"
                    name="contact_person"
                    placeholder="Name of primary contact"
                    value={formData.contact_person}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Contact Phone *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    placeholder="Your contact phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              {/* HR Contact Details */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">HR Contact Details</h3>

                <div>
                  <Label htmlFor="hr_contact_name">HR Contact Name *</Label>
                  <Input
                    id="hr_contact_name"
                    name="hr_contact_name"
                    placeholder="HR department contact person"
                    value={formData.hr_contact_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="hr_contact_email">HR Contact Email *</Label>
                  <Input
                    id="hr_contact_email"
                    name="hr_contact_email"
                    type="email"
                    placeholder="hr@company.com"
                    value={formData.hr_contact_email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="hr_contact_phone">HR Contact Phone *</Label>
                  <Input
                    id="hr_contact_phone"
                    name="hr_contact_phone"
                    placeholder="HR contact phone number"
                    value={formData.hr_contact_phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              {/* Document Upload */}
              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold text-lg">Required Documents</h3>

                <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <Label className="text-base font-medium mb-2 block">
                    Registration Certificate (GST/CIN) *
                  </Label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    className="w-full p-3 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    📎 Accepted formats: PDF, JPG, PNG (Max 5MB)
                  </p>
                  {certificateName && (
                    <p className="text-sm text-green-600 mt-2">
                      ✅ File selected: {certificateName}
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Submitting...' : 'Submit Registration'}
              </Button>

              <p className="text-sm text-gray-600 text-center">
                Already have an approved account? <a href="/company-login" className="text-blue-600 hover:underline">Login here</a>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
