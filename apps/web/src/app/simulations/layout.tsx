import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '37 Interactive Physics, CERN, Quantum, Fusion & Space Simulators',
  description:
    'Run 37 live real-time physics simulations and 6 pointer-driven playgrounds in your browser: LHC dynamics, Cyclotron catcher, N-Body orbital slingshot golf, 2D wave ripple tank, Coulomb charge painter, 2-qubit CNOT Bloch sphere, ITER D-T fusion, Mars porkchop windows, Starship landings, and Twin Double Pendulums.',
  path: '/simulations',
  keywords: ['online physics simulators', 'interactive CERN labs', 'quantum mechanics simulator', 'orbital mechanics simulator'],
});

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
