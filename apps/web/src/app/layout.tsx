import type { Metadata } from 'next';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import './globals.css';
import 'katex/dist/katex.min.css';
import { TopBar } from '@/components/navigation/TopBar';
import { Footer } from '@/components/navigation/Footer';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { CitationDrawer } from '@/components/provenance/CitationDrawer';
import { MissionsDrawer } from '@/components/ui/MissionsDrawer';
import { ProgressionDrawer } from '@/components/gamification/ProgressionDrawer';
import { MissMinutesCompanion } from '@/components/ui/MissMinutesCompanion';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { ScrollBeamProgress } from '@/components/motion/CernMotionPrimitives';
import { ShortcutHudModal } from '@/components/ui/ShortcutHudModal';
import { PwaRegistrar } from '@/components/pwa/PwaRegistrar';
import { AccessibilityManager } from '@/components/a11y/AccessibilityManager';
import { AiCopilotDrawer } from '@/components/ai/AiCopilotDrawer';
import {
  CORE_KEYWORDS,
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_SHORT_NAME,
  buildRootStructuredData,
  getSiteUrl,
} from '@/lib/seo';

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: SITE_SHORT_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: '%s | PARTON',
  },
  description: DEFAULT_DESCRIPTION,
  keywords: CORE_KEYWORDS,
  authors: [{ name: 'Premchand Yadav', url: 'https://github.com/Premchandyadav369/CERN' }],
  creator: 'Premchand Yadav',
  publisher: 'PARTON Open Science Learning Platform',
  category: 'Education',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: '/og-parton.png',
        width: 1200,
        height: 630,
        alt: 'PARTON — Interactive Platform to Learn Particle Physics, CERN, Quantum & Space',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ['/og-parton.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon.svg?v=3', type: 'image/svg+xml' },
      { url: '/icon-192.png?v=3', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.svg?v=3',
    apple: '/apple-touch-icon.png?v=3',
  },
};

const jsonLd = buildRootStructuredData(siteUrl);

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-canvas text-text-primary antialiased selection:bg-cern-cyan selection:text-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:px-3 focus:py-2 focus:bg-cern-cyan focus:text-black focus:font-mono focus:text-xs focus:font-bold focus:border-2 focus:border-black focus:shadow-[3px_3px_0px_#000]"
          >
            Skip to main content
          </a>
          <ScrollBeamProgress />
          <TopBar />
          <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col outline-none">
            {children}
          </main>
          <Footer />
          <CommandPalette />
          <CitationDrawer />
          <MissionsDrawer />
          <ProgressionDrawer />
          <MissMinutesCompanion />
          <AiCopilotDrawer />
          <ShortcutHudModal />
          <AccessibilityManager />
          <PwaRegistrar />
        </MotionProvider>
      </body>
    </html>
  );
}
