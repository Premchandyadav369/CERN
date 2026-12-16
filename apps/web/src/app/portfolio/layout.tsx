import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'CERN Technical Dossier, Live Benchmarks & Operator Certificate',
  description:
    'Execute 10 live physics benchmark checks directly in your browser against CERN Design Report and PDG tolerances, inspect BE/TE/EP/IT engineering alignments, and download verified Operator Credentials.',
  path: '/portfolio',
  keywords: ['CERN technical studentship portfolio', 'CERN summer student engineering project', 'browser physics benchmark dossier'],
});

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
