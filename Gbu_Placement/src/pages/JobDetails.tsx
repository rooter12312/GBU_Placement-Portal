import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

interface JobPosting {
  id: number;
  title: string;
  company_name: string;
  company_email: string;
  contact_person: string;
  contact_phone: string;
  description: string;
  job_type: 'full-time' | 'part-time' | 'internship';
  location: string;
  required_course?: string;
  min_year?: number;
  min_cgpa?: number;
  application_deadline: string;
  salary_range?: string;
}

interface EligibilityResponse {
  eligible: boolean;
  has_applied: boolean;
  criteria: {
    course: boolean;
    year: boolean;
    deadline: boolean;
  };
  message: string;
}

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<JobPosting | null>(null);
  const [eligibility, setEligibility] = useState<EligibilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJobDetails();
    checkEligibility();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const response = await fetch(`/api/job-postings/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch job details');
      }
      const data = await response.json();
      setJob(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const checkEligibility = async () => {
    try {
      const response = await fetch(`/api/job-postings/${id}/check-eligibility`);
      if (!response.ok) {
        throw new Error('Failed to check eligibility');
      }
      const data = await response.json();
      setEligibility(data);
    } catch (err) {
      console.error('Error checking eligibility:', err);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      const response = await fetch(`/api/job-postings/${id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to submit application');
      }

      const data = await response.json();
      alert('Application submitted successfully!');
      checkEligibility(); // Refresh eligibility status
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading job details...</div>;
  }

  if (error || !job) {
    return (
      <div className="container mx-auto py-8">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error || 'Job not found'}</AlertDescription>
        </Alert>
        <Button className="mt-4" onClick={() => navigate('/job-postings')}>
          Back to Job Postings
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Button variant="outline" className="mb-4" onClick={() => navigate('/job-postings')}>
        ← Back to Job Postings
      </Button>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold">{job.title}</h1>
              <p className="text-xl text-gray-600">{job.company_name}</p>
            </div>
            <Badge className={
              job.job_type === 'full-time' ? 'bg-green-500' :
              job.job_type === 'part-time' ? 'bg-blue-500' :
              'bg-purple-500'
            }>
              {job.job_type.replace('-', ' ')}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h2 className="text-lg font-semibold mb-2">Job Details</h2>
              <div className="space-y-2">
                <p><span className="font-medium">Location:</span> {job.location}</p>
                {job.salary_range && (
                  <p><span className="font-medium">Salary Range:</span> {job.salary_range}</p>
                )}
                <p><span className="font-medium">Application Deadline:</span> {new Date(job.application_deadline).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-2">Requirements</h2>
              <div className="space-y-2">
                {job.required_course && (
                  <p><span className="font-medium">Required Course:</span> {job.required_course}</p>
                )}
                {job.min_year && (
                  <p><span className="font-medium">Minimum Year:</span> {job.min_year}</p>
                )}
                {job.min_cgpa && (
                  <p><span className="font-medium">Minimum CGPA:</span> {job.min_cgpa}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2">Job Description</h2>
            <p className="whitespace-pre-wrap">{job.description}</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2">Company Contact</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Contact Person:</span> {job.contact_person}</p>
              <p><span className="font-medium">Email:</span> {job.company_email}</p>
              <p><span className="font-medium">Phone:</span> {job.contact_phone}</p>
            </div>
          </div>

          {eligibility && (
            <Alert variant={eligibility.eligible ? 'default' : 'destructive'}>
              <AlertTitle>{eligibility.eligible ? 'You are eligible to apply!' : 'Not Eligible'}</AlertTitle>
              <AlertDescription>
                {eligibility.message}
                {!eligibility.eligible && (
                  <ul className="mt-2 list-disc list-inside">
                    {!eligibility.criteria.course && <li>Course requirement not met</li>}
                    {!eligibility.criteria.year && <li>Year requirement not met</li>}
                    {!eligibility.criteria.deadline && <li>Application deadline has passed</li>}
                  </ul>
                )}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="border-t pt-4">
          <Button
            className="w-full"
            disabled={!eligibility?.eligible || eligibility?.has_applied || applying}
            onClick={handleApply}
          >
            {applying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting Application...
              </>
            ) : eligibility?.has_applied ? (
              'Already Applied'
            ) : eligibility?.eligible ? (
              'Apply Now'
            ) : (
              'Not Eligible'
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default JobDetails;