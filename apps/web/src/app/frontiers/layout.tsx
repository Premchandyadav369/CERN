import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '12 Unsolved Science Problems & Future Breakthroughs | PARTON',
  description:
    'Interactive simulations of 12 biggest unsolved mysteries across physics, Millennium math, and astrobiology: Quantum Gravity, Dark Matter/Energy, Strong CP Axions, Higgs Vacuum Hierarchy, Quantum Measurement, Baryogenesis, Page Curve, Yang-Mills, Riemann Hypothesis, Navier-Stokes, Abiogenesis & Room-Temp Superconductors.',
};

export default function FrontiersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
