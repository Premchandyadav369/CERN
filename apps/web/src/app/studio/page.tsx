import type { Metadata } from 'next';
import { MultiphysicsStudio } from '@/components/studio/MultiphysicsStudio';

export const metadata: Metadata = {
  title: 'Multiphysics & Universe Sandbox Studio | PARTON',
  description:
    'Free-form 60 FPS browser physics engine: spawn and slingshot protons, positrons, spacecraft, Schwarzschild black holes, magnet sectors, electrodes, and RF cavities with live vector fields and time scrubbing.',
};

export default function StudioPage() {
  return <MultiphysicsStudio />;
}
