import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '36 Interactive Physics, CERN, Quantum, Fusion & Space Simulators',
  description:
    'Run 36 live real-time physics simulations in your browser: LHC beam dynamics, Run 3/HL-LHC collision events, FASER/NA62/CLOUD, 2-qubit CNOT Bloch sphere, ITER D-T fusion, Mars porkchop windows, Starship Mechazilla landings, and Twin Double Pendulums.',
  path: '/simulations',
  keywords: ['online physics simulators', 'interactive CERN labs', 'quantum mechanics simulator', 'orbital mechanics simulator'],
});

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
