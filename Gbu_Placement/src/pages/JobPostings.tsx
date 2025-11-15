import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface JobPosting {
  id: number;
  title: string;
  company_name: string;
  job_type: 'full-time' | 'part-time' | 'internship';
  location: string;
  required_course?: string;
  min_year?: number;
  application_deadline: string;
  salary_range?: string;
}

const JobPostings: React.FC = () => {
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobPostings();
  }, []);

  const fetchJobPostings = async () => {
    try {
      const response = await fetch('/api/job-postings');
      if (!response.ok) {
        throw new Error('Failed to fetch job postings');
      }
      const data = await response.json();
      setJobPostings(data.job_postings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getJobTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'full-time':
        return 'bg-green-500';
      case 'part-time':
        return 'bg-blue-500';
      case 'internship':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading job postings...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Available Positions</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {jobPostings.map((job) => (
          <Card key={job.id} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">{job.title}</h2>
                  <p className="text-gray-600">{job.company_name}</p>
                </div>
                <Badge className={getJobTypeBadgeColor(job.job_type)}>
                  {job.job_type.replace('-', ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="space-y-2">
                <p><span className="font-medium">Location:</span> {job.location}</p>
                {job.required_course && (
                  <p><span className="font-medium">Required Course:</span> {job.required_course}</p>
                )}
                {job.min_year && (
                  <p><span className="font-medium">Minimum Year:</span> {job.min_year}</p>
                )}
                {job.salary_range && (
                  <p><span className="font-medium">Salary Range:</span> {job.salary_range}</p>
                )}
                <p><span className="font-medium">Apply by:</span> {new Date(job.application_deadline).toLocaleDateString()}</p>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button 
                className="w-full"
                onClick={() => navigate(`/job-postings/${job.id}`)}
              >
                View Details
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      {jobPostings.length === 0 && (
        <div className="text-center text-gray-500 mt-8">
          No job postings available at the moment.
        </div>
      )}
    </div>
  );
};

export default JobPostings;