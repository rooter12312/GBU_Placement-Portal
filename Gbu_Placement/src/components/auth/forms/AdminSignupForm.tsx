import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const AdminSignupForm: React.FC = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', adminKey: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return alert('Passwords do not match');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username, email: form.email, password: form.password, adminKey: form.adminKey })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        if (contentType.includes('application/json')) {
          const errJson = await res.json();
          throw new Error(errJson.message || errJson.error || 'Server error');
        }
        const text = await res.text();
        throw new Error(text || 'Server error');
      }
      const data = await res.json();
      alert('Admin registered. ID: ' + data.id);
      window.location.href = '/';
    } catch (err: any) {
      console.error(err);
      alert('Admin registration failed: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-4">Admin Signup</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
            <div>
              <Label>Username</Label>
              <Input name="username" value={form.username} onChange={handleChange} required />
            </div>
            <div>
              <Label>Email</Label>
              <Input name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div>
              <Label>Password</Label>
              <Input name="password" type="password" value={form.password} onChange={handleChange} required />
            </div>
            <div>
              <Label>Confirm Password</Label>
              <Input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required />
            </div>
            <div>
              <Label>Admin Key</Label>
              <Input name="adminKey" type="text" value={form.adminKey} onChange={handleChange} placeholder="Enter admin key (from .env)" required />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading}>{loading ? 'Registering...' : 'Register as Admin'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSignupForm;
