import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ThreadLens',
  description: 'Next.js client for ThreadLens'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
