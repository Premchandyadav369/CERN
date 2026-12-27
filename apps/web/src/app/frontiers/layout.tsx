import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Unsolved Science Problems & Future Breakthroughs | PARTON',
  description:
    'Interactive simulations of the 6 biggest unsolved mysteries in physics (Quantum Gravity, Dark Matter/Energy, Baryogenesis, Black Hole Information Paradox, Yang-Mills Mass Gap, Room-Temp Superconductors & Fusion) and what changes if humanity solves them.',
};

export default function FrontiersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
