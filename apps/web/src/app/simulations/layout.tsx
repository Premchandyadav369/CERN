import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '41 Interactive Physics, Chemistry, CERN, Quantum, Fusion & Space Simulators',
  description:
    'Run 41 live real-time physics & chemistry simulations and 6 pointer-driven playgrounds in your browser: LHC dynamics, Unsolved Science & Future Breakthroughs, CERN Partner Labs (Beamline for Schools, SESAME, DESY LUXE, Fermilab DUNE, WLCG Grid), 9-in-1 Chemistry Suite, Planetary Survival Hours, Off-World H2O/O2/H2 ISRU reactors, and Starship landings.',
  path: '/simulations',
  keywords: ['online physics simulators', 'interactive chemistry simulator', 'VSEPR 3D geometry simulator', 'acid base titration simulator'],
});

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
