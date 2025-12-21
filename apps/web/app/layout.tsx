import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'İlaçTakip',
  description: 'Pharmacy tracking',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen">
        <div className="max-w-5xl mx-auto p-6">{children}</div>
      </body>
    </html>
  );
}
