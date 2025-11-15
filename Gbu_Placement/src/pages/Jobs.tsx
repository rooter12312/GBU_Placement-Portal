import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  salary: string;
  requirements: string;
  company_name: string;
  created_at: string;
}

const Jobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/student-login');
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error('Failed to parse user data:', error);
      navigate('/student-login');
      return;
    }

    fetchJobs();
  }, [navigate]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/jobs', {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch jobs: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.jobs) {
        setJobs(data.jobs);
      } else {
        toast({
          title: 'Warning',
          description: data.message || 'No jobs found',
          variant: 'default'
        });
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch jobs. Please try again later.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId: number) => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'Please login to apply for jobs',
        variant: 'destructive'
      });
      return;
    }

    try {
      const response = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user.id,
          jobId: jobId
        }),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: 'Success',
          description: 'Application submitted successfully!',
          variant: 'default'
        });
      } else {
        toast({
          title: 'Error',
          description: data.message || 'Failed to apply for job',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error applying for job:', error);
      toast({
        title: 'Error',
        description: 'An error occurred while applying. Please try again.',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Job Postings</h1>
            <p className="text-muted-foreground">Browse and apply to available positions</p>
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
            <p className="text-lg text-muted-foreground">Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-lg text-muted-foreground">No jobs available at the moment.</p>
            <p className="text-sm text-muted-foreground mt-2">Check back later for new opportunities.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-blue-600 mb-2">{job.title}</h2>
                    <p className="text-lg font-semibold text-gray-700 mb-1">{job.company_name}</p>
                    <div className="flex gap-4 text-sm text-muted-foreground mt-2">
                      <span>Location: {job.location}</span>
                      <span>Salary: {job.salary}</span>
                      <span>Posted: {new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">{job.description}</p>
                </div>

                {job.requirements && (
                  <div className="mb-4">
                    <h3 className="font-semibold mb-2">Requirements</h3>
                    <p className="text-gray-700 text-sm leading-relaxed">{job.requirements}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => handleApply(job.id)}
                    className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-medium"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
