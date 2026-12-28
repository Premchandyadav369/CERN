import type { Metadata } from 'next';

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const prodUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodUrl) return `https://${prodUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  return 'http://localhost:3000';
}

export const SITE_NAME = 'PARTON — Interactive Physics & CERN Learning Platform';
export const SITE_SHORT_NAME = 'PARTON';
export const DEFAULT_TITLE =
  'PARTON | Best Interactive Platform to Learn Particle Physics, CERN, Quantum, Fusion & Space';
export const DEFAULT_DESCRIPTION =
  'Master particle physics, chemistry, CERN Large Hadron Collider engineering, 3D ATLAS & CMS detectors, quantum qubits, ITER nuclear fusion, planetary survival, off-world H2O/O2/H2 ISRU reactors, VSEPR molecules, black holes, and rockets with 42 live browser simulators, 12 unsolved-science labs, 6 playgrounds, 101 ELI5 guides, 19 animated formulas, 51 glossary cards, and timed physics exams.';

export const CORE_KEYWORDS = [
  'learn particle physics online',
  'best physics learning platform',
  'interactive physics simulator',
  'CERN LHC digital twin',
  'Large Hadron Collider simulation',
  'learn quantum mechanics visually',
  'qubit Bloch sphere CNOT simulator',
  'ITER nuclear fusion tokamak simulator',
  'Higgs boson 5 sigma discovery lab',
  'Feynman diagram conservation calculator',
  'ATLAS CMS 3D detector explorer',
  'CERN Open Data interactive analysis',
  'orbital mechanics Mars porkchop simulator',
  'Starship rocket landing physics simulation',
  'black hole general relativity simulator',
  'double pendulum chaos Lorenz attractor',
  'ELI5 physics concepts',
  'AP physics undergraduate PhD simulator',
  'FASER NA62 CLOUD LHCb experiments',
  'PARTON CERN-X',
];

interface RouteMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
}

/**
 * Generates consistent canonical URL, OpenGraph, Twitter summary_large_image,
 * and crawler directives for every route across PARTON.
 */
export function buildRouteMetadata({
  title,
  description,
  path,
  keywords = [],
  noIndex = false,
  absoluteTitle = false,
}: RouteMetadataInput): Metadata {
  const mergedKeywords = Array.from(new Set([...keywords, ...CORE_KEYWORDS.slice(0, 8)]));
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [
        {
          url: '/og-parton.png',
          width: 1200,
          height: 630,
          alt: 'PARTON — Interactive Platform to Learn Particle Physics, CERN, Quantum & Space',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-parton.png'],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
  };
}

/**
 * Schema.org JSON-LD graph positioning PARTON across WebSite, SoftwareApplication,
 * LearningResource, Course, and Educational FAQ rich results.
 */
export function buildRootStructuredData(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE_NAME,
        alternateName: ['PARTON', 'PARTON Physics Sandbox', 'CERN-X PARTON'],
        description: DEFAULT_DESCRIPTION,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/learn?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${baseUrl}/#app`,
        name: 'PARTON Interactive Physics & CERN Digital Twin',
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Physics Simulation & Computational Science Laboratory',
        operatingSystem: 'Web Browser (Windows, macOS, Linux, iOS, Android)',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        author: {
          '@type': 'Person',
          name: 'Premchand Yadav',
          url: 'https://github.com/Premchandyadav369/CERN',
        },
        featureList: [
          '36 interactive real-time physics, CERN, quantum, fusion, and aerospace hubs',
          'Beginner ELI5 (Explain Like I am 5), Undergraduate BSc, and Researcher PhD learning modes',
          'Deterministic @cern-x/sim-core solver engine verified by 42 automated unit assertions',
          '3D Three.js ATLAS & CMS Detector Digital Twins and LHC/FCC underground tunnel atlas',
          '2-qubit Bloch sphere with H/X/Z/S/T/CNOT Bell-state entanglement and T1/T2 decoherence',
          '12 quantitative physics challenges, 150s Timed Mission Exam, and JSON Operator Certificate export',
        ],
      },
      {
        '@type': 'Course',
        '@id': `${baseUrl}/#course`,
        name: 'Interactive Particle Physics, Accelerators, Quantum Mechanics & Orbital Spaceflight',
        description:
          'Self-paced hands-on curriculum spanning ELI5 conceptual mastery to relativistic electrodynamics, QCD partons, HL-LHC cryogenics, Tokamak fusion ignition, General Relativity, and rocket astrodynamics.',
        provider: {
          '@type': 'Organization',
          name: 'PARTON Open Science Education',
          url: baseUrl,
        },
        educationalLevel: ['High School', 'Undergraduate BSc Physics', 'Graduate Particle Physics'],
        isAccessibleForFree: true,
        inLanguage: 'en',
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          courseWorkload: 'PT12H',
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${baseUrl}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is the best interactive platform to learn particle physics and CERN experiments online?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'PARTON is a free, open-source interactive learning laboratory featuring 36 real-time physics simulators covering the 27 km LHC, ATLAS and CMS 3D detector twins, CERN Open Data 13 TeV collisions, Feynman conservation laws, Higgs symmetry breaking, FASER, NA62, CLOUD, and HL-LHC engineering.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can complete beginners learn advanced physics on PARTON without a math background?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. PARTON includes an ELI5 (Explain Like I am 5) mode and three live complexity levels—101 Beginner, BSc Undergraduate, and PhD Researcher—across every simulation, formula lab, and 51-term interactive glossary.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does PARTON include quantum computing, nuclear fusion, black holes, and rocket science?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Beyond CERN collider physics, PARTON lets learners simulate double-slit quantum erasers, 2-qubit CNOT Bell states on the Bloch sphere, ITER D-T fusion ignition (Q >= 10), NASA JPL solar system orbits, Mars porkchop launch windows, Starship Mechazilla landings, black holes, twin double pendulums, and NACA airfoil stall dynamics.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are PARTON simulations pre-recorded animations or real physics math?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Every chart and canvas runs live analytical and numerical equations inside @cern-x/sim-core—verified against Particle Data Group 2024 constants and CERN Design Reports by 42 automated unit assertions and interactive browser benchmarks.',
            },
          },
        ],
      },
    ],
  };
}
