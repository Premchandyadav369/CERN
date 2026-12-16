import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '39 Interactive Physics, Chemistry, CERN, Quantum, Fusion & Space Simulators',
  description:
    'Run 39 live real-time physics & chemistry simulations and 6 pointer-driven playgrounds in your browser: LHC dynamics, 5-in-1 Chemistry Suite (Acid-Base pH, Arrhenius Kinetics, 3D VSEPR Shapes, Van der Waals Gases, Galvanic Batteries), Planetary Survival Hours, Off-World H2O/O2/H2 ISRU reactors, 2-qubit CNOT Bloch sphere, ITER D-T fusion, and Starship landings.',
  path: '/simulations',
  keywords: ['online physics simulators', 'interactive chemistry simulator', 'VSEPR 3D geometry simulator', 'acid base titration simulator'],
});

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
