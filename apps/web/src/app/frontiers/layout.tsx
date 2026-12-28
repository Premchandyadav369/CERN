import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '12 Unsolved Science Problems & Future Breakthroughs',
  description:
    'Interactive simulations of 12 biggest unsolved mysteries across physics, Millennium math, and astrobiology: Quantum Gravity, Dark Matter/Energy, Strong CP Axions, Higgs Vacuum Hierarchy, Quantum Measurement, Baryogenesis, Page Curve, Yang-Mills, Riemann Hypothesis, Navier-Stokes, Abiogenesis & Room-Temp Superconductors.',
  path: '/frontiers',
  keywords: ['unsolved physics problems', 'quantum gravity simulator', 'dark matter simulation', 'millennium prize problems'],
});

export default function FrontiersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
