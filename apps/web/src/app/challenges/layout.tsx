import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '12 Physics Challenges, 150s Timed Mission Exam & Conservation Limits',
  description:
    'Solve 12 quantitative CERN, ITER fusion, Muon g-2, Starship re-landing, and Mars launch window challenges verified live by @cern-x/sim-core, pass the 150-second Timed Mission Exam, and test impossible physics limits.',
  path: '/challenges',
  keywords: ['interactive physics quiz', 'physics problem solver exam', 'CERN beam challenges', 'conservation law violator lab'],
});

export default function ChallengesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
