import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface Application {
  id: number;
  job_id: number;
  job_title: string;
  company_name: string;
  status: string;
  applied_at: string;
  location: string;
  salary: string;
}

const MyApplications: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/student-login');
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      fetchApplications(userData.id);
    } catch (error) {
      console.error('Failed to parse user data:', error);
      navigate('/student-login');
      return;
    }
  }, [navigate]);

  const fetchApplications = async (studentId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/student/${studentId}/applications`, {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch applications: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.applications) {
        setApplications(data.applications);
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch your applications. Please try again later.',
        variant: 'destructive'
      });
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleWithdraw = async (applicationId: number) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: 'Application withdrawn successfully',
          variant: 'default'
        });
        setApplications(prev => prev.filter(app => app.id !== applicationId));
      } else {
        toast({
          title: 'Error',
          description: data.message || 'Failed to withdraw application',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error withdrawing application:', error);
      toast({
        title: 'Error',
        description: 'An error occurred while withdrawing the application',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Applications</h1>
            <p className="text-muted-foreground">Track your job applications and their status</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
          >
            Back to Dashboard
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">Loading your applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-lg text-muted-foreground mb-4">You haven't applied to any jobs yet.</p>
            <button
              onClick={() => navigate('/jobs')}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Browse Job Postings
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-2xl font-bold text-blue-600">{app.job_title || 'Job Title'}</h2>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(app.status)}`}>
                        {app.status?.charAt(0).toUpperCase() + app.status?.slice(1).toLowerCase() || 'Pending'}
                      </span>
                    </div>
                    <p className="text-lg font-semibold text-gray-700">{app.company_name || 'Company Name'}</p>
                    <div className="flex gap-4 text-sm text-muted-foreground mt-2">
                      {app.location && <span>Location: {app.location}</span>}
                      {app.salary && <span>Salary: {app.salary}</span>}
                      <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <button
                    onClick={() => navigate('/jobs')}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm"
                  >
                    View Job
                  </button>
                  <button
                    onClick={() => handleWithdraw(app.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm"
                  >
                    Withdraw
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {applications.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-900">
              <strong>Status Legend:</strong> 
              <br/>
              🟡 Pending - Your application is being reviewed
              <br/>
              🟢 Approved - Congratulations! You've been selected
              <br/>
              🔴 Rejected - Unfortunately, your application was not selected
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyApplications;