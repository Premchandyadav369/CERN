import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Future Space Habitats, Megastructures & Propulsion',
  description:
    'Interactive 3D & 2D physics workbench for O’Neill Cylinders, Stanford Tori, Kalpana One, Bishop Rings, Space Elevators, EM Mass Drivers, Dyson Swarms, and relativistic interstellar drives.',
  path: '/future-tech',
  keywords: ['ONeill cylinder simulator', 'Dyson swarm physics', 'space elevator taper ratio', 'interstellar propulsion'],
});

export default function FutureTechLayout({ children }: { children: React.ReactNode }) {
  return children;
}
