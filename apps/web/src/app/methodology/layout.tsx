import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Physics Verification Methodology, Provenance Ledger & KaTeX Solver',
  description:
    'Inspect PARTON’s 5-stage deterministic simulation architecture, live browser KaTeX formula verifier, and cryptographic manifest linking constants to CERN Design Reports and PDG 2024.',
  path: '/methodology',
  keywords: ['computational physics verification', 'PDG 2024 constants ledger', 'scientifically verified physics simulator'],
});

export default function MethodologyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
