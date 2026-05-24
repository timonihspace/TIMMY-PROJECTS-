import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: {
    default: 'TIMMYAI STREAM — Real-time AI & Tech News',
    template: '%s | TIMMYAI STREAM',
  },
  description:
    'Real-time aggregated news on Artificial Intelligence, Robotics, Startups, Big Tech, Cybersecurity and Emerging Technologies — fast, filterable, personalized.',
  keywords: [
    'AI news', 'artificial intelligence', 'tech news', 'machine learning',
    'robotics', 'cybersecurity', 'startups', 'real-time news',
  ],
  openGraph: {
    title: 'TIMMYAI STREAM',
    description: 'Real-time AI & technology news, intelligently categorized.',
    type: 'website',
    siteName: 'TIMMYAI STREAM',
  },
  twitter: { card: 'summary_large_image', title: 'TIMMYAI STREAM' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
