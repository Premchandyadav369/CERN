import type { Metadata } from 'next';
import { ScientistProfileClient } from '@/components/gamification/ScientistProfileClient';

export const metadata: Metadata = {
  title: 'Scientist Profile & Custom Badge Vault | PARTON',
  description:
    'Inspect your PARTON CERN-inspired clearance rank seal, customize your researcher callsign, pin custom-designed physics medallions, and track 44 interactive labs.',
};

export default function ProfilePage() {
  return <ScientistProfileClient />;
}
