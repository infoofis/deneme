'use client';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../../../lib/api';

interface Assignment {
  id: string;
  referenceYear: number;
  referenceData?: Record<string, any>;
  pharmacy: { id: string; name: string; city?: string; district?: string };
}

interface AgreementTemplate {
  id: string;
  name: string;
  year: number;
  terms: string;
  description?: string;
}

interface AgreementRow {
  id: string;
  referenceYear: number;
  referenceNotes?: string;
  proposedTerms: string;
  targetNotes?: string;
  status: string;
  managerNote?: string;
  pharmacy: { id: string; name: string };
  template: { id: string; name: string; year: number };
  createdAt: string;
}

export default function SalesAgreementsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [templates, setTemplates] = useState<AgreementTemplate[]>([]);
  const [agreements, setAgreements] = useState<AgreementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ pharmacyId: '', templateId: '', referenceNotes: '', proposedTerms: '', targetNotes: '' });

  const selectedAssignment = useMemo(() => assignments.find((a) => a.pharmacy.id === form.pharmacyId), [assignments, form.pharmacyId]);
  const selectedTemplate = useMemo(() => templates.find((t) => t.id === form.templateId), [templates, form.templateId]);

  useEffect(() => {
    const load = async () => {
      try {
        const [ass, temps, ags] = await Promise.all([
          apiFetch('/sales/pharmacies'),
          apiFetch('/sales/agreement-templates?year=2026'),
          apiFetch('/sales/agreements'),
        ]);
        setAssignments(ass);
        setTemplates(temps);
        setAgreements(ags);
        setForm((prev) => ({
          ...prev,
          pharmacyId: prev.pharmacyId || ass[0]?.pharmacy.id || '',
          templateId: prev.templateId || temps[0]?.id || '',
          proposedTerms: prev.proposedTerms || temps[0]?.terms || '',
        }));
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (selectedTemplate && !form.proposedTerms) {
      setForm((prev) => ({ ...prev, proposedTerms: selectedTemplate.terms }));
    }
  }, [selectedTemplate, form.proposedTerms]);

  const submit = async () => {
    if (!form.pharmacyId || !form.templateId) return;
    setSaving(true);
    setToast('');
    setError('');
    try {
      await apiFetch('/sales/agreements', { method: 'POST', body: JSON.stringify(form) });
      setToast('Anlaşma taslağı yöneticinize gönderildi.');
      setForm((prev) => ({ ...prev, referenceNotes: '', proposedTerms: selectedTemplate?.terms || '', targetNotes: '' }));
      const ags = await apiFetch('/sales/agreements');
      setAgreements(ags);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Yükleniyor...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">2026 Anlaşmaları</h1>
          <p className="text-sm text-gray-600">2025 saha verilerine göre atandığınız eczaneler için teklif oluşturun.</p>
        </div>
      </div>

      {toast && <div className="bg-green-100 text-green-800 p-3 rounded">{toast}</div>}
      {error && <div className="bg-red-100 text-red-800 p-3 rounded">{error}</div>}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white shadow rounded p-4 space-y-3">
          <h2 className="text-lg font-semibold">Yeni 2026 Anlaşması</h2>
          <label className="block text-sm font-medium">Eczane (2025 ataması)</label>
          <select
            className="input"
            value={form.pharmacyId}
            onChange={(e) => setForm({ ...form, pharmacyId: e.target.value })}
          >
            {assignments.map((a) => (
              <option key={a.id} value={a.pharmacy.id}>
                {a.pharmacy.name} · {a.referenceYear}
                {a.pharmacy.city ? ` · ${a.pharmacy.city}` : ''}
              </option>
            ))}
          </select>

          {selectedAssignment && (
            <p className="text-xs text-gray-600">2025 referans notu: {selectedAssignment.referenceData?.note || '—'}</p>
          )}

          <label className="block text-sm font-medium">Admin Şartları</label>
          <select
            className="input"
            value={form.templateId}
            onChange={(e) => setForm({ ...form, templateId: e.target.value, proposedTerms: templates.find((t) => t.id === e.target.value)?.terms || '' })}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} (Yıl {t.year})
              </option>
            ))}
          </select>
          {selectedTemplate?.description && <p className="text-xs text-gray-500">{selectedTemplate.description}</p>}

          <label className="block text-sm font-medium">2025 Notu</label>
          <textarea
            className="input"
            placeholder="Geçen yıl verileri / stok / özel koşullar"
            value={form.referenceNotes}
            onChange={(e) => setForm({ ...form, referenceNotes: e.target.value })}
          />

          <label className="block text-sm font-medium">2026 Önerilen Şartlar</label>
          <textarea
            className="input h-32"
            value={form.proposedTerms}
            onChange={(e) => setForm({ ...form, proposedTerms: e.target.value })}
          />

          <label className="block text-sm font-medium">Hedef/Not</label>
          <textarea
            className="input"
            placeholder="Satış hedefi, kampanya bağları vb."
            value={form.targetNotes}
            onChange={(e) => setForm({ ...form, targetNotes: e.target.value })}
          />

          <button className="btn w-full" onClick={submit} disabled={saving}>
            {saving ? 'Gönderiliyor...' : 'Yönetici Onayına Gönder'}
          </button>
        </div>

        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold mb-2">Gönderilen Anlaşmalar</h2>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
            {agreements.map((a) => (
              <div key={a.id} className="border rounded p-3">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{a.pharmacy.name}</p>
                    <p className="text-xs text-gray-500">Şablon: {a.template?.name}</p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      a.status === 'APPROVED'
                        ? 'bg-green-100 text-green-800'
                        : a.status === 'REJECTED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1">2025 Referans: {a.referenceNotes || '—'}</p>
                <p className="text-xs text-gray-600 mt-1">2026 Teklif: {a.proposedTerms}</p>
                {a.managerNote && <p className="text-xs text-gray-600 mt-1">Yönetici Notu: {a.managerNote}</p>}
              </div>
            ))}
            {agreements.length === 0 && <p className="text-sm text-gray-600">Henüz anlaşma göndermediniz.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
