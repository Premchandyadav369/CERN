import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface KpPoint {
  time: string;
  kp: number;
}

/**
 * Proxies public NOAA SWPC Planetary Kp geomagnetic index with graceful fallback
 * so the dashboard stays responsive offline or during upstream rate limits.
 */
export async function GET() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as unknown[];
    const rows: KpPoint[] = raw
      .map((entry) => {
        if (Array.isArray(entry)) {
          return { time: String(entry[0] ?? ''), kp: Number(entry[1] ?? NaN) };
        }
        if (entry && typeof entry === 'object') {
          const obj = entry as Record<string, unknown>;
          return {
            time: String(obj.time_tag ?? obj.time ?? ''),
            kp: Number(obj.Kp ?? obj.kp ?? NaN),
          };
        }
        return { time: '', kp: NaN };
      })
      .filter((p) => p.time.length > 0 && p.time !== 'time_tag' && Number.isFinite(p.kp))
      .slice(-8);

    if (rows.length === 0) throw new Error('Empty NOAA Kp series');
    const latest = rows[rows.length - 1];
    const status =
      latest.kp >= 5 ? 'GEOMAGNETIC STORM' : latest.kp >= 4 ? 'ACTIVE AURORA' : 'QUIET MAGNETOSPHERE';

    return NextResponse.json({
      source: 'NOAA SWPC Live Feed',
      live: true,
      latestKp: latest.kp,
      status,
      updatedAt: latest.time,
      series: rows,
    });
  } catch {
    return NextResponse.json({
      source: 'NOAA SWPC Nominal Fallback',
      live: false,
      latestKp: 2.33,
      status: 'QUIET MAGNETOSPHERE',
      updatedAt: new Date().toISOString(),
      series: [
        { time: 'T-18h', kp: 1.7 },
        { time: 'T-15h', kp: 2.0 },
        { time: 'T-12h', kp: 2.3 },
        { time: 'T-9h', kp: 2.7 },
        { time: 'T-6h', kp: 2.0 },
        { time: 'T-3h', kp: 2.3 },
      ],
    });
  }
}
