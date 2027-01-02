/**
 * Automated HTTP & Content Smoke Verification Script for CERN-X
 * Verifies every static & dynamic route returns HTTP 200 and non-empty rendered HTML.
 */
import http from 'node:http';

const BASE_URL = process.env.CERNX_BASE_URL || 'http://127.0.0.1:3000';

const ROUTES = [
  '/',
  '/projects',
  '/accelerators',
  '/experiments',
  '/detectors',
  '/simulations',
  '/studio',
  '/simulations?module=sweep-oscilloscope',
  '/simulations?module=lhc',
  '/simulations?module=lhc-fill',
  '/simulations?module=tva-timeline',
  '/simulations?module=tva-intake',
  '/simulations?module=arc-magnet',
  '/simulations?module=stark-arc-reactor',
  '/simulations?module=mcu-avengers',
  '/simulations?module=mcu-avengers&sub=pym-particles',
  '/simulations?module=mcu-avengers&sub=stormbreaker',
  '/simulations?module=mcu-avengers&sub=falcon-wings',
  '/simulations?module=mcu-avengers&sub=war-machine',
  '/simulations?module=mcu-avengers&sub=avengers-quantum',
  '/simulations?module=mcu-avengers&sub=wakanda-tech',
  '/simulations?module=mcu-avengers&sub=spider-web',
  '/simulations?module=mcu-avengers&sub=helicarrier',
  '/simulations?module=mcu-avengers&sub=doc-ock-fusion',
  '/simulations?module=dc-universe',
  '/simulations?module=dc-universe&sub=flash-imp',
  '/simulations?module=dc-universe&sub=superman-solar',
  '/simulations?module=dc-universe&sub=batman-cape',
  '/simulations?module=dc-universe&sub=green-lantern',
  '/simulations?module=dc-universe&sub=aquaman-trench',
  '/simulations?module=dc-universe&sub=dr-manhattan',
  '/simulations?module=dc-universe&sub=kryptonite-decay',
  '/simulations?module=quantum-zoom',
  '/simulations?module=mirror-dimensions',
  '/simulations?module=displaced-vertex',
  '/simulations?module=monopole-arena',
  '/simulations?module=bifrost-rays',
  '/simulations?module=neutrinos',
  '/simulations?module=feynman',
  '/simulations?module=collision-director',
  '/simulations?module=race',
  '/simulations?module=sm-3d',
  '/simulations?module=isolde',
  '/simulations?module=rich-medipix',
  '/simulations?module=cosmic',
  '/simulations?module=solar-system',
  '/simulations?module=universe-laws',
  '/simulations?module=universe-laws&sub=solar-system',
  '/simulations?module=universe-laws&sub=supernova',
  '/simulations?module=universe-laws&sub=spaghettification',
  '/simulations?module=universe-laws&sub=exoplanets',
  '/simulations?module=universe-laws&sub=alcubierre',
  '/simulations?module=universe-laws&sub=space-weather',
  '/simulations?module=universe-laws&sub=kessler',
  '/simulations?module=rocket-aero',
  '/simulations?module=rocket-aero&sub=landing',
  '/simulations?module=rocket-aero&sub=slingshot',
  '/simulations?module=rocket-aero&sub=reentry',
  '/simulations?module=rocket-aero&sub=deep-propulsion',
  '/simulations?module=antimatter',
  '/simulations?module=bragg-peak',
  '/simulations?module=dark-matter',
  '/simulations?module=alice',
  '/simulations?module=cloud-chamber',
  '/simulations?module=periodic-table',
  '/simulations?module=create-element',
  '/computing',
  '/engineering',
  '/ai-lab',
  '/open-data',
  '/detectors?detector=cms',
  '/learn',
  '/research',
  '/methodology',
  '/portfolio',
  '/simulations?module=cern-frontiers',
  '/simulations?module=cern-frontiers&sub=faser-ship',
  '/simulations?module=cern-frontiers&sub=na62-kaon',
  '/simulations?module=cern-frontiers&sub=cloud-aerosol',
  '/simulations?module=cern-frontiers&sub=linac4-stripping',
  '/simulations?module=cern-frontiers&sub=collimator-dump',
  '/simulations?module=cern-frontiers&sub=muon-g2',
  '/simulations?module=cern-frontiers&sub=jet-calorimeter',
  '/simulations?module=cern-partners',
  '/simulations?module=cern-partners&sub=bl4s',
  '/simulations?module=cern-partners&sub=sesame',
  '/simulations?module=cern-partners&sub=luxe',
  '/simulations?module=cern-partners&sub=dune',
  '/simulations?module=cern-partners&sub=wlcg',
  '/simulations?module=cern-partners&sub=competitions',
  '/simulations?module=unsolved-frontiers',
  '/simulations?module=unsolved-frontiers&sub=strong-cp-axion',
  '/simulations?module=unsolved-frontiers&sub=riemann-primes',
  '/simulations?module=unsolved-frontiers&sub=navier-stokes-turbulence',
  '/simulations?module=unsolved-frontiers&sub=abiogenesis-rna',
  '/simulations?module=applied-frontier',
  '/simulations?module=applied-frontier&sub=flash-therapy',
  '/simulations?module=applied-frontier&sub=tof-pet',
  '/simulations?module=applied-frontier&sub=charm-rad',
  '/simulations?module=applied-frontier&sub=cryo-quantum',
  '/simulations?module=applied-frontier&sub=gw-interferometer',
  '/simulations?module=quantum-nuclear',
  '/simulations?module=quantum-nuclear&sub=double-slit',
  '/simulations?module=quantum-nuclear&sub=qubit-bloch',
  '/simulations?module=quantum-nuclear&sub=fission-fusion',
  '/simulations?module=quantum-nuclear&sub=binding-stellar',
  '/simulations?module=quantum-nuclear&sub=laser-bec',
  '/simulations?module=quantum-nuclear&sub=isotopes-pet',
  '/simulations?module=space-missions',
  '/simulations?module=space-missions&sub=porkchop',
  '/simulations?module=space-missions&sub=artemis-lunar',
  '/simulations?module=space-missions&sub=rendezvous',
  '/simulations?module=space-missions&sub=oneill-gravity',
  '/simulations?module=space-missions&sub=jwst-shield',
  '/simulations?module=space-missions&sub=dyson-climate',
  '/simulations?module=waves-earth',
  '/simulations?module=waves-earth&sub=fourier-heisenberg',
  '/simulations?module=waves-earth&sub=chaos-lorenz',
  '/simulations?module=waves-earth&sub=seismic-core',
  '/simulations?module=waves-earth&sub=karman-cfd',
  '/simulations?module=event-player',
  '/simulations?module=mission-exam',
  '/simulations?module=physics-playground',
  '/simulations?module=physics-playground&sub=cyclotron',
  '/simulations?module=physics-playground&sub=orbital-golf',
  '/simulations?module=physics-playground&sub=ripple-tank',
  '/simulations?module=physics-playground&sub=coulomb-field',
  '/simulations?module=physics-playground&sub=cosmic-muons',
  '/simulations?module=physics-playground&sub=betatron-pong',
  '/simulations?module=planetary-survival',
  '/simulations?module=planetary-survival&sub=survival',
  '/simulations?module=planetary-survival&sub=isru-chemistry',
  '/simulations?module=chemistry-lab',
  '/simulations?module=chemistry-lab&sub=acids-bases',
  '/simulations?module=chemistry-lab&sub=kinetics-arrhenius',
  '/simulations?module=chemistry-lab&sub=vsepr-bonding',
  '/simulations?module=chemistry-lab&sub=gas-laws',
  '/simulations?module=chemistry-lab&sub=electrochemistry-redox',
  '/simulations?module=chemistry-lab&sub=le-chatelier',
  '/simulations?module=chemistry-lab&sub=colligative-phase',
  '/simulations?module=chemistry-lab&sub=spectroscopy-flame',
  '/simulations?module=chemistry-lab&sub=organic-functional',
  '/simulations?module=core-physics',
  '/simulations?module=core-physics&sub=beamline-builder',
  '/simulations?module=core-physics&sub=optics-bench',
  '/simulations?module=core-physics&sub=thermo-engines',
  '/simulations?module=core-physics&sub=semiconductor-lab',
  '/notebook',
  '/compare',
  '/nasa',
  '/nasa?directorate=missions',
  '/future-tech',
  '/frontiers',
  '/frontiers?problem=hierarchy-naturalness',
  '/frontiers?problem=measurement-collapse',
  '/challenges',
  '/profile',
  '/brand',
  '/about',
  '/sitemap.xml',
  '/robots.txt',
  '/llms.txt',
  '/og-parton.png',
  '/api/health',
  '/api/cern-live',
  '/api/nasa-live',
  '/api/space-weather',
  '/api/groq',
];

function checkRoute(path) {
  return new Promise((resolve) => {
    http
      .get(`${BASE_URL}${path}`, (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          const body = buf.toString('utf8');
          const isApi = path.startsWith('/api/');
          const isSeo =
            path === '/sitemap.xml' ||
            path === '/robots.txt' ||
            path === '/llms.txt' ||
            path === '/og-parton.png';
          let ok = false;
          if (res.statusCode === 200) {
            if (isApi) ok = body.includes('"status":"ok"') || body.includes('"records"') || body.includes('"latestKp"');
            else if (path === '/sitemap.xml') ok = body.includes('<urlset') && body.includes('/simulations');
            else if (path === '/robots.txt') ok = body.includes('Sitemap:');
            else if (path === '/llms.txt') ok = body.includes('PARTON');
            else if (isSeo) ok = buf.length > 5000;
            else ok = buf.length > 500 && !body.includes('Application error') && !body.includes('__next_error__');
          }
          resolve({ path, status: res.statusCode, bytes: buf.length, ok });
        });
      })
      .on('error', (err) => {
        resolve({ path, status: 0, bytes: 0, ok: false, error: err.message });
      });
  });
}

(async () => {
  console.log(`[PARTON Route Smoke] Checking ${ROUTES.length} routes on ${BASE_URL}...`);
  let passed = 0;
  for (const r of ROUTES) {
    const res = await checkRoute(r);
    console.log(`  ${res.ok ? 'PASS' : 'FAIL'} [${res.status}] ${res.path} (${res.bytes} bytes)`);
    if (res.ok) passed++;
  }
  console.log(`[PARTON Route Smoke] Summary: ${passed}/${ROUTES.length} routes healthy.`);
  if (passed !== ROUTES.length) process.exit(1);
})();
