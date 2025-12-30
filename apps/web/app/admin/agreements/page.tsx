'use client';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../../lib/api';

interface Template {
  id: string;
  name: string;
  year: number;
  terms: string;
  description?: string;
  isActive: boolean;
}

interface AssignmentRow {
  id: string;
  referenceYear: number;
  user: { id: string; email: string };
  pharmacy: { id: string; name: string };
}

interface PharmacyOption {
  id: string;
  name: string;
}

interface SalesUser {
  id: string;
  email: string;
}

export default function AdminAgreementsPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [pharmacies, setPharmacies] = useState<PharmacyOption[]>([]);
  const [salesUsers, setSalesUsers] = useState<SalesUser[]>([]);
  const [templateForm, setTemplateForm] = useState({ name: '', year: 2026, terms: '', description: '' });
  const [assignmentForm, setAssignmentForm] = useState({ userId: '', pharmacyId: '', referenceYear: 2025 });
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const fetchData = async () => {
    setError('');
    try {
      const [tpl, asg, ph, users] = await Promise.all([
        apiFetch('/admin/agreement-templates'),
        apiFetch('/admin/pharmacy-assignments'),
        apiFetch('/admin/pharmacies'),
        apiFetch('/admin/sales-users'),
      ]);
      setTemplates(tpl);
      setAssignments(asg);
      setPharmacies(ph);
      setSalesUsers(users);
      setAssignmentForm((prev) => ({
        ...prev,
        pharmacyId: prev.pharmacyId || ph[0]?.id || '',
        userId: prev.userId || users[0]?.id || '',
      }));
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const createTemplate = async () => {
    await apiFetch('/admin/agreement-templates', { method: 'POST', body: JSON.stringify(templateForm) });
    setToast('Şablon eklendi');
    setTemplateForm({ name: '', year: 2026, terms: '', description: '' });
    fetchData();
  };

  const createAssignment = async () => {
    await apiFetch('/admin/pharmacy-assignments', { method: 'POST', body: JSON.stringify(assignmentForm) });
    setToast('Saha ataması yapıldı');
    fetchData();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">2026 Anlaşma Şartları</h1>
        <p className="text-sm text-gray-600">Şablonları tanımlayın, saha ekibini 2025 eczanelerine atayın.</p>
      </div>
      {toast && <div className="bg-green-100 text-green-800 p-2 rounded">{toast}</div>}
      {error && <div className="bg-red-100 text-red-800 p-2 rounded">{error}</div>}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white shadow rounded p-4 space-y-3">
          <h2 className="font-semibold">Anlaşma Şablonu Oluştur</h2>
          <input className="input" placeholder="Ad" value={templateForm.name} onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })} />
          <input
            className="input"
            type="number"
            placeholder="Yıl"
            value={templateForm.year}
            onChange={(e) => setTemplateForm({ ...templateForm, year: Number(e.target.value) })}
          />
          <textarea
            className="input"
            placeholder="Şartlar"
            value={templateForm.terms}
            onChange={(e) => setTemplateForm({ ...templateForm, terms: e.target.value })}
          />
          <textarea
            className="input"
            placeholder="Açıklama"
            value={templateForm.description}
            onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
          />
          <button className="btn w-full" onClick={createTemplate}>
            Şablon Kaydet
          </button>
          <div className="space-y-2">
            {templates.map((t) => (
              <div key={t.id} className="border rounded p-2">
                <p className="font-medium">{t.name} · {t.year}</p>
                <p className="text-xs text-gray-600">{t.description || 'Açıklama yok'}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white shadow rounded p-4 space-y-3">
          <h2 className="font-semibold">Saha Ataması (2025)</h2>
          <select
            className="input"
            value={assignmentForm.userId}
            onChange={(e) => setAssignmentForm({ ...assignmentForm, userId: e.target.value })}
          >
            {salesUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.email}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={assignmentForm.pharmacyId}
            onChange={(e) => setAssignmentForm({ ...assignmentForm, pharmacyId: e.target.value })}
          >
            {pharmacies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            className="input"
            type="number"
            value={assignmentForm.referenceYear}
            onChange={(e) => setAssignmentForm({ ...assignmentForm, referenceYear: Number(e.target.value) })}
          />
          <button className="btn w-full" onClick={createAssignment}>
            Atamayı Kaydet
          </button>

          <div className="space-y-2 max-h-[240px] overflow-y-auto">
            {assignments.map((a) => (
              <div key={a.id} className="border rounded p-2 text-sm">
                <p className="font-medium">{a.pharmacy.name}</p>
                <p>{a.user.email}</p>
                <p className="text-xs text-gray-600">Referans yılı: {a.referenceYear}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
