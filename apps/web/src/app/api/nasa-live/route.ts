import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface LiveNeoItem {
  id: string;
  name: string;
  hazardous: boolean;
  diameterMinM: number;
  diameterMaxM: number;
  velocityKmS: number;
  missLunar: number;
  missKm: number;
  approachTime: string;
}

export interface LiveEonetEvent {
  id: string;
  title: string;
  category: string;
  date: string;
  lat: number | null;
  lon: number | null;
  link: string;
}

export interface LiveEpicFrame {
  identifier: string;
  date: string;
  caption: string;
  lat: number;
  lon: number;
  distanceKm: number;
  imageUrl: string;
}

async function fetchJsonWithTimeout<T>(url: string, ms = 4200): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Real-time NASA public telemetry aggregator:
 * - NASA DSCOVR EPIC L1 Earth imagery metadata (epic.gsfc.nasa.gov)
 * - NASA NeoWs Near-Earth Asteroid close approaches today (api.nasa.gov)
 * - NASA EONET live Earth natural events (eonet.gsfc.nasa.gov)
 * - NOAA SWPC Planetary Kp geomagnetic index (services.swpc.noaa.gov)
 */
export async function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';

  const [epicRes, neoRes, eonetRes, kpRes] = await Promise.allSettled([
    fetchJsonWithTimeout<unknown[]>('https://epic.gsfc.nasa.gov/api/natural', 4500),
    fetchJsonWithTimeout<Record<string, unknown>>(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${apiKey}`,
      4500
    ),
    fetchJsonWithTimeout<Record<string, unknown>>(
      'https://eonet.gsfc.nasa.gov/api/v3/events?limit=6&status=open',
      4500
    ),
    fetchJsonWithTimeout<unknown[]>(
      'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
      4000
    ),
  ]);

  let epicLive = false;
  let epic: LiveEpicFrame = {
    identifier: 'nominal-l1',
    date: `${today} 12:00:00`,
    caption: 'Nominal Sun–Earth L1 DSCOVR EPIC reference frame (~1.49M km)',
    lat: 0,
    lon: 0,
    distanceKm: 1495000,
    imageUrl: '',
  };

  if (epicRes.status === 'fulfilled' && Array.isArray(epicRes.value) && epicRes.value.length > 0) {
    const raw = epicRes.value[epicRes.value.length - 1] as Record<string, unknown>;
    const img = String(raw.image ?? '');
    const dateStr = String(raw.date ?? `${today} 00:00:00`);
    const ymd = dateStr.slice(0, 10).split('-');
    const coords = (raw.centroid_coordinates ?? {}) as Record<string, unknown>;
    const pos = (raw.dscovr_j2000_position ?? {}) as Record<string, unknown>;
    const dist = Math.hypot(Number(pos.x ?? 0), Number(pos.y ?? 0), Number(pos.z ?? 0));
    if (img && ymd.length === 3) {
      epicLive = true;
      epic = {
        identifier: String(raw.identifier ?? img),
        date: dateStr,
        caption: String(raw.caption ?? "NASA DSCOVR EPIC L1 full-disk Earth view"),
        lat: Number(coords.lat ?? 0),
        lon: Number(coords.lon ?? 0),
        distanceKm: dist > 100000 ? Math.round(dist) : 1495000,
        imageUrl: `https://epic.gsfc.nasa.gov/archive/natural/${ymd[0]}/${ymd[1]}/${ymd[2]}/thumbs/${img}.jpg`,
      };
    }
  }

  let neoLive = false;
  let neoCount = 3;
  let neos: LiveNeoItem[] = [
    {
      id: 'nominal-neo-1',
      name: '(2004 EU22) Nominal',
      hazardous: false,
      diameterMinM: 44,
      diameterMaxM: 98,
      velocityKmS: 11.09,
      missLunar: 114.3,
      missKm: 43967185,
      approachTime: `${today} 23:51`,
    },
    {
      id: 'nominal-neo-2',
      name: '(99942 Apophis Ref)',
      hazardous: true,
      diameterMinM: 310,
      diameterMaxM: 370,
      velocityKmS: 12.6,
      missLunar: 0.083,
      missKm: 31860,
      approachTime: '2029-Apr-13 21:46',
    },
  ];

  if (neoRes.status === 'fulfilled' && neoRes.value && typeof neoRes.value === 'object') {
    const map = neoRes.value.near_earth_objects as Record<string, unknown[]> | undefined;
    const list = (map && (map[today] || Object.values(map)[0])) ?? [];
    if (Array.isArray(list) && list.length > 0) {
      neoLive = true;
      neoCount = Number(neoRes.value.element_count ?? list.length);
      neos = list
        .slice(0, 8)
        .map((item) => {
          const obj = item as Record<string, unknown>;
          const diam = ((obj.estimated_diameter as Record<string, unknown>)?.meters ?? {}) as Record<string, unknown>;
          const caArr = (obj.close_approach_data as Record<string, unknown>[]) ?? [];
          const ca = caArr[0] ?? {};
          const relVel = (ca.relative_velocity ?? {}) as Record<string, unknown>;
          const miss = (ca.miss_distance ?? {}) as Record<string, unknown>;
          return {
            id: String(obj.id ?? obj.name ?? Math.random()),
            name: String(obj.name ?? 'NEO'),
            hazardous: Boolean(obj.is_potentially_hazardous_asteroid),
            diameterMinM: Math.round(Number(diam.estimated_diameter_min ?? 25)),
            diameterMaxM: Math.round(Number(diam.estimated_diameter_max ?? 60)),
            velocityKmS: Number(Number(relVel.kilometers_per_second ?? 12).toFixed(2)),
            missLunar: Number(Number(miss.lunar ?? 15).toFixed(2)),
            missKm: Math.round(Number(miss.kilometers ?? 5766000)),
            approachTime: String(ca.close_approach_date_full ?? today),
          };
        })
        .sort((a, b) => a.missLunar - b.missLunar);
    }
  }

  let eonetLive = false;
  let eonet: LiveEonetEvent[] = [
    {
      id: 'EONET-NOMINAL',
      title: 'Global Earth Observatory Monitor',
      category: 'Earth Science',
      date: today,
      lat: 0,
      lon: 0,
      link: 'https://eonet.gsfc.nasa.gov/',
    },
  ];

  if (eonetRes.status === 'fulfilled' && eonetRes.value && Array.isArray(eonetRes.value.events)) {
    const rawEvents = eonetRes.value.events as Record<string, unknown>[];
    if (rawEvents.length > 0) {
      eonetLive = true;
      eonet = rawEvents.slice(0, 6).map((ev) => {
        const cats = (ev.categories as Record<string, unknown>[]) ?? [];
        const geom = (ev.geometry as Record<string, unknown>[]) ?? [];
        const latestG = geom[geom.length - 1] ?? {};
        const coords = Array.isArray(latestG.coordinates) ? latestG.coordinates : [];
        return {
          id: String(ev.id ?? ''),
          title: String(ev.title ?? 'Earth Event'),
          category: String(cats[0]?.title ?? 'Earth Event'),
          date: String(latestG.date ?? today).slice(0, 10),
          lon: typeof coords[0] === 'number' ? Number(coords[0].toFixed(2)) : null,
          lat: typeof coords[1] === 'number' ? Number(coords[1].toFixed(2)) : null,
          link: String(ev.link ?? 'https://eonet.gsfc.nasa.gov/'),
        };
      });
    }
  }

  let kpLive = false;
  let latestKp = 2.33;
  if (kpRes.status === 'fulfilled' && Array.isArray(kpRes.value)) {
    const vals = kpRes.value
      .map((entry) => {
        if (Array.isArray(entry)) return Number(entry[1] ?? NaN);
        if (entry && typeof entry === 'object') return Number((entry as Record<string, unknown>).Kp ?? NaN);
        return NaN;
      })
      .filter((n) => Number.isFinite(n));
    if (vals.length > 0) {
      kpLive = true;
      latestKp = vals[vals.length - 1];
    }
  }

  return NextResponse.json({
    status: 'ok',
    fetchedAt: new Date().toISOString(),
    liveSources: {
      epic: epicLive,
      neo: neoLive,
      eonet: eonetLive,
      noaaKp: kpLive,
    },
    epic,
    neoCount,
    neos,
    eonet,
    kp: {
      latestKp,
      stormState:
        latestKp >= 5 ? 'GEOMAGNETIC STORM' : latestKp >= 4 ? 'ACTIVE AURORA' : 'QUIET MAGNETOSPHERE',
    },
  });
}
