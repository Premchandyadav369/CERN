import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'PARTON — 44 Interactive Physics, CERN, Space, Chemistry & Quantum Labs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #05080F 0%, #0A152C 70%, #091F38 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 64,
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: '#00E5FF', color: '#05080F', padding: '8px 18px', fontWeight: 900, fontSize: 22, borderRadius: 8 }}>
            PARTON · 42 SIMULATION HUBS
          </div>
          <div style={{ color: '#FFE600', fontSize: 22, fontWeight: 700 }}>
            FREE BROWSER WORKBENCH
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>
            LHC, Detectors, Quantum, Chemistry, Rockets &amp; Applied Spin-Offs
          </div>
          <div style={{ fontSize: 25, color: '#CBD5E1' }}>
            Real-Time 2D &amp; WebGL 3D Physics · FLASH Therapy · Cryo-Quantum · LIGO/LISA · Cut-Flow S/√B · Python &amp; .ipynb Export
          </div>
        </div>
        <div style={{ fontSize: 20, color: '#34D399', fontWeight: 700 }}>
          Zero Mock Numbers · Verified by 87 Automated Physics Unit Assertions &amp; 162 Healthy Routes
        </div>
      </div>
    ),
    { ...size }
  );
}
