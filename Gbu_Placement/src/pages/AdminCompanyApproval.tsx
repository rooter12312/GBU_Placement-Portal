import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

interface Registration {
  id: number;
  company_name: string;
  email: string;
  contact_person: string;
  phone: string;
  gst_cin_number: string;
  hr_contact_name: string;
  hr_contact_email: string;
  hr_contact_phone: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  admin_notes?: string;
  created_at: string;
  reviewed_at?: string;
}

export default function CompanyRegistrationApproval() {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/admin/company-registrations', {
        credentials: 'include'
      });
      const data = await response.json();

      if (data.success) {
        setRegistrations(data.registrations);
      } else {
        toast({
          title: 'Error',
          description: data.message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
      toast({
        title: 'Error',
        description: 'Failed to load registrations',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (registrationId: number) => {
    if (!confirm('Are you sure you want to approve this registration?')) return;

    setApproving(true);
    try {
      const response = await fetch(`/api/admin/company-registrations/${registrationId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ admin_notes: adminNotes })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: 'Company registration approved successfully'
        });
        setAdminNotes('');
        setSelectedReg(null);
        fetchRegistrations();
      } else {
        toast({
          title: 'Error',
          description: data.message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error approving:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve registration',
        variant: 'destructive'
      });
    } finally {
      setApproving(false);
    }
  };

  const handleReject = async (registrationId: number) => {
    if (!rejectionReason.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide a rejection reason',
        variant: 'destructive'
      });
      return;
    }

    if (!confirm('Are you sure you want to reject this registration?')) return;

    setApproving(true);
    try {
      const response = await fetch(`/api/admin/company-registrations/${registrationId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          rejection_reason: rejectionReason,
          admin_notes: adminNotes
        })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: 'Registration rejected successfully'
        });
        setRejectionReason('');
        setAdminNotes('');
        setSelectedReg(null);
        fetchRegistrations();
      } else {
        toast({
          title: 'Error',
          description: data.message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error rejecting:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject registration',
        variant: 'destructive'
      });
    } finally {
      setApproving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">🔄 Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">✅ Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">❌ Rejected</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const pendingRegs = registrations.filter(r => r.status === 'pending');
  const approvedRegs = registrations.filter(r => r.status === 'approved');
  const rejectedRegs = registrations.filter(r => r.status === 'rejected');

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Company Registration Approvals</h1>
        <p className="text-gray-600 mt-2">Review and approve/reject company registrations</p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending">
            🔄 Pending ({pendingRegs.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            ✅ Approved ({approvedRegs.length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            ❌ Rejected ({rejectedRegs.length})
          </TabsTrigger>
        </TabsList>

        {/* Pending Registrations */}
        <TabsContent value="pending" className="space-y-4">
          {pendingRegs.length === 0 ? (
            <Alert>
              <AlertDescription>No pending registrations</AlertDescription>
            </Alert>
          ) : (
            pendingRegs.map(reg => (
              <Card key={reg.id} className="cursor-pointer hover:bg-gray-50">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{reg.company_name}</h3>
                      <p className="text-gray-600">{reg.email}</p>
                      <p className="text-sm text-gray-500 mt-1">GST/CIN: {reg.gst_cin_number}</p>
                    </div>
                    {getStatusBadge(reg.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Contact Person</p>
                      <p className="font-medium">{reg.contact_person}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Contact Phone</p>
                      <p className="font-medium">{reg.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">HR Contact</p>
                      <p className="font-medium">{reg.hr_contact_name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">HR Email</p>
                      <p className="font-medium text-sm">{reg.hr_contact_email}</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => setSelectedReg(reg)}
                    className="w-full"
                    variant="outline"
                  >
                    📋 Review Details
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Approved Registrations */}
        <TabsContent value="approved" className="space-y-4">
          {approvedRegs.length === 0 ? (
            <Alert>
              <AlertDescription>No approved registrations yet</AlertDescription>
            </Alert>
          ) : (
            approvedRegs.map(reg => (
              <Card key={reg.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{reg.company_name}</h3>
                      <p className="text-gray-600">{reg.email}</p>
                      <p className="text-sm text-green-600 mt-2">
                        ✅ Approved on {new Date(reg.reviewed_at || '').toLocaleDateString()}
                      </p>
                    </div>
                    {getStatusBadge(reg.status)}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Rejected Registrations */}
        <TabsContent value="rejected" className="space-y-4">
          {rejectedRegs.length === 0 ? (
            <Alert>
              <AlertDescription>No rejected registrations</AlertDescription>
            </Alert>
          ) : (
            rejectedRegs.map(reg => (
              <Card key={reg.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{reg.company_name}</h3>
                      <p className="text-gray-600">{reg.email}</p>
                      <p className="text-sm text-red-600 mt-2">
                        ❌ Reason: {reg.rejection_reason}
                      </p>
                    </div>
                    {getStatusBadge(reg.status)}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Review Modal */}
      {selectedReg && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Review Registration</CardTitle>
              <CardDescription>{selectedReg.company_name}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Company Details */}
              <div className="space-y-2">
                <h4 className="font-semibold">Company Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Company Name:</span>
                    <p className="font-medium">{selectedReg.company_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium">{selectedReg.email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">GST/CIN:</span>
                    <p className="font-medium">{selectedReg.gst_cin_number}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Contact Phone:</span>
                    <p className="font-medium">{selectedReg.phone}</p>
                  </div>
                </div>
              </div>

              {/* HR Details */}
              <div className="space-y-2">
                <h4 className="font-semibold">HR Contact Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">HR Contact Name:</span>
                    <p className="font-medium">{selectedReg.hr_contact_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">HR Email:</span>
                    <p className="font-medium">{selectedReg.hr_contact_email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">HR Phone:</span>
                    <p className="font-medium">{selectedReg.hr_contact_phone}</p>
                  </div>
                </div>
              </div>

              {/* Admin Notes */}
              <div>
                <label className="text-sm font-medium">Admin Notes (Optional)</label>
                <Textarea
                  placeholder="Add notes for this registration..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="mt-2"
                />
              </div>

              {selectedReg.status === 'pending' && (
                <>
                  {/* Rejection Reason */}
                  <div>
                    <label className="text-sm font-medium">Rejection Reason (if rejecting)</label>
                    <Textarea
                      placeholder="Specify why registration is being rejected..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="mt-2"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedReg(null)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(selectedReg.id)}
                      disabled={approving}
                    >
                      {approving ? 'Rejecting...' : '❌ Reject'}
                    </Button>
                    <Button
                      onClick={() => handleApprove(selectedReg.id)}
                      disabled={approving}
                    >
                      {approving ? 'Approving...' : '✅ Approve'}
                    </Button>
                  </div>
                </>
              )}

              {selectedReg.status !== 'pending' && (
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedReg(null)}
                  >
                    Close
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
