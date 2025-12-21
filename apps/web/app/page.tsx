import Link from 'next/link';

export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">İlaçTakip</h1>
      <p>Basit eczane yönetim sistemi.</p>
      <Link href="/login" className="btn inline-block">Giriş Yap</Link>
    </div>
  );
}
