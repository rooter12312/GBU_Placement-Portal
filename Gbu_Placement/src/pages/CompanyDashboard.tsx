import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/use-toast';
import { Briefcase, Users, Eye, EyeOff, X } from 'lucide-react';

const CompanyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [companyInfo, setCompanyInfo] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'post-job' | 'my-jobs' | 'applicants'>('overview');
  const [form, setForm] = useState({ title: '', description: '', location: '', salary: '', requirements: '' });
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [editingCompany, setEditingCompany] = useState(false);
  const [companyForm, setCompanyForm] = useState({ name: '', email: '', phone: '', contact_person: '' });

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (raw) {
      try {
        const u = JSON.parse(raw);
        if (u && u.userType === 'company') {
          setUserId(u.id);
          setCompanyForm({ name: u.username || '', email: u.email || '', phone: '', contact_person: '' });
        }
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (userId) {
      fetchJobs();
      fetchApplicants();
      fetchCompanyInfo();
    }
  }, [userId]);

  const fetchCompanyInfo = async () => {
    try {
      const res = await fetch(`/api/company/${userId}`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) setCompanyInfo(data.company);
    } catch (e) {
      console.error('Fetch company info error', e);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch(`/api/company/${userId}/jobs`, { credentials: 'include' });
      const text = await res.text();
      let data: any;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = { success: false, message: 'Invalid JSON from server', raw: text }; }

      if (!res.ok) {
        console.error('Failed fetching jobs:', res.status, data);
        setJobs([]);
        return;
      }

      if (data && data.success) setJobs(data.jobs || []);
    } catch (e) {
      console.error('Fetch jobs error', e);
    }
  };

  const fetchApplicants = async () => {
    try {
      const res = await fetch(`/api/company/${userId}/applicants`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) setApplicants(data.applicants || []);
    } catch (e) {
      console.error('Fetch applicants error', e);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCompanyForm({ ...companyForm, [e.target.name]: e.target.value });
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
      variant: 'default'
    });
    navigate('/');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return alert('Please login as company');
    if (!form.title) return alert('Title required');
    setLoading(true);
    try {
      const res = await fetch('/api/company/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId: userId, ...form }),
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        setForm({ title: '', description: '', location: '', salary: '', requirements: '' });
        fetchJobs();
        toast({
          title: 'Success',
          description: 'Job posted successfully!',
          variant: 'default'
        });
      } else {
        toast({
          title: 'Error',
          description: data.message || 'Failed to post job',
          variant: 'destructive'
        });
      }
    } catch (e) {
      console.error(e);
      toast({
        title: 'Error',
        description: 'Network error',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this job?')) return;
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        fetchJobs();
        toast({
          title: 'Success',
          description: 'Job deleted successfully',
          variant: 'default'
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateApplicationStatus = async (applicationId: number, newStatus: 'Approved' | 'Rejected' | 'Pending') => {
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        fetchApplicants();
        toast({
          title: 'Success',
          description: `Application ${newStatus.toLowerCase()}`,
          variant: 'default'
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <Briefcase className="h-16 w-16 mx-auto text-blue-600 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Company Dashboard</h2>
          <p className="text-gray-600 mb-6">Please login as a company to manage jobs and view applicants.</p>
          <button
            onClick={() => navigate('/company-login')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Login as Company
          </button>
        </div>
      </div>
    );
  }

  const totalApplications = applicants.length;
  const approvedApplications = applicants.filter(a => a.status === 'Approved').length;
  const pendingApplications = applicants.filter(a => a.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold mb-2">{companyInfo?.name || 'Company Dashboard'}</h1>
              <p className="text-blue-100">{companyInfo?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
            <div className="text-sm text-gray-600 mb-2">Active Jobs</div>
            <div className="text-3xl font-bold text-blue-600">{jobs.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
            <div className="text-sm text-gray-600 mb-2">Total Applications</div>
            <div className="text-3xl font-bold text-green-600">{totalApplications}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-600">
            <div className="text-sm text-gray-600 mb-2">Pending Review</div>
            <div className="text-3xl font-bold text-yellow-600">{pendingApplications}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
            <div className="text-sm text-gray-600 mb-2">Approved</div>
            <div className="text-3xl font-bold text-purple-600">{approvedApplications}</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="flex border-b">
            {(['overview', 'post-job', 'my-jobs', 'applicants'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 font-medium transition ${
                  activeTab === tab
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab === 'overview' && 'Overview'}
                {tab === 'post-job' && 'Post Job'}
                {tab === 'my-jobs' && 'My Jobs'}
                {tab === 'applicants' && 'Applicants'}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6">Welcome to Your Dashboard</h2>
              <div className="space-y-6">
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => setActiveTab('post-job')}
                      className="p-4 bg-white rounded-lg border-2 border-blue-600 text-blue-600 font-semibold hover:bg-blue-50 transition"
                    >
                      Post a New Job
                    </button>
                    <button
                      onClick={() => setActiveTab('my-jobs')}
                      className="p-4 bg-white rounded-lg border-2 border-green-600 text-green-600 font-semibold hover:bg-green-50 transition"
                    >
                      View My Jobs
                    </button>
                    <button
                      onClick={() => setActiveTab('applicants')}
                      className="p-4 bg-white rounded-lg border-2 border-purple-600 text-purple-600 font-semibold hover:bg-purple-50 transition"
                    >
                      Review Applicants
                    </button>
                  </div>
                </div>

                <div className="bg-indigo-50 rounded-lg p-6 border border-indigo-200">
                  <h3 className="text-lg font-semibold text-indigo-900 mb-4">Company Information</h3>
                  {!editingCompany ? (
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm text-gray-600">Company Name</div>
                        <div className="font-semibold">{companyInfo?.name}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Email</div>
                        <div className="font-semibold">{companyInfo?.email}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Phone</div>
                        <div className="font-semibold">{companyInfo?.phone || 'Not provided'}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Contact Person</div>
                        <div className="font-semibold">{companyInfo?.contact_person || 'Not provided'}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="text"
                        name="phone"
                        placeholder="Phone"
                        value={companyForm.phone}
                        onChange={handleCompanyChange}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        name="contact_person"
                        placeholder="Contact Person Name"
                        value={companyForm.contact_person}
                        onChange={handleCompanyChange}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Post Job Tab */}
          {activeTab === 'post-job' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6">Post a New Job</h2>
              <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g., Senior Software Developer"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the job role and responsibilities..."
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="e.g., Delhi, Remote"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Salary *</label>
                    <input
                      name="salary"
                      value={form.salary}
                      onChange={handleChange}
                      placeholder="e.g., 5-8 LPA"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Requirements</label>
                  <textarea
                    name="requirements"
                    value={form.requirements}
                    onChange={handleChange}
                    placeholder="e.g., 2+ years experience, knowledge of React, Node.js..."
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition font-medium"
                >
                  {loading ? 'Posting...' : 'Post Job'}
                </button>
              </form>
            </div>
          )}

          {/* My Jobs Tab */}
          {activeTab === 'my-jobs' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6">My Posted Jobs ({jobs.length})</h2>
              {jobs.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600 mb-4">No jobs posted yet.</p>
                  <button
                    onClick={() => setActiveTab('post-job')}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Post Your First Job
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map((j) => (
                    <div key={j.id} className="bg-white border rounded-lg p-6 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-blue-600 mb-2">{j.title}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <span>Location: {j.location}</span>
                            <span>Salary: {j.salary}</span>
                            <span>Posted: {new Date(j.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDelete(j.id)}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-gray-700 mb-3">{j.description}</p>
                      {j.requirements && (
                        <div className="bg-gray-50 rounded p-3 text-sm">
                          <strong>Requirements:</strong> {j.requirements}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Applicants Tab */}
          {activeTab === 'applicants' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6">Applications ({totalApplications})</h2>
              {applicants.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600">No applications yet. Post more jobs to attract candidates!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applicants.map((app) => (
                    <div key={app.id} className="bg-white border rounded-lg p-6 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900">{app.student_name}</h3>
                          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                            <span>Email: {app.student_email}</span>
                            <span>Job: {app.job_title}</span>
                            <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className={`px-4 py-2 rounded-lg font-semibold ${
                          app.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          app.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {app.status}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => handleUpdateApplicationStatus(app.id, 'Approved')}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleUpdateApplicationStatus(app.id, 'Rejected')}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleUpdateApplicationStatus(app.id, 'Pending')}
                          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition text-sm font-medium"
                        >
                          Pending
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;
