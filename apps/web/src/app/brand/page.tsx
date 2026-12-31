import React from 'react';
import Link from 'next/link';
import { BrandKitStudio } from '@/components/brand/BrandKitStudio';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Minimal App Icon, SVG Storage Ring Logo & Brand Studio',
  description:
    'Preview and download the pixel-aligned Swiss geometric storage-ring P app icon, SVG favicon, monochrome stamps, and PWA assets for PARTON.',
  path: '/brand',
  keywords: ['PARTON logo SVG', 'minimal science app icon', 'PWA installable physics lab'],
});

export default function BrandPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      <div className="p-6 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-block px-2.5 py-1 bg-cern-cyan text-black font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] uppercase tracking-wider">
            PARTON VISUAL IDENTITY &amp; APP ICON STUDIO
          </span>
          <Link
            href="/methodology"
            className="px-3 py-1.5 bg-canvas-surface hover:bg-canvas-raised text-white font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Methodology</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h1 className="text-3xl lg:text-4xl font-display font-black text-white tracking-tight">
          PARTON Minimal App Icon, Brand Mark &amp; Exports
        </h1>
        <p className="text-sm text-text-secondary mt-2 cern-prose leading-relaxed font-sans">
          Preview the Swiss geometric storage-ring &ldquo;P&rdquo; mark across dark and light
          surfaces, verify pixel legibility down to 16 px browser favicons, install the desktop PWA
          icon, or export crisp vector SVGs and high-resolution PNG assets.
        </p>
      </div>

      <Eli5Card
        title="Why Is Our Icon a Minimal Synchrotron 'P' With an Orbital Particle?"
        analogy="Great scientific logos never need decorative clutter. A single rounded stroke forms the P injection beamline curving smoothly into a circular collider ring, interrupted only by one Cherenkov cyan particle orbiting along the top-right arc."
        keyPoints={[
          '3 Geometric Primitives Total: Squircle tile, synchrotron-P stroke, and a single orbiting cyan particle—zero gradients, glows, or noise.',
          'Symmetrical Orbital Aperture: Scales cleanly from 16px browser favicons up to 512px PWA icons and OpenGraph banners.',
          'Unified System Everywhere: The exact same vector & PNG identity powers browser tabs, installable PWA icons, header, footer, and OG cards.',
        ]}
        whatToTry="Switch between Minimal App Icon, Axis Grid Mark, and Monochrome Stamp below—then download PNG or SVG directly!"
      />

      <BrandKitStudio />
    </div>
  );
}
