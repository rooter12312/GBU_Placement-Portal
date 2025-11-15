import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/use-toast';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [students, setStudents] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'companies' | 'jobs' | 'applications' | 'notifications'>('overview');

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    try {
      const [sRes, cRes, jRes, nRes, aRes] = await Promise.all([
        fetch('/api/admin/students', { credentials: 'include' }),
        fetch('/api/admin/companies', { credentials: 'include' }),
        fetch('/api/jobs', { credentials: 'include' }),
        fetch('/api/admin/notifications', { credentials: 'include' }),
        fetch('/api/admin/applications', { credentials: 'include' })
      ]);
      const sJson = await sRes.json();
      const cJson = await cRes.json();
      const jJson = await jRes.json();
      const nJson = await nRes.json();
      const aJson = await aRes.json();
      if (sJson.success) setStudents(sJson.students || []);
      if (cJson.success) setCompanies(cJson.companies || []);
      if (jJson.success) setJobs(jJson.jobs || []);
      if (nJson.success) setNotifications(nJson.notifications || []);
      if (aJson.success) setApplications(aJson.applications || []);
    } catch (e) {
      console.error('Fetch admin lists error', e);
    }
  };

  const deleteStudent = async (id: number) => {
    if (!confirm('Delete student?')) return;
    await fetch(`/api/admin/student/${id}`, { method: 'DELETE', credentials: 'include' });
    fetchLists();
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

  const handlePostNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationTitle.trim() || !notificationMessage.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Title and message are required',
        variant: 'destructive'
      });
      return;
    }
    setIsPosting(true);
    try {
      const url = editingId ? `/api/admin/notifications/${editingId}` : '/api/admin/notifications';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: notificationTitle, message: notificationMessage })
      });
      const json = await res.json();
      if (json.success) {
        setNotificationTitle('');
        setNotificationMessage('');
        setEditingId(null);
        fetchLists();
        toast({
          title: 'Success',
          description: editingId ? 'Notification updated successfully' : 'Notification posted successfully',
          variant: 'default'
        });
      } else {
        toast({
          title: 'Error',
          description: json.message || 'Failed to post notification',
          variant: 'destructive'
        });
      }
    } catch (e) {
      console.error('Notification error:', e);
      toast({
        title: 'Error',
        description: 'An error occurred while posting notification',
        variant: 'destructive'
      });
    } finally {
      setIsPosting(false);
    }
  };

  const deleteNotification = async (id: number) => {
    if (!confirm('Delete notification?')) return;
    await fetch(`/api/admin/notifications/${id}`, { method: 'DELETE', credentials: 'include' });
    fetchLists();
  };

  const editNotification = (notification: any) => {
    setEditingId(notification.id);
    setNotificationTitle(notification.title);
    setNotificationMessage(notification.message);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNotificationTitle('');
    setNotificationMessage('');
  };

  const deleteCompany = async (id: number) => {
    if (!confirm('Delete company?')) return;
    await fetch(`/api/admin/company/${id}`, { method: 'DELETE', credentials: 'include' });
    fetchLists();
  };

  const deleteJob = async (id: number) => {
    if (!confirm('Delete job?')) return;
    await fetch(`/api/jobs/${id}`, { method: 'DELETE', credentials: 'include' });
    fetchLists();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Admin Dashboard</h2>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="text-sm text-gray-600 mb-2">Total Students</div>
          <div className="text-3xl font-bold text-blue-600">{students.length}</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="text-sm text-gray-600 mb-2">Total Companies</div>
          <div className="text-3xl font-bold text-green-600">{companies.length}</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <div className="text-sm text-gray-600 mb-2">Active Jobs</div>
          <div className="text-3xl font-bold text-purple-600">{jobs.length}</div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <div className="text-sm text-gray-600 mb-2">Applications</div>
          <div className="text-3xl font-bold text-orange-600">{applications.length}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b mb-6 flex gap-2 overflow-x-auto">
        {(['overview', 'students', 'companies', 'jobs', 'applications', 'notifications'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium transition whitespace-nowrap ${
              activeTab === tab
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">Quick Stats</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div><p className="text-gray-600">Students Registered: <span className="font-bold text-lg">{students.length}</span></p></div>
              <div><p className="text-gray-600">Companies Registered: <span className="font-bold text-lg">{companies.length}</span></p></div>
              <div><p className="text-gray-600">Jobs Posted: <span className="font-bold text-lg">{jobs.length}</span></p></div>
              <div><p className="text-gray-600">Total Applications: <span className="font-bold text-lg">{applications.length}</span></p></div>
            </div>
          </div>
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <section>
          <h3 className="text-lg font-semibold mb-4">Students ({students.length})</h3>
          {students.length === 0 ? (<p className="text-sm text-muted-foreground">No students found.</p>) : (
            <div className="space-y-2">
              {students.map(s => (
                <div key={s.id} className="p-3 border rounded flex justify-between">
                  <div>
                    <div className="font-semibold">{s.username} ({s.email})</div>
                    <div className="text-sm text-muted-foreground">ID: {s.id} • Roll: {s.roll_no || 'N/A'} • Course: {s.course || 'N/A'}</div>
                  </div>
                  <div>
                    <button className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700" onClick={() => deleteStudent(s.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Companies Tab */}
      {activeTab === 'companies' && (
        <section>
          <h3 className="text-lg font-semibold mb-4">Companies ({companies.length})</h3>
          {companies.length === 0 ? (<p className="text-sm text-muted-foreground">No companies found.</p>) : (
            <div className="space-y-2">
              {companies.map(c => (
                <div key={c.id} className="p-3 border rounded flex justify-between">
                  <div>
                    <div className="font-semibold">{c.name} ({c.email})</div>
                    <div className="text-sm text-muted-foreground">ID: {c.id} • Contact: {c.contact_person || 'N/A'} • Phone: {c.phone || 'N/A'}</div>
                  </div>
                  <div>
                    <button className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700" onClick={() => deleteCompany(c.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Jobs Tab */}
      {activeTab === 'jobs' && (
        <section>
          <h3 className="text-lg font-semibold mb-4">Jobs ({jobs.length})</h3>
          {jobs.length === 0 ? (<p className="text-sm text-muted-foreground">No jobs posted.</p>) : (
            <div className="space-y-2">
              {jobs.map(j => (
                <div key={j.id} className="p-3 border rounded flex justify-between">
                  <div>
                    <div className="font-semibold text-blue-600">{j.title}</div>
                    <div className="text-sm text-muted-foreground">Company: {j.company_name} • Location: {j.location} • Salary: {j.salary}</div>
                  </div>
                  <div>
                    <button className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700" onClick={() => deleteJob(j.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <section>
          <h3 className="text-lg font-semibold mb-4">Applications ({applications.length})</h3>
          {applications.length === 0 ? (<p className="text-sm text-muted-foreground">No applications found.</p>) : (
            <div className="space-y-2">
              {applications.map(a => (
                <div key={a.id} className="p-3 border rounded flex justify-between items-start">
                  <div>
                    <div className="font-semibold">Application #{a.id}</div>
                    <div className="text-sm text-muted-foreground">Job: {a.job_title || 'N/A'} • Status: {a.status}</div>
                    <div className="text-xs text-gray-500">Applied: {new Date(a.applied_at).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <section className="mb-8 p-4 border rounded-lg bg-blue-50">
          <h3 className="text-lg font-semibold mb-4 text-blue-900">📢 Post Admin Notification</h3>
          <form onSubmit={handlePostNotification} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Notification Title</label>
              <input
                type="text"
                value={notificationTitle}
                onChange={(e) => setNotificationTitle(e.target.value)}
                placeholder="e.g., Career Fair 2024 Registration Open"
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea
                value={notificationMessage}
                onChange={(e) => setNotificationMessage(e.target.value)}
                placeholder="Enter the notification message..."
                rows={4}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="flex gap-2">
              <button 
                type="submit"
                disabled={isPosting}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-400 transition"
              >
                {isPosting ? (editingId ? 'Updating...' : 'Posting...') : (editingId ? 'Update Notification' : 'Post Notification')}
              </button>
              {editingId && (
                <button 
                  type="button"
                  onClick={cancelEdit}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {notifications.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-semibold mb-3 text-blue-900">Recent Notifications ({notifications.length})</h4>
              <div className="space-y-2">
                {notifications.map(n => (
                  <div key={n.id} className="p-3 bg-white border rounded flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{n.title}</div>
                      <div className="text-sm text-gray-700 mt-1">{n.message.substring(0, 100)}...</div>
                      <div className="text-xs text-gray-500 mt-1">{new Date(n.created_at).toLocaleDateString()}</div>
                    </div>
                    <div className="flex gap-2 ml-2">
                      <button 
                        onClick={() => editNotification(n)}
                        className="px-3 py-1 bg-amber-500 text-white text-sm rounded hover:bg-amber-600 transition"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => deleteNotification(n.id)}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default AdminDashboard;
