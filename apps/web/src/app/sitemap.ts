import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const corePages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' },
    { path: '/studio', priority: 0.99, changeFrequency: 'daily' },
    { path: '/simulations', priority: 0.98, changeFrequency: 'daily' },
    { path: '/nasa', priority: 0.95, changeFrequency: 'daily' },
    { path: '/future-tech', priority: 0.94, changeFrequency: 'weekly' },
    { path: '/frontiers', priority: 0.94, changeFrequency: 'weekly' },
    { path: '/learn', priority: 0.96, changeFrequency: 'weekly' },
    { path: '/accelerators', priority: 0.92, changeFrequency: 'weekly' },
    { path: '/detectors', priority: 0.92, changeFrequency: 'weekly' },
    { path: '/challenges', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/research', priority: 0.9, changeFrequency: 'daily' },
    { path: '/experiments', priority: 0.88, changeFrequency: 'weekly' },
    { path: '/open-data', priority: 0.86, changeFrequency: 'weekly' },
    { path: '/engineering', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/ai-lab', priority: 0.84, changeFrequency: 'weekly' },
    { path: '/computing', priority: 0.82, changeFrequency: 'weekly' },
    { path: '/projects', priority: 0.82, changeFrequency: 'weekly' },
    { path: '/methodology', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/portfolio', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/notebook', priority: 0.78, changeFrequency: 'weekly' },
    { path: '/profile', priority: 0.82, changeFrequency: 'weekly' },
    { path: '/compare', priority: 0.78, changeFrequency: 'weekly' },
    { path: '/brand', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.65, changeFrequency: 'monthly' },
  ];

  const featuredSimModules = [
    'lhc',
    'lhc-fill',
    'collision-director',
    'feynman',
    'cloud-chamber',
    'sm-3d',
    'higgs-ewsb',
    'discovery',
    'neutrinos',
    'antimatter',
    'bragg-peak',
    'dark-matter',
    'alice',
    'isolde',
    'rich-medipix',
    'periodic-table',
    'create-element',
    'cern-frontiers',
    'cern-partners',
    'unsolved-frontiers',
    'applied-frontier',
    'applied-frontier&sub=cryo-quantum',
    'applied-frontier&sub=flash-therapy',
    'quantum-nuclear',
    'quantum-nuclear&sub=binding-stellar',
    'space-missions',
    'planetary-survival',
    'chemistry-lab',
    'waves-earth',
    'physics-playground',
    'event-player',
    'mission-exam',
    'solar-system',
    'rocket-aero',
    'rocket-aero&sub=landing',
    'universe-laws',
    'core-physics',
    'core-physics&sub=beamline-builder',
    'core-physics&sub=optics-bench',
    'core-physics&sub=thermo-engines',
    'core-physics&sub=semiconductor-lab',
    'dc-universe',
  ];

  return [
    ...corePages.map((p) => ({
      url: `${baseUrl}${p.path === '/' ? '' : p.path}`,
      lastModified: now,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...featuredSimModules.map((mod) => ({
      url: `${baseUrl}/simulations?module=${mod}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
  ];
}
