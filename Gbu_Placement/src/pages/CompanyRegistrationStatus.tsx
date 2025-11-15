import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface RegistrationStatus {
  id: number;
  company_name: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  created_at: string;
  reviewed_at?: string;
}

export default function CompanyRegistrationStatus() {
  const { registrationId } = useParams();
  const { toast } = useToast();
  const [registration, setRegistration] = useState<RegistrationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchStatus();

    if (autoRefresh) {
      const interval = setInterval(fetchStatus, 5000); // Refresh every 5 seconds
      return () => clearInterval(interval);
    }
  }, [registrationId, autoRefresh]);

  const fetchStatus = async () => {
    try {
      const response = await fetch(`/api/company/registration-status/${registrationId}`);
      const data = await response.json();

      if (data.success) {
        setRegistration(data.registration);
        setLoading(false);
      } else {
        toast({
          title: 'Error',
          description: data.message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error fetching status:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading registration status...</p>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <Alert className="bg-red-50 border-red-200">
                <AlertDescription>
                  ❌ Registration not found. Please check your registration ID.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getStatusInfo = () => {
    switch (registration.status) {
      case 'pending':
        return {
          icon: '🔄',
          title: 'Pending Review',
          description: 'Your registration is under review by the university admin.',
          color: 'bg-yellow-50 border-yellow-200',
          badge: <Badge className="bg-yellow-100 text-yellow-800">🔄 Under Review</Badge>
        };
      case 'approved':
        return {
          icon: '✅',
          title: 'Approved',
          description: 'Congratulations! Your registration has been approved. You can now login and post job openings.',
          color: 'bg-green-50 border-green-200',
          badge: <Badge className="bg-green-100 text-green-800">✅ Approved</Badge>
        };
      case 'rejected':
        return {
          icon: '❌',
          title: 'Rejected',
          description: 'Your registration has been rejected. Please review the reason below and contact admin if you have questions.',
          color: 'bg-red-50 border-red-200',
          badge: <Badge className="bg-red-100 text-red-800">❌ Rejected</Badge>
        };
      default:
        return {
          icon: '❓',
          title: 'Unknown Status',
          description: 'Unable to determine registration status.',
          color: 'bg-gray-50 border-gray-200',
          badge: <Badge>Unknown</Badge>
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Registration Status</h1>
          <p className="text-gray-600">Track your company registration</p>
        </div>

        {/* Status Card */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{registration.company_name}</CardTitle>
                <CardDescription>{registration.email}</CardDescription>
              </div>
              {statusInfo.badge}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Status Alert */}
            <Alert className={`border-2 ${statusInfo.color}`}>
              <AlertDescription className="text-base">
                <span className="text-2xl mr-2">{statusInfo.icon}</span>
                <strong>{statusInfo.title}</strong>
                <p className="mt-2">{statusInfo.description}</p>
              </AlertDescription>
            </Alert>

            {/* Timeline */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Timeline</h3>

              <div className="space-y-4">
                {/* Submitted */}
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span>📝</span>
                    </div>
                    <div className="h-12 w-0.5 bg-gray-200 my-2"></div>
                  </div>
                  <div>
                    <p className="font-medium">Registration Submitted</p>
                    <p className="text-sm text-gray-600">
                      {new Date(registration.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Under Review */}
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      registration.status !== 'pending' ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      <span>👀</span>
                    </div>
                    {registration.status === 'rejected' && <div className="h-12 w-0.5 bg-gray-200 my-2"></div>}
                  </div>
                  <div>
                    <p className="font-medium">Under Admin Review</p>
                    <p className="text-sm text-gray-600">
                      {registration.status === 'pending' 
                        ? 'In progress...' 
                        : `Reviewed on ${new Date(registration.reviewed_at || '').toLocaleString()}`}
                    </p>
                  </div>
                </div>

                {/* Final Decision */}
                {registration.status !== 'pending' && (
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        registration.status === 'approved' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        <span>{registration.status === 'approved' ? '✅' : '❌'}</span>
                      </div>
                    </div>
                    <div>
                      <p className="font-medium">
                        {registration.status === 'approved' ? 'Registration Approved' : 'Registration Rejected'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(registration.reviewed_at || '').toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Rejection Reason */}
            {registration.status === 'rejected' && registration.rejection_reason && (
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <h4 className="font-semibold text-red-900 mb-2">Rejection Reason</h4>
                <p className="text-red-800">{registration.rejection_reason}</p>
              </div>
            )}

            {/* Registration ID */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Registration ID</p>
              <p className="font-mono text-lg font-semibold">{registration.id}</p>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              {registration.status === 'pending' && (
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(e) => setAutoRefresh(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Auto-refresh every 5 seconds</span>
                  </label>
                </div>
              )}

              <Button onClick={fetchStatus} variant="outline" className="w-full">
                🔄 Refresh Status
              </Button>

              {registration.status === 'approved' && (
                <Button className="w-full">
                  🔗 Go to Company Dashboard
                </Button>
              )}

              {registration.status === 'rejected' && (
                <Button className="w-full">
                  📝 Submit New Application
                </Button>
              )}

              <Button variant="outline" className="w-full">
                📧 Contact Admin Support
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <strong>What's next if approved?</strong> You'll receive a confirmation email. Use the same credentials to login and start posting jobs.
            </p>
            <p>
              <strong>What if rejected?</strong> Review the rejection reason and contact admin to understand what needs to be corrected.
            </p>
            <p>
              <strong>Pending for too long?</strong> Contact the university admin at admin@gbu.edu
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
