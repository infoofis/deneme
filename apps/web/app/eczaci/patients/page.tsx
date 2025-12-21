'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Modal from '../../../components/Modal';
import { apiFetch } from '../../../lib/api';

interface Patient {
  id: string;
  fullName: string;
  phone?: string;
  notes?: string;
  isActive: boolean;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', notes: '' });
  const [error, setError] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/eczaci/patients');
      setPatients(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const createPatient = async () => {
    await apiFetch('/eczaci/patients', { method: 'POST', body: JSON.stringify(form) });
    setCreateOpen(false);
    setForm({ fullName: '', phone: '', notes: '' });
    fetchPatients();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Hastalar</h1>
        <button className="btn" onClick={() => setCreateOpen(true)}>
          Hasta Ekle
        </button>
      </div>
      {error && <div className="text-red-600">{error}</div>}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : (
        <div className="bg-white rounded shadow">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="p-2">İsim</th>
                <th className="p-2">Telefon</th>
                <th className="p-2">Aktif</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="p-2">
                    <Link className="text-blue-600" href={`/eczaci/patients/${p.id}`}>
                      {p.fullName}
                    </Link>
                  </td>
                  <td className="p-2">{p.phone || '-'}</td>
                  <td className="p-2">{p.isActive ? 'Aktif' : 'Pasif'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Hasta Ekle">
        <div className="space-y-2">
          <input className="input" placeholder="Ad Soyad" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input className="input" placeholder="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <textarea
            className="input"
            placeholder="Notlar"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button className="btn w-full" onClick={createPatient}>
            Kaydet
          </button>
        </div>
      </Modal>
    </div>
  );
}
