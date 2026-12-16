import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '38 Interactive Physics, CERN, Quantum, Fusion & Space Simulators',
  description:
    'Run 38 live real-time physics simulations and 6 pointer-driven playgrounds in your browser: LHC dynamics, Planetary Survival Hours (with vs without suit), Off-World H2O/O2/H2 ISRU reactors, Cyclotron catcher, N-Body orbital slingshot golf, 2D wave ripple tank, 2-qubit CNOT Bloch sphere, ITER D-T fusion, Mars porkchop windows, and Starship landings.',
  path: '/simulations',
  keywords: ['online physics simulators', 'interactive CERN labs', 'space survival simulator', 'Mars oxygen water ISRU'],
});

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
