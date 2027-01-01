import type { Metadata } from 'next';
import { Commissioner } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const commissioner = Commissioner({ variable: '--font-commissioner', subsets: ['latin'] });

const title = 'Marketing Ops: see the storm before your client does';
const description =
  'A weather map for marketing agencies. Leads, deals, AI tasks, credits and posts of every client, and what goes wrong next week.';

export const metadata: Metadata = {
  metadataBase: new URL('https://marketing-ops-dashboard-ten.vercel.app'),
  title: { default: title, template: '%s | Marketing Ops' },
  description,
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${commissioner.variable} font-sans`}>
        {children}
        <Toaster position="top-center" theme="light" toastOptions={{ style: { fontFamily: 'inherit', fontSize: '1rem' } }} />
      </body>
    </html>
  );
}
