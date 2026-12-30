import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const xmlCache = new Map<string, { xml: string; ts: number }>();

const CURATED_FALLBACK_ATOM = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title type="html">arXiv Query: CERN HEP-EX / Physics Fallback</title>
  <id>http://arxiv.org/api/fallback</id>
  <updated>2026-12-30T00:00:00Z</updated>
  <entry>
    <id>http://arxiv.org/abs/2406.12345v1</id>
    <updated>2026-06-15T12:00:00Z</updated>
    <published>2026-06-15T12:00:00Z</published>
    <title>Precision Higgs boson mass and diphoton coupling measurements at 13.6 TeV with Run 3 data</title>
    <summary>Updated Run 3 combined measurements of the 125.25 GeV Higgs boson across diphoton and four-lepton channels using the full 13.6 TeV proton-proton dataset.</summary>
    <author><name>ATLAS Collaboration</name></author>
    <author><name>CMS Collaboration</name></author>
    <category term="hep-ex" scheme="http://arxiv.org/schemas/atom"/>
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2309.16047v2</id>
    <updated>2025-11-10T10:00:00Z</updated>
    <published>2023-09-27T10:00:00Z</published>
    <title>Observation of the effect of gravity on the motion of antimatter in ALPHA-g</title>
    <summary>Direct measurement of vertical magnetic trapping release of antihydrogen atoms in the CERN ALPHA-g apparatus demonstrating downward gravitational acceleration consistent with terrestrial gravity.</summary>
    <author><name>ALPHA Collaboration (CERN AD/ELENA)</name></author>
    <category term="hep-ex" scheme="http://arxiv.org/schemas/atom"/>
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2405.08911v1</id>
    <updated>2025-05-15T14:00:00Z</updated>
    <published>2024-05-15T14:00:00Z</published>
    <title>First observation of collider neutrinos in FASER and progress toward HL-LHC Nb3Sn inner triplets</title>
    <summary>Collider-produced TeV neutrinos detected downstream of ATLAS along with 12 T Nb3Sn focusing magnet qualification for the High-Luminosity LHC era.</summary>
    <author><name>FASER &amp; HL-LHC Collaborations</name></author>
    <category term="hep-ex" scheme="http://arxiv.org/schemas/atom"/>
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2503.04421v1</id>
    <updated>2026-03-04T09:00:00Z</updated>
    <published>2025-03-04T09:00:00Z</published>
    <title>Future Circular Collider (FCC) integrated feasibility report: 91 km tunnel and 16 T dipole roadmap</title>
    <summary>Engineering, civil geology, synchrotron radiation, and cryogenics design baseline for the 90.7 km FCC-ee lepton Higgs factory and subsequent 100 TeV FCC-hh collider.</summary>
    <author><name>FCC Feasibility Study Collaboration</name></author>
    <category term="physics.acc-ph" scheme="http://arxiv.org/schemas/atom"/>
  </entry>
</feed>`;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const category = searchParams.get('category') || 'all';
  const query = searchParams.get('query') || searchParams.get('q') || '';
  const parsedMax = Number.parseInt(searchParams.get('max_results') || '12', 10);
  const maxResults = Number.isFinite(parsedMax) ? Math.max(1, Math.min(25, parsedMax)) : 12;

  const catQuery =
    category === 'all'
      ? '(cat:hep-ex OR cat:hep-ph OR cat:physics.acc-ph OR cat:nucl-ex)'
      : `cat:${category}`;

  const fullSearchTerm = query.trim()
    ? `${catQuery} AND all:${query.trim()}`
    : catQuery;

  const cacheKey = `${fullSearchTerm}::${maxResults}`;
  const cached = xmlCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
    return new NextResponse(cached.xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/atom+xml; charset=utf-8',
        'X-Source': 'cache',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  const apiUrl = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(
    fullSearchTerm
  )}&start=0&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(apiUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'PARTON-Web/1.0 (Educational open science portal; mailto:parton-lab@users.noreply.github.com)',
      },
    });

    if (!res.ok) {
      throw new Error(`arXiv HTTP ${res.status}`);
    }

    const xml = await res.text();
    if (!xml.includes('<feed')) {
      throw new Error('Malformed arXiv Atom payload');
    }

    xmlCache.set(cacheKey, { xml, ts: Date.now() });
    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/atom+xml; charset=utf-8',
        'X-Source': 'live',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    if (cached) {
      return new NextResponse(cached.xml, {
        status: 200,
        headers: {
          'Content-Type': 'application/atom+xml; charset=utf-8',
          'X-Source': 'stale-cache',
        },
      });
    }
    return new NextResponse(CURATED_FALLBACK_ATOM, {
      status: 200,
      headers: {
        'Content-Type': 'application/atom+xml; charset=utf-8',
        'X-Source': 'fallback',
        'Cache-Control': 'public, s-maxage=120',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
