import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'PARTON — 12 Unsolved Science Problems & Future Breakthrough Simulators';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #050918 0%, #0C1633 65%, #111D42 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 64,
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: '#FDE047', color: '#050918', padding: '8px 18px', fontWeight: 900, fontSize: 22, borderRadius: 8 }}>
            PARTON · FRONTIERS
          </div>
          <div style={{ color: '#22D3EE', fontSize: 22, fontWeight: 700 }}>
            12 INTERACTIVE SCIENCE SIMULATORS
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.1 }}>
            Unsolved Science Problems &amp; Future Breakthroughs
          </div>
          <div style={{ fontSize: 26, color: '#CBD5E1' }}>
            Quantum Gravity · Dark Cosmos · Strong CP Axions · Yang–Mills ($1M) · Riemann Primes ($1M) · Navier–Stokes · Room-Temp Superconductors
          </div>
        </div>
        <div style={{ fontSize: 20, color: '#34D399', fontWeight: 700 }}>
          @cern-x/sim-core · Pure TypeScript Analytical Kernels · Interactive 2D Kurzgesagt Renderers
        </div>
      </div>
    ),
    { ...size }
  );
}
