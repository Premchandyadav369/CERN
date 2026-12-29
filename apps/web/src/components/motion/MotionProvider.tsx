'use client';

import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useGlobalStore } from '@/lib/store';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [reduceMotion]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      {children}
    </MotionConfig>
  );
};
