import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const CompanyRegister: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [requiredCourse, setRequiredCourse] = useState("");
  const [minYear, setMinYear] = useState<string | number>("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body = { name, email, contact_person: contactPerson, contact_phone: contactPhone, required_course: requiredCourse, min_year: minYear ? Number(minYear) : null };
      const res = await fetch('/api/company/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'include' });
      const text = await res.text();
      let json: any = null;
      try { json = text ? JSON.parse(text) : null; } catch (err) { console.error('Company register: non-JSON response', err); }
      if (!res.ok) {
        const message = json?.message || json?.error || (text ? `Server responded with non-JSON: ${text.substring(0,200)}` : `Server error (${res.status})`);
        throw new Error(message);
      }
      alert('Company registered with id: ' + (json?.id ?? 'unknown'));
      navigate('/');
    } catch (err: any) {
      alert('Registration failed: ' + (err.message || String(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-lg">
      <h2 className="text-2xl font-bold mb-4">Company Registration</h2>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block mb-1">Company Name</label>
          <input className="w-full p-2 border rounded" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="block mb-1">Email</label>
          <input type="email" className="w-full p-2 border rounded" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Contact Person</label>
          <input className="w-full p-2 border rounded" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Contact Phone</label>
          <input className="w-full p-2 border rounded" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Required Course</label>
          <input className="w-full p-2 border rounded" value={requiredCourse} onChange={(e) => setRequiredCourse(e.target.value)} placeholder="e.g. B.Tech" />
        </div>
        <div>
          <label className="block mb-1">Minimum Year</label>
          <input type="number" min="1" className="w-full p-2 border rounded" value={minYear as any} onChange={(e) => setMinYear(e.target.value)} placeholder="e.g. 3" />
        </div>
        <div>
          <button className="btn btn-primary w-full" type="submit" disabled={loading}>{loading ? 'Registering...' : 'Register Company'}</button>
        </div>
      </form>
    </div>
  );
};

export default CompanyRegister;
