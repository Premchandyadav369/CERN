'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useGlobalStore } from '@/lib/store';
import { Volume2 } from 'lucide-react';

/**
 * Global runtime manager for WCAG 2.2 AA/AAA preferences, font scale,
 * dyslexia spacing, live screen-reader announcements, visual audio captions,
 * and automatic DOM fallback ARIA attributes on interactive canvases/selects.
 */
export const AccessibilityManager: React.FC = () => {
  const pathname = usePathname();
  const highContrast = useGlobalStore((s) => s.highContrast);
  const colorblindSafe = useGlobalStore((s) => s.colorblindSafe);
  const fontScale = useGlobalStore((s) => s.fontScale);
  const dyslexiaFriendly = useGlobalStore((s) => s.dyslexiaFriendly);
  const soundEnabled = useGlobalStore((s) => s.soundEnabled);
  const audioCaptions = useGlobalStore((s) => s.audioCaptions);
  const lastAudioCaption = useGlobalStore((s) => s.lastAudioCaption);
  const liveSrAnnouncement = useGlobalStore((s) => s.liveSrAnnouncement);
  const locale = useGlobalStore((s) => s.locale);
  const hydrateAccessibilityPrefs = useGlobalStore((s) => s.hydrateAccessibilityPrefs);

  useEffect(() => {
    hydrateAccessibilityPrefs();
  }, [hydrateAccessibilityPrefs]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    html.classList.toggle('parton-high-contrast', highContrast);
    html.classList.toggle('parton-cb-safe', colorblindSafe);
    html.classList.toggle('parton-dyslexia', dyslexiaFriendly);
    html.classList.toggle('parton-scaled', fontScale >= 115);
    html.style.fontSize = fontScale === 130 ? '20.8px' : fontScale === 115 ? '18.4px' : '';
    html.lang = locale;
  }, [highContrast, colorblindSafe, fontScale, dyslexiaFriendly, locale]);

  // Automatic runtime accessibility safety net for every <canvas> & <select>
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const tagUnlabeledElements = () => {
      document.querySelectorAll('canvas').forEach((canvas, idx) => {
        if (!canvas.hasAttribute('role')) {
          canvas.setAttribute('role', 'img');
        }
        if (!canvas.getAttribute('aria-label') && !canvas.getAttribute('aria-labelledby')) {
          const section = canvas.closest('section, div[class*="bg-canvas"]');
          const heading = section?.querySelector('h1, h2, h3, h4, span.font-bold');
          const title = heading?.textContent?.trim().slice(0, 80);
          canvas.setAttribute(
            'aria-label',
            title ? `Interactive simulation viewport: ${title}` : `Interactive PARTON physics simulation viewport ${idx + 1}`
          );
        }
      });

      document.querySelectorAll('select').forEach((sel, idx) => {
        const id = sel.getAttribute('id');
        const hasPairedLabel =
          (id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false) ||
          Boolean(sel.closest('label'));
        if (!hasPairedLabel && !sel.getAttribute('aria-label') && !sel.getAttribute('aria-labelledby')) {
          const firstOpt = sel.querySelector('option')?.textContent?.trim();
          sel.setAttribute(
            'aria-label',
            firstOpt ? `Selector (${firstOpt.slice(0, 48)})` : `Simulation parameter selector ${idx + 1}`
          );
        } else if (!sel.getAttribute('aria-label') && sel.closest('label')) {
          const labelTxt = sel.closest('label')?.querySelector('span')?.textContent?.trim();
          if (labelTxt) sel.setAttribute('aria-label', labelTxt.slice(0, 64));
        }
      });
    };

    tagUnlabeledElements();
    const t1 = window.setTimeout(tagUnlabeledElements, 350);
    const t2 = window.setTimeout(tagUnlabeledElements, 1200);
    const observer = new MutationObserver(() => tagUnlabeledElements());
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer.disconnect();
    };
  }, [pathname]);

  return (
    <>
      {/* Global Polite Screen-Reader Live Region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveSrAnnouncement}
      </div>

      {/* Live Visual Captions for Web Audio Sonification */}
      {soundEnabled && audioCaptions && lastAudioCaption && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-[65] px-3 py-1.5 bg-black/95 text-cern-cyan border-2 border-cern-cyan shadow-[3px_3px_0px_#000] font-mono text-[11px] font-bold flex items-center gap-2 pointer-events-none"
        >
          <Volume2 className="w-3.5 h-3.5 text-[#FFE600] shrink-0" />
          <span>{lastAudioCaption}</span>
        </div>
      )}
    </>
  );
};
