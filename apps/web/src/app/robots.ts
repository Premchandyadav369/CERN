import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/groq'],
      },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'],
        allow: [
          '/',
          '/llms.txt',
          '/learn',
          '/simulations',
          '/frontiers',
          '/future-tech',
          '/accelerators',
          '/detectors',
          '/engineering',
          '/challenges',
          '/open-data',
          '/projects',
          '/portfolio',
          '/research',
          '/methodology',
        ],
        disallow: ['/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
