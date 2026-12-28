'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCernGridBackdrop,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Atom, Zap, Sparkles, Flame, ShieldCheck, Play } from 'lucide-react';

type OriginType = 'big-bang' | 'stellar' | 'merger' | 'lab';
type SynthMode = 'spallation' | 'fusion' | 'neutron';

interface ElementInfo {
  z: number;
  sym: string;
  name: string;
  mass: string;
  row: number;
  col: number;
  groupLabel: string;
  origin: OriginType;
  cernTag?: string;
  cernDetail?: string;
  eli5: string;
}

// Complete 118 elements with accurate periodic grid positions (row 1-7, lanth row 9, act row 10)
const RAW_ELEMENTS: [number, string, string, string, number, number, string, OriginType][] = [
  [1, 'H', 'Hydrogen', '1.008', 1, 1, 'Nonmetal', 'big-bang'],
  [2, 'He', 'Helium', '4.0026', 1, 18, 'Noble gas', 'big-bang'],
  [3, 'Li', 'Lithium', '6.94', 2, 1, 'Alkali metal', 'big-bang'],
  [4, 'Be', 'Beryllium', '9.0122', 2, 2, 'Alkaline earth', 'stellar'],
  [5, 'B', 'Boron', '10.81', 2, 13, 'Metalloid', 'stellar'],
  [6, 'C', 'Carbon', '12.011', 2, 14, 'Nonmetal', 'stellar'],
  [7, 'N', 'Nitrogen', '14.007', 2, 15, 'Nonmetal', 'stellar'],
  [8, 'O', 'Oxygen', '15.999', 2, 16, 'Nonmetal', 'stellar'],
  [9, 'F', 'Fluorine', '18.998', 2, 17, 'Halogen', 'stellar'],
  [10, 'Ne', 'Neon', '20.180', 2, 18, 'Noble gas', 'stellar'],
  [11, 'Na', 'Sodium', '22.990', 3, 1, 'Alkali metal', 'stellar'],
  [12, 'Mg', 'Magnesium', '24.305', 3, 2, 'Alkaline earth', 'stellar'],
  [13, 'Al', 'Aluminium', '26.982', 3, 13, 'Post-transition', 'stellar'],
  [14, 'Si', 'Silicon', '28.085', 3, 14, 'Metalloid', 'stellar'],
  [15, 'P', 'Phosphorus', '30.974', 3, 15, 'Nonmetal', 'stellar'],
  [16, 'S', 'Sulfur', '32.06', 3, 16, 'Nonmetal', 'stellar'],
  [17, 'Cl', 'Chlorine', '35.45', 3, 17, 'Halogen', 'stellar'],
  [18, 'Ar', 'Argon', '39.948', 3, 18, 'Noble gas', 'stellar'],
  [19, 'K', 'Potassium', '39.098', 4, 1, 'Alkali metal', 'stellar'],
  [20, 'Ca', 'Calcium', '40.078', 4, 2, 'Alkaline earth', 'stellar'],
  [21, 'Sc', 'Scandium', '44.956', 4, 3, 'Transition', 'stellar'],
  [22, 'Ti', 'Titanium', '47.867', 4, 4, 'Transition', 'stellar'],
  [23, 'V', 'Vanadium', '50.942', 4, 5, 'Transition', 'stellar'],
  [24, 'Cr', 'Chromium', '51.996', 4, 6, 'Transition', 'stellar'],
  [25, 'Mn', 'Manganese', '54.938', 4, 7, 'Transition', 'stellar'],
  [26, 'Fe', 'Iron', '55.845', 4, 8, 'Transition', 'stellar'],
  [27, 'Co', 'Cobalt', '58.933', 4, 9, 'Transition', 'stellar'],
  [28, 'Ni', 'Nickel', '58.693', 4, 10, 'Transition', 'stellar'],
  [29, 'Cu', 'Copper', '63.546', 4, 11, 'Transition', 'stellar'],
  [30, 'Zn', 'Zinc', '65.38', 4, 12, 'Transition', 'stellar'],
  [31, 'Ga', 'Gallium', '69.723', 4, 13, 'Post-transition', 'stellar'],
  [32, 'Ge', 'Germanium', '72.630', 4, 14, 'Metalloid', 'stellar'],
  [33, 'As', 'Arsenic', '74.922', 4, 15, 'Metalloid', 'stellar'],
  [34, 'Se', 'Selenium', '78.971', 4, 16, 'Nonmetal', 'stellar'],
  [35, 'Br', 'Bromine', '79.904', 4, 17, 'Halogen', 'stellar'],
  [36, 'Kr', 'Krypton', '83.798', 4, 18, 'Noble gas', 'stellar'],
  [37, 'Rb', 'Rubidium', '85.468', 5, 1, 'Alkali metal', 'stellar'],
  [38, 'Sr', 'Strontium', '87.62', 5, 2, 'Alkaline earth', 'stellar'],
  [39, 'Y', 'Yttrium', '88.906', 5, 3, 'Transition', 'stellar'],
  [40, 'Zr', 'Zirconium', '91.224', 5, 4, 'Transition', 'stellar'],
  [41, 'Nb', 'Niobium', '92.906', 5, 5, 'Transition', 'stellar'],
  [42, 'Mo', 'Molybdenum', '95.95', 5, 6, 'Transition', 'merger'],
  [43, 'Tc', 'Technetium', '(98)', 5, 7, 'Transition', 'lab'],
  [44, 'Ru', 'Ruthenium', '101.07', 5, 8, 'Transition', 'merger'],
  [45, 'Rh', 'Rhodium', '102.91', 5, 9, 'Transition', 'merger'],
  [46, 'Pd', 'Palladium', '106.42', 5, 10, 'Transition', 'merger'],
  [47, 'Ag', 'Silver', '107.87', 5, 11, 'Transition', 'merger'],
  [48, 'Cd', 'Cadmium', '112.41', 5, 12, 'Transition', 'stellar'],
  [49, 'In', 'Indium', '114.82', 5, 13, 'Post-transition', 'stellar'],
  [50, 'Sn', 'Tin', '118.71', 5, 14, 'Post-transition', 'stellar'],
  [51, 'Sb', 'Antimony', '121.76', 5, 15, 'Metalloid', 'merger'],
  [52, 'Te', 'Tellurium', '127.60', 5, 16, 'Metalloid', 'merger'],
  [53, 'I', 'Iodine', '126.90', 5, 17, 'Halogen', 'merger'],
  [54, 'Xe', 'Xenon', '131.29', 5, 18, 'Noble gas', 'merger'],
  [55, 'Cs', 'Caesium', '132.91', 6, 1, 'Alkali metal', 'merger'],
  [56, 'Ba', 'Barium', '137.33', 6, 2, 'Alkaline earth', 'stellar'],
  [57, 'La', 'Lanthanum', '138.91', 9, 3, 'Lanthanide', 'stellar'],
  [58, 'Ce', 'Cerium', '140.12', 9, 4, 'Lanthanide', 'stellar'],
  [59, 'Pr', 'Praseodymium', '140.91', 9, 5, 'Lanthanide', 'merger'],
  [60, 'Nd', 'Neodymium', '144.24', 9, 6, 'Lanthanide', 'merger'],
  [61, 'Pm', 'Promethium', '(145)', 9, 7, 'Lanthanide', 'lab'],
  [62, 'Sm', 'Samarium', '150.36', 9, 8, 'Lanthanide', 'merger'],
  [63, 'Eu', 'Europium', '151.96', 9, 9, 'Lanthanide', 'merger'],
  [64, 'Gd', 'Gadolinium', '157.25', 9, 10, 'Lanthanide', 'merger'],
  [65, 'Tb', 'Terbium', '158.93', 9, 11, 'Lanthanide', 'merger'],
  [66, 'Dy', 'Dysprosium', '162.50', 9, 12, 'Lanthanide', 'merger'],
  [67, 'Ho', 'Holmium', '164.93', 9, 13, 'Lanthanide', 'merger'],
  [68, 'Er', 'Erbium', '167.26', 9, 14, 'Lanthanide', 'merger'],
  [69, 'Tm', 'Thulium', '168.93', 9, 15, 'Lanthanide', 'merger'],
  [70, 'Yb', 'Ytterbium', '173.05', 9, 16, 'Lanthanide', 'merger'],
  [71, 'Lu', 'Lutetium', '174.97', 9, 17, 'Lanthanide', 'merger'],
  [72, 'Hf', 'Hafnium', '178.49', 6, 4, 'Transition', 'merger'],
  [73, 'Ta', 'Tantalum', '180.95', 6, 5, 'Transition', 'merger'],
  [74, 'W', 'Tungsten', '183.84', 6, 6, 'Transition', 'merger'],
  [75, 'Re', 'Rhenium', '186.21', 6, 7, 'Transition', 'merger'],
  [76, 'Os', 'Osmium', '190.23', 6, 8, 'Transition', 'merger'],
  [77, 'Ir', 'Iridium', '192.22', 6, 9, 'Transition', 'merger'],
  [78, 'Pt', 'Platinum', '195.08', 6, 10, 'Transition', 'merger'],
  [79, 'Au', 'Gold', '196.97', 6, 11, 'Transition', 'merger'],
  [80, 'Hg', 'Mercury', '200.59', 6, 12, 'Transition', 'merger'],
  [81, 'Tl', 'Thallium', '204.38', 6, 13, 'Post-transition', 'stellar'],
  [82, 'Pb', 'Lead', '207.2', 6, 14, 'Post-transition', 'stellar'],
  [83, 'Bi', 'Bismuth', '208.98', 6, 15, 'Post-transition', 'stellar'],
  [84, 'Po', 'Polonium', '(209)', 6, 16, 'Post-transition', 'merger'],
  [85, 'At', 'Astatine', '(210)', 6, 17, 'Halogen', 'lab'],
  [86, 'Rn', 'Radon', '(222)', 6, 18, 'Noble gas', 'merger'],
  [87, 'Fr', 'Francium', '(223)', 7, 1, 'Alkali metal', 'lab'],
  [88, 'Ra', 'Radium', '(226)', 7, 2, 'Alkaline earth', 'merger'],
  [89, 'Ac', 'Actinium', '(227)', 10, 3, 'Actinide', 'lab'],
  [90, 'Th', 'Thorium', '232.04', 10, 4, 'Actinide', 'merger'],
  [91, 'Pa', 'Protactinium', '231.04', 10, 5, 'Actinide', 'merger'],
  [92, 'U', 'Uranium', '238.03', 10, 6, 'Actinide', 'merger'],
  [93, 'Np', 'Neptunium', '(237)', 10, 7, 'Actinide', 'lab'],
  [94, 'Pu', 'Plutonium', '(244)', 10, 8, 'Actinide', 'lab'],
  [95, 'Am', 'Americium', '(243)', 10, 9, 'Actinide', 'lab'],
  [96, 'Cm', 'Curium', '(247)', 10, 10, 'Actinide', 'lab'],
  [97, 'Bk', 'Berkelium', '(247)', 10, 11, 'Actinide', 'lab'],
  [98, 'Cf', 'Californium', '(251)', 10, 12, 'Actinide', 'lab'],
  [99, 'Es', 'Einsteinium', '(252)', 10, 13, 'Actinide', 'lab'],
  [100, 'Fm', 'Fermium', '(257)', 10, 14, 'Actinide', 'lab'],
  [101, 'Md', 'Mendelevium', '(258)', 10, 15, 'Actinide', 'lab'],
  [102, 'No', 'Nobelium', '(259)', 10, 16, 'Actinide', 'lab'],
  [103, 'Lr', 'Lawrencium', '(266)', 10, 17, 'Actinide', 'lab'],
  [104, 'Rf', 'Rutherfordium', '(267)', 7, 4, 'Superheavy', 'lab'],
  [105, 'Db', 'Dubnium', '(268)', 7, 5, 'Superheavy', 'lab'],
  [106, 'Sg', 'Seaborgium', '(269)', 7, 6, 'Superheavy', 'lab'],
  [107, 'Bh', 'Bohrium', '(270)', 7, 7, 'Superheavy', 'lab'],
  [108, 'Hs', 'Hassium', '(277)', 7, 8, 'Superheavy', 'lab'],
  [109, 'Mt', 'Meitnerium', '(278)', 7, 9, 'Superheavy', 'lab'],
  [110, 'Ds', 'Darmstadtium', '(281)', 7, 10, 'Superheavy', 'lab'],
  [111, 'Rg', 'Roentgenium', '(282)', 7, 11, 'Superheavy', 'lab'],
  [112, 'Cn', 'Copernicium', '(285)', 7, 12, 'Superheavy', 'lab'],
  [113, 'Nh', 'Nihonium', '(286)', 7, 13, 'Superheavy', 'lab'],
  [114, 'Fl', 'Flerovium', '(289)', 7, 14, 'Superheavy', 'lab'],
  [115, 'Mc', 'Moscovium', '(290)', 7, 15, 'Superheavy', 'lab'],
  [116, 'Lv', 'Livermorium', '(293)', 7, 16, 'Superheavy', 'lab'],
  [117, 'Ts', 'Tennessine', '(294)', 7, 17, 'Superheavy', 'lab'],
  [118, 'Og', 'Oganesson', '(294)', 7, 18, 'Superheavy', 'lab'],
];

const CERN_HIGHLIGHTS: Record<number, { tag: string; detail: string; eli5: string }> = {
  1: {
    tag: 'LHC Beam + Antihydrogen',
    detail: 'All LHC proton beams start from a single bottle of H₂ gas. At CERN AD/ELENA, antiprotons + positrons are combined to synthesize Antihydrogen (H̄).',
    eli5: 'The simplest atom in the universe (1 proton + 1 electron). CERN uses it as fuel for the 27 km LHC AND builds mirror-image Antihydrogen!',
  },
  2: {
    tag: '1.9 K Superfluid Cryogenics',
    detail: '120 tonnes of liquid Helium-II cool the LHC superconducting magnets to 1.9 K (-271.25 °C) so electricity flows with zero resistance.',
    eli5: 'Balloon gas cooled almost to absolute zero turns into a weird frictionless liquid that keeps the LHC magnets freezing cold.',
  },
  6: {
    tag: 'Hadron Cancer Therapy',
    detail: 'CERN’s PIMMS & LEIR designs accelerate Carbon-12 ions to destroy deep tumors with millimeter Bragg-peak precision.',
    eli5: 'Carbon atoms can be fired like microscopic sniper bullets in hospitals to zap cancer without hurting healthy tissue.',
  },
  18: {
    tag: 'Liquid Argon Calorimeters',
    detail: 'ATLAS uses ultra-cold Liquid Argon (-186 °C) to measure electron and photon energies from 13.6 TeV collisions.',
    eli5: 'Liquid Argon acts like an ultra-sensitive camera film that sparks whenever high-energy photons hit it.',
  },
  22: {
    tag: 'Nb-Ti 8.33 T Magnets',
    detail: 'Niobium-Titanium (Nb-Ti) alloy cables carry 11,850 Amps without melting, bending 6.8 TeV protons around the LHC ring.',
    eli5: 'Mixed with Niobium, Titanium becomes a super-wire that powers the giant electromagnets steering the LHC beam.',
  },
  29: {
    tag: 'CERN-MEDICIS ⁶⁷Cu',
    detail: 'ISOLDE & MEDICIS synthesize Copper-67 radioisotopes for targeted cancer imaging and therapy.',
    eli5: 'Special radioactive Copper atoms made at CERN can seek out and light up tumor cells for doctors.',
  },
  41: {
    tag: 'Nb-Ti & Nb₃Sn Magnets',
    detail: 'Niobium is the backbone of CERN’s superconducting RF cavities and 16-Tesla HL-LHC/FCC magnets.',
    eli5: 'Niobium is the magic metal that lets CERN run huge electric currents with zero heat loss.',
  },
  50: {
    tag: 'Nb₃Sn HL-LHC Upgrade',
    detail: 'Niobium-Tin (Nb₃Sn) quadrupoles focus the High-Luminosity LHC beams tighter than 16 microns.',
    eli5: 'Tin + Niobium forms a next-gen crystal wire strong enough to squeeze the LHC beam into a needle point.',
  },
  65: {
    tag: 'MEDICIS ¹⁶¹Tb Therapy',
    detail: 'CERN-MEDICIS synthesizes Terbium-161 from Gadolinium/Tantalum targets for precision radiopharmaceuticals.',
    eli5: 'A rare-earth metal that CERN turns into tiny medical beacons to treat hard-to-reach tumors.',
  },
  73: {
    tag: 'ISOLDE Spallation Target',
    detail: '1.4 GeV protons slam into solid Tantalum foils at ISOLDE to shatter nuclei into hundreds of rare isotopes.',
    eli5: 'A super-tough metal wall that CERN blasts with protons to chip off rare brand-new atoms.',
  },
  74: {
    tag: 'PbWO₄ & Collimators',
    detail: 'Lead Tungstate (PbWO₄) crystals glow in CMS, while Tungsten jaws absorb stray halo protons.',
    eli5: 'Super-heavy metal used both in glowing crystal detectors and as armor shielding the LHC.',
  },
  82: {
    tag: '5.36 TeV Pb–Pb QGP',
    detail: 'LHC smashes Lead-208 ions at 5.36 TeV/nucleon inside ALICE to recreate the primordial Quark-Gluon Plasma.',
    eli5: 'Lead atoms are so heavy that smashing two together melts protons into the same hot soup that filled the baby universe!',
  },
  85: {
    tag: 'Rarest Earth Element (²¹¹At)',
    detail: 'ISOLDE produces Astatine-211—the rarest naturally occurring element on Earth—for alpha-particle cancer therapy.',
    eli5: 'There is less than a teaspoon of Astatine in Earth’s entire crust, so CERN synthesizes it fresh for medical research!',
  },
  87: {
    tag: 'ISOLDE Precision Lasers',
    detail: 'CERN ISOLDE traps short-lived Francium isotopes to test atomic parity violation and fundamental symmetries.',
    eli5: 'An ultra-unstable alkali metal that explodes if you had a chunk—CERN catches single atoms with lasers.',
  },
  89: {
    tag: 'MEDICIS ²²⁵Ac',
    detail: 'Actinium-225 synthesized at ISOLDE/MEDICIS delivers targeted alpha therapy against metastatic cancers.',
    eli5: 'Actinium acts like a microscopic smart-bomb that doctors attach to antibodies to destroy cancer cells.',
  },
  92: {
    tag: 'ISOLDE UCx Target',
    detail: 'Uranium Carbide (UCx) targets at ISOLDE yield over 1,000 fission & spallation isotopes for nuclear physics.',
    eli5: 'Blasting Uranium with protons splits it into dozens of smaller elements on the periodic table.',
  },
  118: {
    tag: 'Superheavy Island Limit',
    detail: 'Oganesson (Z=118) is the heaviest known element, synthesized by fusing Calcium-48 into Californium-249.',
    eli5: 'The heavyweight champion of the periodic table—it lasts less than a millisecond before splitting apart!',
  },
};

const ELEMENTS: ElementInfo[] = RAW_ELEMENTS.map(([z, sym, name, mass, row, col, groupLabel, origin]) => {
  const hi = CERN_HIGHLIGHTS[z];
  const defaultEli5 =
    origin === 'big-bang'
      ? `${name} (${sym}) was forged in the first 3 minutes after the Big Bang.`
      : origin === 'stellar'
      ? `${name} (${sym}) is cooked inside burning stars and supernova explosions.`
      : origin === 'merger'
      ? `${name} (${sym}) is mostly forged when two ultra-dense neutron stars crash together!`
      : `${name} (${sym}) is so rare or unstable that scientists synthesize it inside particle accelerators!`;
  return {
    z,
    sym,
    name,
    mass,
    row,
    col,
    groupLabel,
    origin,
    cernTag: hi?.tag,
    cernDetail: hi?.detail,
    eli5: hi?.eli5 || defaultEli5,
  };
});

const ORIGIN_COLORS: Record<OriginType, { bg: string; border: string; badge: string; label: string }> = {
  'big-bang': {
    bg: 'bg-sky-950/80 hover:bg-sky-900',
    border: 'border-sky-400/70',
    badge: 'bg-sky-400 text-black',
    label: 'Big Bang',
  },
  stellar: {
    bg: 'bg-emerald-950/75 hover:bg-emerald-900',
    border: 'border-emerald-400/60',
    badge: 'bg-emerald-400 text-black',
    label: 'Stars & Supernovae',
  },
  merger: {
    bg: 'bg-amber-950/75 hover:bg-amber-900',
    border: 'border-amber-400/60',
    badge: 'bg-amber-300 text-black',
    label: 'Neutron Star Mergers',
  },
  lab: {
    bg: 'bg-purple-950/75 hover:bg-purple-900',
    border: 'border-purple-400/60',
    badge: 'bg-purple-400 text-black',
    label: 'Lab-Synthesized',
  },
};

export const PeriodicTableLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [selectedZ, setSelectedZ] = useState<number>(82); // Lead (Pb) default
  const [filterMode, setFilterMode] = useState<'all' | 'cern' | OriginType>('all');
  const [synthMode, setSynthMode] = useState<SynthMode>('spallation');

  // Synthesis Reactor Parameters
  const [beamEnergyGev, setBeamEnergyGev] = useState<number>(1.4); // ISOLDE nominal 1.4 GeV
  const [targetZ, setTargetZ] = useState<number>(92); // Uranium target
  const [projZ, setProjZ] = useState<number>(20); // Ca-48 projectile for fusion
  const [fusionTargetZ, setFusionTargetZ] = useState<number>(98); // Cf-249 for Og (118)
  const [neutronFlux, setNeutronFlux] = useState<number>(4); // n-captures

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flashTick, setFlashTick] = useState<number>(0);

  const selectedEl = ELEMENTS.find((e) => e.z === selectedZ) || ELEMENTS[0];

  // Compute synthesized product dynamically based on mode
  const synthProduct = (() => {
    if (synthMode === 'spallation') {
      // Higher proton energy chips off more protons from targetZ
      const chippedProtons = Math.max(1, Math.round((beamEnergyGev / 2.0) * 18));
      const outZ = Math.max(1, targetZ - chippedProtons);
      return ELEMENTS.find((e) => e.z === outZ) || ELEMENTS[0];
    }
    if (synthMode === 'fusion') {
      const outZ = Math.min(118, projZ + fusionTargetZ);
      return ELEMENTS.find((e) => e.z === outZ) || ELEMENTS[117];
    }
    // Neutron capture + beta-minus decay steps Z up
    const outZ = Math.min(118, selectedEl.z + neutronFlux);
    return ELEMENTS.find((e) => e.z === outZ) || ELEMENTS[117];
  })();

  // HiDPI 60 FPS Synthesis Beam Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let raf = 0;
    let t = 0;
    let isVisible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    interface Fragment {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      life: number;
      isSelected: boolean;
    }
    const frags: Fragment[] = [];

    const draw = () => {
      if (isVisible) {
        const view = setupHiDpiCanvas(canvas, 560, 210);
        if (view) {
          const { ctx, width: w, height: h } = view;
          t += reduceMotion ? 0 : 0.035;
          drawCernGridBackdrop(ctx, w, h, {
            accentColor: 'rgba(0, 229, 255, 0.05)',
            bgInner: '#091426',
            bgOuter: '#03060D',
            gridStep: 32,
          });

      const targetX = w * 0.44;
      const targetY = h * 0.54;
      const beamColor = synthMode === 'spallation' ? '#00E5FF' : synthMode === 'fusion' ? '#FFE600' : '#00FF66';

      // Beamline Tunnel + Magnetic Separator Guide Arc
      const beamGrad = ctx.createLinearGradient(14, targetY, targetX, targetY);
      beamGrad.addColorStop(0, 'rgba(0, 229, 255, 0.05)');
      beamGrad.addColorStop(1, beamColor);
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, targetY);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      // Incoming Relativistic Ion Packets with Wake Trails
      for (let i = 0; i < 6; i++) {
        const bx = 14 + ((t * 115 + i * 44) % (targetX - 14));
        const by = targetY + Math.sin(t * 2 + i) * 1.5;
        ctx.strokeStyle = beamColor;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(Math.max(14, bx - 22), by);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = beamColor;
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating Jarvis Target Reticle
      ctx.save();
      ctx.translate(targetX, targetY);
      ctx.rotate(t * 0.55);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
      ctx.lineWidth = 1.5;
      for (let s = 0; s < 4; s++) {
        const a = s * (Math.PI / 2) + 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 42, a, a + 1.1);
        ctx.stroke();
      }
      ctx.restore();

      // Target Core Radial Glow
      const glow = ctx.createRadialGradient(targetX, targetY, 4, targetX, targetY, 38);
      glow.addColorStop(0, 'rgba(0, 229, 255, 0.3)');
      glow.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#091224';
      ctx.beginPath();
      ctx.arc(targetX, targetY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = beamColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        synthMode === 'spallation'
          ? `TARGET Z=${targetZ}`
          : synthMode === 'fusion'
          ? `Z=${projZ} + Z=${fusionTargetZ}`
          : `${selectedEl.sym} + ${neutronFlux}n`,
        targetX,
        targetY + 4
      );

      // Dipole Separator Guide Curve to Collector
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.28)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(targetX + 28, targetY);
      ctx.quadraticCurveTo(targetX + 95, targetY - 26, w - 125, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Spawn outgoing synthesized fragments
      if (!reduceMotion && Math.random() < 0.36) {
        const isSelected = Math.random() > 0.3;
        const ang = isSelected ? (Math.random() - 0.5) * 0.35 : (Math.random() - 0.5) * 1.6;
        const spd = 2.6 + Math.random() * 2.0;
        frags.push({
          x: targetX + 22,
          y: targetY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: isSelected ? '#00FF66' : '#FF0055',
          life: 1.0,
          isSelected,
        });
      }

      for (let i = frags.length - 1; i >= 0; i--) {
        const f = frags[i];
        f.x += f.vx;
        f.y += f.vy;
        if (f.isSelected) {
          // Magnetic separator steers selected isotope toward collector center
          f.vy += (targetY - f.y) * 0.015;
        }
        f.life -= 0.014;
        if (f.life <= 0 || f.x > w - 122) {
          frags.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(f.x - f.vx * 3, f.y - f.vy * 3);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();

        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.isSelected ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Output Isotope Collector Vault
      ctx.strokeStyle = '#00FF66';
      ctx.lineWidth = 2;
      ctx.strokeRect(w - 122, 34, 106, h - 58);
      ctx.fillStyle = 'rgba(0, 255, 102, 0.1)';
      ctx.fillRect(w - 122, 34, 106, h - 58);
      ctx.fillStyle = '#00FF66';
      ctx.font = '600 13px monospace';
      ctx.fillText(`${synthProduct.sym} (Z=${synthProduct.z})`, w - 69, targetY - 2);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '10px monospace';
      ctx.fillText(synthProduct.name, w - 69, targetY + 15);

      // Stark HUD Frame
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.fillText(`ISOLDE MASS SEPARATOR // MODE: ${synthMode.toUpperCase()}`, 18, 24);

      drawAdditiveGlowDot(ctx, targetX, targetY, 34, '0, 229, 255', 0.25);

        }
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [synthMode, targetZ, projZ, fusionTargetZ, neutronFlux, selectedEl.sym, synthProduct.z, synthProduct.sym, synthProduct.name, reduceMotion, flashTick]);

  const matchesFilter = (el: ElementInfo) => {
    if (filterMode === 'all') return true;
    if (filterMode === 'cern') return Boolean(el.cernTag);
    return el.origin === filterMode;
  };

  return (
    <div className="space-y-5">
      <Eli5Card
        title="How CERN Builds & Breaks Atoms on the Periodic Table"
        analogy="Every element on the periodic table is like a Lego tower made of protons. By firing fast protons at heavy metal targets (ISOLDE) or fusing two atoms together, scientists can chip off or add protons to synthesize rare medical and cosmic elements!"
        keyPoints={[
          'Atomic Number (Z) = how many protons sit inside the atom’s core. Change Z, and you literally change the element (like turning Uranium into Gold or Astatine)!',
          'CERN’s ISOLDE facility creates over 1,300 rare isotopes of 74+ elements—including medical isotopes like Terbium-161 and Actinium-225.'
        ]}
        whatToTry="Click any glowing CERN element (like Lead Pb, Hydrogen H, or Astatine At) on the table, then fire the Synthesis Reactor below!"
        citationLabel="CERN ISOLDE & n_TOF Nuclear Synthesis Facilities"
      />

      {/* Filter Bar + Legend */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          <span className="text-text-muted mr-1">Filter:</span>
          {[
            { id: 'all' as const, label: 'All 118' },
            { id: 'cern' as const, label: 'CERN Highlights' },
            { id: 'big-bang' as const, label: 'Big Bang' },
            { id: 'stellar' as const, label: 'Stars' },
            { id: 'merger' as const, label: 'Neutron Mergers' },
            { id: 'lab' as const, label: 'Lab-Synthesized' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`px-2.5 py-1 border border-black cursor-pointer transition-colors duration-150 ${
                filterMode === f.id
                  ? 'bg-cern-cyan text-black font-semibold'
                  : 'bg-canvas-sub text-text-secondary hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <FidelityBadge type="TOY" />
      </div>

      {/* 118-Element Periodic Table Grid */}
      <div className="p-4 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] overflow-x-auto">
        <div
          className="grid gap-1 min-w-[760px]"
          style={{
            gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(10, auto)',
          }}
        >
          {ELEMENTS.map((el) => {
            const active = el.z === selectedZ;
            const visible = matchesFilter(el);
            const originStyle = ORIGIN_COLORS[el.origin];
            return (
              <button
                key={el.z}
                type="button"
                onClick={() => setSelectedZ(el.z)}
                style={{ gridColumn: el.col, gridRow: el.row }}
                title={`${el.z} ${el.name} (${el.sym})`}
                className={`relative p-1 border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[46px] ${
                  active
                    ? 'bg-cern-cyan text-black border-black ring-2 ring-white z-10 scale-105 shadow-[3px_3px_0px_#000]'
                    : visible
                    ? `${originStyle.bg} ${originStyle.border} text-white hover:scale-105`
                    : 'bg-canvas/30 border-white/5 text-text-muted opacity-20 scale-95'
                }`}
              >
                <div className="flex items-center justify-between text-[9px] font-mono leading-none tabular-nums">
                  <span>{el.z}</span>
                  {el.cernTag && (
                    <span
                      className={`w-1.5 h-1.5 ${active ? 'bg-black' : 'bg-cern-cyan'}`}
                      aria-label="CERN key element"
                    />
                  )}
                </div>
                <div className="text-xs sm:text-sm font-mono font-semibold leading-tight text-center">
                  {el.sym}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Element Inspector + Live CERN Synthesis Reactor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Selected Element Details */}
        <div className="lg:col-span-5 p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-start justify-between gap-3 border-b-2 border-black pb-3">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-canvas-sub border-2 border-cern-cyan flex flex-col items-center justify-center font-mono">
                <span className="text-[10px] text-cern-cyan tabular-nums">Z = {selectedEl.z}</span>
                <span className="text-2xl font-semibold text-white">{selectedEl.sym}</span>
              </div>
              <div>
                <h3 className="text-xl font-display font-semibold text-white">{selectedEl.name}</h3>
                <div className="text-xs font-mono text-text-muted tabular-nums">
                  {selectedEl.groupLabel} · Mass {selectedEl.mass} u
                </div>
                <span
                  className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-mono font-semibold ${ORIGIN_COLORS[selectedEl.origin].badge}`}
                >
                  Origin: {ORIGIN_COLORS[selectedEl.origin].label}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
            <strong className="text-amber-300 font-mono">ELI5:</strong> {selectedEl.eli5}
          </div>

          {selectedEl.cernDetail ? (
            <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
              <div className="text-[11px] font-mono font-semibold text-cern-cyan flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>CERN Role: {selectedEl.cernTag}</span>
              </div>
              <p className="text-xs text-text-secondary font-sans leading-relaxed">
                {selectedEl.cernDetail}
              </p>
            </div>
          ) : (
            <div className="p-3 bg-canvas-sub border border-black text-xs text-text-secondary font-sans">
              ISOLDE and n_TOF study isotopes of {selectedEl.name} to map nuclear binding energies and how stars
              forge heavy elements.
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setSynthMode('neutron');
              setFlashTick((t) => t + 1);
            }}
            className="w-full py-2 px-3 bg-canvas-raised hover:bg-black text-white border-2 border-black font-mono text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
          >
            <Play className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
            <span>Use {selectedEl.sym} (Z={selectedEl.z}) in Neutron Capture</span>
          </button>
        </div>

        {/* Right: Interactive CERN Element Synthesis Reactor */}
        <div className="lg:col-span-7 p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
            <div className="flex items-center gap-2">
              <Atom className="w-4 h-4 text-cern-cyan" strokeWidth={1.5} />
              <h3 className="text-sm font-mono font-semibold text-white">
                CERN Element &amp; Isotope Synthesis Simulator
              </h3>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-mono">
              {[
                { id: 'spallation' as const, label: 'ISOLDE Spallation' },
                { id: 'fusion' as const, label: 'Heavy-Ion Fusion' },
                { id: 'neutron' as const, label: 'n_TOF Capture' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSynthMode(m.id)}
                  className={`px-2.5 py-1 border border-black cursor-pointer transition-colors duration-150 ${
                    synthMode === m.id
                      ? 'bg-cern-cyan text-black font-semibold'
                      : 'bg-canvas-sub text-text-secondary hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live HiDPI Synthesis Canvas */}
          <div className="border-2 border-black bg-[#050912] overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-[210px] block" />
          </div>

          {/* Mode-Specific Threshold Controls */}
          {synthMode === 'spallation' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ThresholdSlider
                label="ISOLDE Proton Beam (E)"
                value={beamEnergyGev}
                min={0.4}
                max={2.0}
                step={0.1}
                unit="GeV"
                onChange={setBeamEnergyGev}
                thresholdValue={1.4}
                thresholdLabel="1.4 GeV PSB"
                zones={[
                  { upTo: 0.9, label: 'Low Chip', tone: 'discovery', meaning: 'Gentle proton hits knock off only a few nucleons.' },
                  { upTo: 1.5, label: 'ISOLDE Nominal', tone: 'nominal', meaning: '1.4 GeV PS Booster beam shatters target into 1,300+ isotopes.' },
                  { upTo: 2.0, label: 'Deep Spallation', tone: 'caution', meaning: 'Chips off many protons, synthesizing lighter elements far from target Z.' },
                ]}
              />
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-2 text-xs font-mono">
                <span className="text-text-muted block">Target Material</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { z: 92, label: 'UCx (92)' },
                    { z: 82, label: 'Pb (82)' },
                    { z: 73, label: 'Ta (73)' },
                  ].map((tgt) => (
                    <button
                      key={tgt.z}
                      type="button"
                      onClick={() => setTargetZ(tgt.z)}
                      className={`py-1.5 border border-black cursor-pointer ${
                        targetZ === tgt.z ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-surface text-white'
                      }`}
                    >
                      {tgt.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] font-sans text-text-secondary">
                  Product: <strong className="text-emerald-400">{synthProduct.name} ({synthProduct.sym}, Z={synthProduct.z})</strong>
                </p>
              </div>
            </div>
          )}

          {synthMode === 'fusion' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ThresholdSlider
                label="Projectile Atomic No. (Z₁)"
                value={projZ}
                min={2}
                max={30}
                step={1}
                onChange={setProjZ}
                zones={[
                  { upTo: 10, label: 'Light Ion', tone: 'discovery', meaning: 'Small nucleus adds a few protons.' },
                  { upTo: 22, label: 'Ca-48 Magic', tone: 'nominal', meaning: 'Calcium-20 is the gold-standard projectile for synthesizing superheavy elements!' },
                  { upTo: 30, label: 'Heavy Beam', tone: 'caution', meaning: 'High Coulomb repulsion—harder to fuse without immediate fission.' },
                ]}
              />
              <ThresholdSlider
                label="Target Atomic No. (Z₂)"
                value={fusionTargetZ}
                min={70}
                max={98}
                step={1}
                onChange={setFusionTargetZ}
                zones={[
                  { upTo: 83, label: 'Cold Fusion', tone: 'nominal', meaning: 'Lead/Bismuth targets yield Z=104–113.' },
                  { upTo: 98, label: 'Hot Fusion', tone: 'caution', meaning: `Fusing Z=${projZ} + Z=${fusionTargetZ} creates Z=${Math.min(118, projZ + fusionTargetZ)} (${synthProduct.sym})!` },
                ]}
              />
            </div>
          )}

          {synthMode === 'neutron' && (
            <ThresholdSlider
              label="Neutron Captures + β⁻ Decays"
              value={neutronFlux}
              min={1}
              max={12}
              step={1}
              unit="steps"
              onChange={setNeutronFlux}
              zones={[
                { upTo: 4, label: 's-process', tone: 'nominal', meaning: `Slow neutron capture turns ${selectedEl.sym} (Z=${selectedEl.z}) into ${synthProduct.name} (Z=${synthProduct.z}).` },
                { upTo: 12, label: 'r-process', tone: 'caution', meaning: `Rapid neutron star merger burst climbs +${neutronFlux} elements up to ${synthProduct.name} (${synthProduct.sym})!` },
              ]}
            />
          )}

          {/* Synthesized Result Strip */}
          <div className="p-3 bg-canvas-sub border-2 border-black flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div>
              <span className="text-text-muted">Synthesized Output: </span>
              <strong className="text-emerald-400">
                {synthProduct.name} ({synthProduct.sym}, Z = {synthProduct.z})
              </strong>
            </div>
            <button
              type="button"
              onClick={() => setSelectedZ(synthProduct.z)}
              className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 text-black font-semibold border border-black cursor-pointer"
            >
              Inspect {synthProduct.sym} on Table
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
