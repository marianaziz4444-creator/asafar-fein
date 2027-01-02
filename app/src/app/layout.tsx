import type { Metadata, Viewport } from 'next';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import { LAUNCHED, SITE_URL } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'أسافر فين؟', template: '%s | أسافر فين؟' },
  description: 'قارنوا فنادق الغردقة وشرم الشيخ قبل ما تحجزوا.',
  // Stays closed to search engines until the launch gates pass (docs/04-MILESTONES.md).
  robots: LAUNCHED ? undefined : { index: false, follow: false },
  metadataBase: new URL(SITE_URL),
};

export const viewport: Viewport = { themeColor: '#231a4a' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar-EG" dir="rtl">
      <body>
        <a
          href="#main"
          className="sr-only rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-10"
        >
          روحوا للمحتوى على طول
        </a>
        {children}
      </body>
    </html>
  );
}
