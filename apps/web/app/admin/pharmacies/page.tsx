'use client';
import { useEffect, useState } from 'react';
import { apiFetch, getToken, clearToken } from '../../../lib/api';
import Modal from '../../../components/Modal';

interface Pharmacy {
  id: string;
  name: string;
  ownerName: string;
  address?: string;
  district?: string;
  city?: string;
  phone?: string;
  email: string;
  isActive: boolean;
  patientCount?: number;
  trackingCount?: number;
}

export default function PharmaciesPage() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createModal, setCreateModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [pendingId, setPendingId] = useState('');
  const [otp, setOtp] = useState('');
  const [form, setForm] = useState({ name: '', ownerName: '', email: '', phone: '', userPassword: '' });
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!getToken()) return;
    fetchPharmacies();
  }, []);

  const fetchPharmacies = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/admin/pharmacies');
      setPharmacies(data);
    } catch (err: any) {
      setError(err.message);
      if (err.message.includes('Unauthorized')) clearToken();
    } finally {
      setLoading(false);
    }
  };

  const submitCreate = async () => {
    try {
      const res = await apiFetch('/admin/pharmacies/initiate', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setPendingId(res.pendingPharmacyId);
      setOtpModal(true);
      setToast('OTP gönderildi.');
    } catch (err: any) {
      setToast(err.message);
    }
  };

  const verifyOtp = async () => {
    try {
      await apiFetch('/admin/pharmacies/verify', {
        method: 'POST',
        body: JSON.stringify({ pendingPharmacyId: pendingId, otp }),
      });
      setOtpModal(false);
      setCreateModal(false);
      setToast('Eczane oluşturuldu');
      fetchPharmacies();
    } catch (err: any) {
      setToast(err.message);
    }
  };

  const deletePharmacy = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    await apiFetch(`/admin/pharmacies/${id}`, { method: 'DELETE' });
    fetchPharmacies();
  };

  const updatePharmacy = async (id: string, changes: Partial<Pharmacy>) => {
    await apiFetch(`/admin/pharmacies/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
    fetchPharmacies();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Eczaneler</h1>
        <button className="btn" onClick={() => setCreateModal(true)}>
          Eczane Ekle
        </button>
      </div>
      {toast && <div className="bg-green-100 text-green-800 p-2 rounded">{toast}</div>}
      {error && <div className="text-red-600">{error}</div>}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : (
        <table className="w-full bg-white shadow rounded">
          <thead>
            <tr className="text-left border-b">
              <th className="p-2">Ad</th>
              <th className="p-2">Sahip</th>
              <th className="p-2">Email</th>
              <th className="p-2">Aktif</th>
              <th className="p-2">Hastalar</th>
              <th className="p-2">Takipler</th>
              <th className="p-2">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {pharmacies.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.ownerName}</td>
                <td className="p-2">{p.email}</td>
                <td className="p-2">
                  <input
                    type="checkbox"
                    checked={p.isActive}
                    onChange={(e) => updatePharmacy(p.id, { isActive: e.target.checked })}
                  />
                </td>
                <td className="p-2">{p.patientCount ?? 0}</td>
                <td className="p-2">{p.trackingCount ?? 0}</td>
                <td className="p-2 space-x-2">
                  <button className="text-blue-600" onClick={() => updatePharmacy(p.id, { name: prompt('Yeni ad', p.name) || p.name })}>
                    Düzenle
                  </button>
                  <button className="text-red-600" onClick={() => deletePharmacy(p.id)}>
                    Sil
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Eczane Oluştur">
        <div className="space-y-2">
          {['name', 'ownerName', 'email', 'phone', 'userPassword'].map((key) => (
            <input
              key={key}
              className="input"
              placeholder={key}
              type={key === 'userPassword' ? 'password' : 'text'}
              value={(form as any)[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          ))}
          <button className="btn w-full" onClick={submitCreate}>
            OTP Gönder
          </button>
        </div>
      </Modal>

      <Modal open={otpModal} onClose={() => setOtpModal(false)} title="OTP Doğrula">
        <div className="space-y-2">
          <input className="input" placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
          <button className="btn w-full" onClick={verifyOtp}>
            Doğrula
          </button>
        </div>
      </Modal>
    </div>
  );
}
