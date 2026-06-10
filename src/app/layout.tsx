import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/shared/Providers';

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: {
    template: '%s | Glannard Pixel',
    default: 'Glannard Pixel | Premium Korean-Style Photo Booth',
  },
  description: 'Capture Every Pixel of Every Memory. Experience the premium Korean-style self-photo booth web application. Snap four shots, customize frames, download, and share your timeless strips.',
  manifest: '/manifest.json',
  keywords: ['photo booth', 'Korean photo booth', 'Life4Cuts', 'self-photo', 'Glannard Pixel', 'memories', 'photo strip'],
  authors: [{ name: 'Glannard Pixel Team' }],
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'Glannard Pixel | Premium Photo Booth',
    description: 'Capture Every Pixel of Every Memory. Experience the premium Korean-style self-photo booth web application.',
    type: 'website',
    siteName: 'Glannard Pixel',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
