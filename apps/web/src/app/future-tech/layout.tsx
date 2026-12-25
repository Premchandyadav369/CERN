import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Future Space Habitats, Megastructures & Propulsion | PARTON',
  description:
    'Interactive 3D & 2D physics workbench for O’Neill Cylinders, Stanford Tori, Kalpana One, Bishop Rings, Space Elevators, EM Mass Drivers, Dyson Swarms, and relativistic interstellar drives.',
};

export default function FutureTechLayout({ children }: { children: React.ReactNode }) {
  return children;
}
