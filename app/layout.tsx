import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const hanken = Hanken_Grotesk({ variable: '--font-hanken', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Marketing Ops', template: '%s | Marketing Ops' },
  description: 'One dashboard for a marketing agency: leads, deals, AI tasks, credits, posts and errors for every client.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${hanken.variable} font-sans`}>
        {children}
        <Toaster position="top-center" theme="light" richColors />
      </body>
    </html>
  );
}
