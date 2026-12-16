import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Learn Physics with 51 ELI5 Glossary Terms & 19 Animated Formulas',
  description:
    'Best place to learn particle physics, relativity, superconductivity, quantum mechanics, fusion, and rockets visually: switch cleanly between 101 ELI5 plain English, BSc physics, and PhD equations with live interactive formula sims and PDG 2024 particle trees.',
  path: '/learn',
  keywords: ['learn particle physics ELI5', 'interactive physics formulas', 'particle physics glossary', 'Standard Model particles PDG'],
});

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
