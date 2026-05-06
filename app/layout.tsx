import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Director.AI — AI Character Video Generator',
  description:
    'Transform your character into a cinematic AI-generated video using Claude + Runway Gen-3.',
  keywords: ['AI video', 'character animation', 'Runway Gen-3', 'Claude AI', 'video generation'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-bg-primary font-sans antialiased">{children}</body>
    </html>
  );
}
