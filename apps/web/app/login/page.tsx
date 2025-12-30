'use client';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { apiFetch, setToken, clearToken } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.accessToken, res.role);
      if (res.role === 'ADMIN') router.push('/admin/pharmacies');
      else if (res.role === 'SALES') router.push('/sales/agreements');
      else if (res.role === 'MANAGER') router.push('/manager/agreements');
      else router.push('/eczaci/patients');
    } catch (err: any) {
      setError(err.message);
      clearToken();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-xl font-semibold mb-4">Giriş Yap</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input
          className="input"
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="btn w-full" disabled={loading} type="submit">
          {loading ? 'Yükleniyor...' : 'Giriş Yap'}
        </button>
      </form>
    </div>
  );
}
