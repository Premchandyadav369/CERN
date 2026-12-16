import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'WLCG Worldwide LHC Computing Grid & Exascale Storage Simulator',
  description:
    'Simulate Tier-0 at CERN Meyrin, Tier-1 national centers, and Tier-2 university clusters: inspect petabyte dataset replication, 40 MHz -> Hz data filtering, job queues, and optical link failover.',
  path: '/computing',
  keywords: ['WLCG grid computing explained', 'CERN data center Tier 0 Tier 1', 'exascale scientific computing simulator'],
});

export default function ComputingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
