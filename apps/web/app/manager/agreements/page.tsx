'use client';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../../lib/api';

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
  createdBy?: { email: string };
}

export default function ManagerAgreementsPage() {
  const [agreements, setAgreements] = useState<AgreementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAgreements = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/manager/agreements');
      setAgreements(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgreements();
  }, []);

  const decide = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
    const note = prompt('Yönetici notu (opsiyonel)') || undefined;
    await apiFetch(`/manager/agreements/${id}/decision`, {
      method: 'PATCH',
      body: JSON.stringify({ decision, managerNote: note }),
    });
    fetchAgreements();
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">2026 Anlaşma Onayları</h1>
        <p className="text-sm text-gray-600">Saha ekibinden gelen taslakları inceleyip onaylayın.</p>
      </div>

      {error && <div className="bg-red-100 text-red-800 p-2 rounded">{error}</div>}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : (
        <div className="space-y-3">
          {agreements.map((a) => (
            <div key={a.id} className="border rounded p-3 bg-white shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <p className="font-semibold">{a.pharmacy.name}</p>
                  <p className="text-xs text-gray-500">Şablon: {a.template?.name} · {a.template?.year}</p>
                  <p className="text-xs text-gray-500">Saha: {a.createdBy?.email || '—'}</p>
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
              <p className="text-sm"><strong>2025 Notu:</strong> {a.referenceNotes || '—'}</p>
              <p className="text-sm"><strong>2026 Teklifi:</strong> {a.proposedTerms}</p>
              {a.targetNotes && <p className="text-sm"><strong>Hedef:</strong> {a.targetNotes}</p>}
              {a.managerNote && <p className="text-sm"><strong>Yönetici Notu:</strong> {a.managerNote}</p>}
              {a.status === 'PENDING_MANAGER' && (
                <div className="mt-2 space-x-2">
                  <button className="btn" onClick={() => decide(a.id, 'APPROVED')}>
                    Onayla
                  </button>
                  <button className="btn bg-red-600 hover:bg-red-700" onClick={() => decide(a.id, 'REJECTED')}>
                    Reddet
                  </button>
                </div>
              )}
            </div>
          ))}
          {agreements.length === 0 && <p className="text-sm text-gray-600">Gösterilecek kayıt yok.</p>}
        </div>
      )}
    </div>
  );
}
