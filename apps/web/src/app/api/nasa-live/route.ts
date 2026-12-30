import { NextRequest, NextResponse } from 'next/server';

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
  source: 'NeoWs' | 'JPL-CAD';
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

export interface LiveExoplanetItem {
  name: string;
  host: string;
  facility: string;
  year: number;
  periodDays: number;
  radiusEarth: number;
  eqTempK: number;
  distancePc: number;
}

export interface LiveDonkiCme {
  id: string;
  startTime: string;
  sourceLocation: string;
  speedKmS: number;
  halfAngleDeg: number;
  note: string;
}

export interface LiveNasaImageItem {
  nasaId: string;
  title: string;
  center: string;
  dateCreated: string;
  thumbUrl: string;
  detailUrl: string;
}

async function fetchJsonWithTimeout<T>(url: string, ms = 4500): Promise<T> {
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
 * Multi-feed NASA Open-Data & Space Weather Aggregator:
 *  1. NASA DSCOVR EPIC L1 Earth camera metadata
 *  2. NASA NeoWs Near-Earth Asteroid flybys today
 *  3. NASA JPL SBDB Close-Approach Data API (cad.api)
 *  4. NASA EONET v3 global Earth hazards
 *  5. NASA Exoplanet Archive TAP API (TESS / JWST / Gaia confirmed planets)
 *  6. NASA DONKI Coronal Mass Ejections (CMEs)
 *  7. NASA Image & Video Library search (images-api.nasa.gov)
 *  8. NOAA SWPC Planetary Kp index
 *  9. NOAA SWPC F10.7 cm solar radio flux
 */
export async function GET(req: NextRequest) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const start14 = new Date(now.getTime() - 14 * 86400 * 1000).toISOString().slice(0, 10);
  const apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
  const rawQuery = req.nextUrl.searchParams.get('q')?.trim() || 'Artemis';
  const safeQuery = rawQuery.slice(0, 60);

  const exoSql =
    'select+top+10+pl_name,hostname,disc_facility,disc_year,pl_orbper,pl_rade,pl_eqt,sy_dist+from+pscomppars+where+pl_rade+is+not+null+and+pl_orbper+is+not+null+and+pl_eqt+is+not+null+and+disc_year+%3E%3D+2022+order+by+disc_year+desc,pl_rade+asc';

  const [epicRes, neoRes, cadRes, eonetRes, exoRes, cmeRes, imgRes, kpRes, f107Res] =
    await Promise.allSettled([
      fetchJsonWithTimeout<unknown[]>('https://epic.gsfc.nasa.gov/api/natural', 5500),
      fetchJsonWithTimeout<Record<string, unknown>>(
        `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${apiKey}`,
        5500
      ),
      fetchJsonWithTimeout<Record<string, unknown>>(
        'https://ssd-api.jpl.nasa.gov/cad.api?dist-max=0.05&sort=date&limit=6',
        5500
      ),
      fetchJsonWithTimeout<Record<string, unknown>>(
        'https://eonet.gsfc.nasa.gov/api/v3/events?limit=6&status=open',
        5500
      ),
      fetchJsonWithTimeout<Record<string, unknown>[]>(
        `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${exoSql}&format=json`,
        8500
      ),
      fetchJsonWithTimeout<Record<string, unknown>[]>(
        `https://api.nasa.gov/DONKI/CME?startDate=${start14}&api_key=${apiKey}`,
        5500
      ),
      fetchJsonWithTimeout<Record<string, unknown>>(
        `https://images-api.nasa.gov/search?q=${encodeURIComponent(safeQuery)}&media_type=image&page_size=24`,
        5500
      ),
      fetchJsonWithTimeout<unknown[]>(
        'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
        4000
      ),
      fetchJsonWithTimeout<Record<string, unknown>[]>(
        'https://services.swpc.noaa.gov/json/f107_cm_flux.json',
        4000
      ),
    ]);

  // 1. DSCOVR EPIC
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
        caption: String(raw.caption ?? 'NASA DSCOVR EPIC L1 full-disk Earth view'),
        lat: Number(coords.lat ?? 0),
        lon: Number(coords.lon ?? 0),
        distanceKm: dist > 100000 ? Math.round(dist) : 1495000,
        imageUrl: `https://epic.gsfc.nasa.gov/archive/natural/${ymd[0]}/${ymd[1]}/${ymd[2]}/thumbs/${img}.jpg`,
      };
    }
  }

  // 2. NeoWs + 3. JPL CAD combined asteroid feed
  let neoLive = false;
  let jplCadLive = false;
  let neoCount = 3;
  const neos: LiveNeoItem[] = [];

  if (neoRes.status === 'fulfilled' && neoRes.value && typeof neoRes.value === 'object') {
    const map = neoRes.value.near_earth_objects as Record<string, unknown[]> | undefined;
    const list = (map && (map[today] || Object.values(map)[0])) ?? [];
    if (Array.isArray(list) && list.length > 0) {
      neoLive = true;
      neoCount = Number(neoRes.value.element_count ?? list.length);
      for (const item of list.slice(0, 6)) {
        const obj = item as Record<string, unknown>;
        const diam = ((obj.estimated_diameter as Record<string, unknown>)?.meters ?? {}) as Record<string, unknown>;
        const ca = ((obj.close_approach_data as Record<string, unknown>[]) ?? [])[0] ?? {};
        const relVel = (ca.relative_velocity ?? {}) as Record<string, unknown>;
        const miss = (ca.miss_distance ?? {}) as Record<string, unknown>;
        neos.push({
          id: `neows-${String(obj.id ?? obj.name)}`,
          name: String(obj.name ?? 'NEO'),
          hazardous: Boolean(obj.is_potentially_hazardous_asteroid),
          diameterMinM: Math.round(Number(diam.estimated_diameter_min ?? 25)),
          diameterMaxM: Math.round(Number(diam.estimated_diameter_max ?? 60)),
          velocityKmS: Number(Number(relVel.kilometers_per_second ?? 12).toFixed(2)),
          missLunar: Number(Number(miss.lunar ?? 15).toFixed(2)),
          missKm: Math.round(Number(miss.kilometers ?? 5766000)),
          approachTime: String(ca.close_approach_date_full ?? today),
          source: 'NeoWs',
        });
      }
    }
  }

  if (cadRes.status === 'fulfilled' && cadRes.value && Array.isArray(cadRes.value.data)) {
    const rows = cadRes.value.data as string[][];
    if (rows.length > 0) {
      jplCadLive = true;
      for (const r of rows.slice(0, 5)) {
        const distAu = Number(r[4] ?? 0.04);
        const hMag = Number(r[10] ?? 25);
        // Approximate diameter from absolute magnitude H assuming albedo p_V = 0.14
        const estDiamM = Math.max(8, Math.round((1329 / Math.sqrt(0.14)) * Math.pow(10, -0.2 * hMag) * 1000));
        const missKm = Math.round(distAu * 149_597_870.7);
        neos.push({
          id: `jpl-${r[0]}`,
          name: `${r[0]} (JPL CAD)`,
          hazardous: estDiamM >= 140 && distAu < 0.05,
          diameterMinM: Math.round(estDiamM * 0.7),
          diameterMaxM: Math.round(estDiamM * 1.3),
          velocityKmS: Number(Number(r[7] ?? 14).toFixed(2)),
          missLunar: Number((missKm / 384400).toFixed(2)),
          missKm,
          approachTime: String(r[3] ?? today),
          source: 'JPL-CAD',
        });
      }
    }
  }

  if (neos.length === 0) {
    neos.push(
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
        source: 'NeoWs',
      },
      {
        id: 'nominal-neo-2',
        name: '99942 Apophis (2029 Ref)',
        hazardous: true,
        diameterMinM: 310,
        diameterMaxM: 370,
        velocityKmS: 12.6,
        missLunar: 0.083,
        missKm: 31860,
        approachTime: '2029-Apr-13 21:46',
        source: 'JPL-CAD',
      }
    );
  } else {
    neos.sort((a, b) => a.missLunar - b.missLunar);
  }

  // 4. EONET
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

  // 5. NASA Exoplanet Archive (TESS / JWST / Gaia confirmed exoplanets)
  let exoLive = false;
  let exoplanets: LiveExoplanetItem[] = [
    {
      name: 'TOI-201 d (Nominal Ref)',
      host: 'TOI-201',
      facility: 'Transiting Exoplanet Survey Satellite (TESS)',
      year: 2026,
      periodDays: 5.85,
      radiusEarth: 1.39,
      eqTempK: 1338,
      distancePc: 113.8,
    },
    {
      name: 'TRAPPIST-1 e (Ref)',
      host: 'TRAPPIST-1',
      facility: 'JWST / Spitzer',
      year: 2024,
      periodDays: 6.1,
      radiusEarth: 0.92,
      eqTempK: 251,
      distancePc: 12.4,
    },
  ];
  if (exoRes.status === 'fulfilled' && Array.isArray(exoRes.value) && exoRes.value.length > 0) {
    exoLive = true;
    exoplanets = exoRes.value.slice(0, 8).map((p) => ({
      name: String(p.pl_name ?? 'Exoplanet'),
      host: String(p.hostname ?? 'Host Star'),
      facility: String(p.disc_facility ?? 'NASA Exoplanet Archive'),
      year: Number(p.disc_year ?? 2026),
      periodDays: Number(Number(p.pl_orbper ?? 10).toFixed(2)),
      radiusEarth: Number(Number(p.pl_rade ?? 1.5).toFixed(2)),
      eqTempK: Math.round(Number(p.pl_eqt ?? 350)),
      distancePc: Number(Number(p.sy_dist ?? 45).toFixed(1)),
    }));
  }

  // 6. NASA DONKI Coronal Mass Ejections
  let cmeLive = false;
  let cmes: LiveDonkiCme[] = [
    {
      id: 'DONKI-NOMINAL-CME',
      startTime: `${today}T06:00Z`,
      sourceLocation: 'N19E60',
      speedKmS: 420,
      halfAngleDeg: 22,
      note: 'Nominal solar wind / CME baseline.',
    },
  ];
  if (cmeRes.status === 'fulfilled' && Array.isArray(cmeRes.value) && cmeRes.value.length > 0) {
    cmeLive = true;
    cmes = cmeRes.value
      .slice(-6)
      .reverse()
      .map((c) => {
        const analyses = (c.cmeAnalyses as Record<string, unknown>[]) ?? [];
        const best = analyses.find((a) => a.isMostAccurate) ?? analyses[0] ?? {};
        return {
          id: String(c.activityID ?? 'CME'),
          startTime: String(c.startTime ?? today),
          sourceLocation: String(c.sourceLocation || 'Solar Disk'),
          speedKmS: Math.round(Number(best.speed ?? 450)),
          halfAngleDeg: Math.round(Number(best.halfAngle ?? 24)),
          note: String(best.note ?? c.note ?? 'SOHO LASCO / GOES CCOR CME detection'),
        };
      });
  }

  // 7. NASA Image & Video Library (prioritize real mission photos, filter white logos & duplicate titles)
  let imagesLive = false;
  let images: LiveNasaImageItem[] = [];
  if (imgRes.status === 'fulfilled' && imgRes.value && typeof imgRes.value === 'object') {
    const col = imgRes.value.collection as Record<string, unknown> | undefined;
    const items = (col?.items as Record<string, unknown>[]) ?? [];
    if (Array.isArray(items) && items.length > 0) {
      imagesLive = true;
      const seenTitles = new Set<string>();
      const mapped = items
        .map((it) => {
          const d = ((it.data as Record<string, unknown>[]) ?? [])[0] ?? {};
          const links = (it.links as Record<string, unknown>[]) ?? [];
          const nasaId = String(d.nasa_id ?? '');
          return {
            nasaId,
            title: String(d.title ?? 'NASA Mission Archive').trim(),
            center: String(d.center ?? 'NASA'),
            dateCreated: String(d.date_created ?? today).slice(0, 10),
            thumbUrl: String(links[0]?.href ?? ''),
            detailUrl: nasaId ? `https://images.nasa.gov/details/${encodeURIComponent(nasaId)}` : 'https://images.nasa.gov/',
          };
        })
        .filter((x) => {
          if (!x.thumbUrl) return false;
          const key = x.title.toLowerCase().replace(/\s+/g, ' ');
          if (seenTitles.has(key)) return false;
          seenTitles.add(key);
          return true;
        });

      const nonLogos = mapped.filter(
        (x) => !/\b(logo|wordmark|patch|insignia|lockup|emblem|white\s*rgb)\b/i.test(x.title)
      );
      images = (nonLogos.length >= 6 ? nonLogos : mapped).slice(0, 6);
    }
  }

  // 8. NOAA Kp + 9. F10.7 cm Solar Flux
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

  let f107Live = false;
  let solarFluxSfu = 140;
  if (f107Res.status === 'fulfilled' && Array.isArray(f107Res.value) && f107Res.value.length > 0) {
    const val = Number(f107Res.value[0]?.flux ?? NaN);
    if (Number.isFinite(val)) {
      f107Live = true;
      solarFluxSfu = val;
    }
  }

  return NextResponse.json({
    status: 'ok',
    fetchedAt: now.toISOString(),
    imageQuery: safeQuery,
    liveSources: {
      epic: epicLive,
      neo: neoLive,
      jplCad: jplCadLive,
      eonet: eonetLive,
      exoplanets: exoLive,
      donkiCme: cmeLive,
      images: imagesLive,
      noaaKp: kpLive,
      solarF107: f107Live,
    },
    epic,
    neoCount: neos.length || neoCount,
    neos,
    eonet,
    exoplanets,
    cmes,
    images,
    kp: {
      latestKp,
      solarFluxSfu,
      stormState:
        latestKp >= 5 ? 'GEOMAGNETIC STORM' : latestKp >= 4 ? 'ACTIVE AURORA' : 'QUIET MAGNETOSPHERE',
    },
  });
}
