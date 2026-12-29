import React from 'react';
import dynamic from 'next/dynamic';

const UnsolvedFrontiersLab = dynamic(
  () => import('@/components/frontiers/UnsolvedFrontiersLab').then((m) => m.UnsolvedFrontiersLab),
  {
    loading: () => (
      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="w-full h-72 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center font-mono text-xs text-cern-cyan">
          LOADING 12 UNSOLVED SCIENCE FRONTIERS...
        </div>
      </div>
    ),
  }
);

export default function FrontiersPage() {
  return <UnsolvedFrontiersLab />;
}
