'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Modal from '../../../../components/Modal';
import { apiFetch } from '../../../../lib/api';

interface Patient {
  id: string;
  fullName: string;
  phone?: string;
  notes?: string;
  isActive: boolean;
}

interface TrackingItem {
  id: string;
  title: string;
  status: string;
  dueDate?: string;
}

export default function PatientDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [patient, setPatient] = useState<Patient | null>(null);
  const [items, setItems] = useState<TrackingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ title: '', dueDate: '' });
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const patients = await apiFetch('/eczaci/patients');
      const current = patients.find((p: Patient) => p.id === id);
      setPatient(current);
      const tracks = await apiFetch(`/eczaci/patients/${id}/tracking-items`);
      setItems(tracks);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const addTracking = async () => {
    await apiFetch(`/eczaci/patients/${id}/tracking-items`, { method: 'POST', body: JSON.stringify(form) });
    setAddOpen(false);
    setForm({ title: '', dueDate: '' });
    fetchData();
  };

  const updateStatus = async (itemId: string, status: string) => {
    await apiFetch(`/eczaci/tracking-items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    fetchData();
  };

  if (loading) return <p>Yükleniyor...</p>;
  if (!patient) return <p>Hasta bulunamadı</p>;

  return (
    <div className="space-y-4">
      {error && <div className="text-red-600">{error}</div>}
      <div className="bg-white p-4 rounded shadow">
        <h1 className="text-xl font-semibold">{patient.fullName}</h1>
        <p>Telefon: {patient.phone || '-'}</p>
        <p>Notlar: {patient.notes || '-'}</p>
        <p>Durum: {patient.isActive ? 'Aktif' : 'Pasif'}</p>
        <button className="btn mt-3" onClick={() => setAddOpen(true)}>
          Takip Ekle
        </button>
      </div>

      <div className="bg-white rounded shadow">
        <h2 className="text-lg font-semibold p-4">Takipler</h2>
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-gray-600">Durum: {item.status}</p>
                {item.dueDate && <p className="text-sm">Tarih: {item.dueDate}</p>}
              </div>
              {item.status !== 'DONE' && (
                <button className="btn" onClick={() => updateStatus(item.id, 'DONE')}>
                  Tamamla
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Takip Ekle">
        <div className="space-y-2">
          <input className="input" placeholder="Başlık" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <button className="btn w-full" onClick={addTracking}>
            Kaydet
          </button>
        </div>
      </Modal>
    </div>
  );
}
