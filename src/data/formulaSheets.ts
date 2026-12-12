export interface FormulaItem {
  label: string;
  tex: string;
  note?: string;
}

export interface FormulaSection {
  id: string;
  title: string;
  keywords: string[];
  minLevel: 1 | 2 | 3 | 4 | 5;
  maxLevel?: 1 | 2 | 3 | 4 | 5;
  items: FormulaItem[];
}

const FORMULA_SECTIONS: FormulaSection[] = [
  {
    id: 'konstanter-enheter',
    title: 'Konstanter, SI-prefix och mätosäkerhet',
    keywords: [
      'karaktär',
      'arbetsmetoder',
      'mätosäkerhet',
      'enheter',
      'prefix',
      'konstanter',
      'gällande siffror',
      'modell',
    ],
    minLevel: 1,
    items: [
      {
        label: 'Allmänna fysikaliska konstanter',
        tex: '$g = 9{,}82\\text{ m/s}^2$, $c = 3{,}00 \\cdot 10^8\\text{ m/s}$, $G = 6{,}67 \\cdot 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$',
      },
      {
        label: 'Elementarladdning, Plancks konstant och atommassenhet',
        tex: '$e = 1{,}602 \\cdot 10^{-19}\\text{ C}$, $h = 6{,}63 \\cdot 10^{-34}\\text{ J}\\cdot\\text{s}$, $1\\text{ u} = 1{,}661 \\cdot 10^{-27}\\text{ kg} \\approx 931{,}5\\text{ MeV}/c^2$',
      },
      {
        label: 'Partikelmassor (elektron, proton, neutron)',
        tex: '$m_e = 9{,}11 \\cdot 10^{-31}\\text{ kg}$, $m_p = 1{,}673 \\cdot 10^{-27}\\text{ kg}$, $m_n = 1{,}675 \\cdot 10^{-27}\\text{ kg}$',
      },
      {
        label: 'Vanliga SI-prefix',
        tex: '$\\text{n} = 10^{-9}$, $\\mu = 10^{-6}$, $\\text{m} = 10^{-3}$, $\\text{k} = 10^3$, $\\text{M} = 10^6$, $\\text{G} = 10^9$',
      },
      {
        label: 'Absolut och relativ mätosäkerhet',
        tex: '$\\Delta x = \\frac{x_{\\max} - x_{\\min}}{2}$, $\\text{Relativ osäkerhet} = \\frac{\\Delta x}{\\bar{x}}$',
      },
    ],
  },
  {
    id: 'rorelse-krafter',
    title: 'Rörelse och krafter (mekanik)',
    keywords: [
      'rörelse',
      'kraft',
      'krafter',
      'mekanik',
      'acceleration',
      'friktion',
      'tryck',
      'arkimedes',
      'tyngd',
      'fritt fall',
      'rörelsemängd',
      'impuls',
    ],
    minLevel: 1,
    items: [
      {
        label: 'Medelhastighet och medelacceleration',
        tex: '$v_m = \\frac{\\Delta s}{\\Delta t}$, $a_m = \\frac{\\Delta v}{\\Delta t}$',
      },
      {
        label: 'Likformigt accelererad rörelse',
        tex: '$v = v_0 + at$, $s = v_0 t + \\frac{at^2}{2}$, $s = \\frac{v_0 + v}{2} \\cdot t$, $v^2 - v_0^2 = 2as$',
      },
      {
        label: 'Newtons lagar och tyngdkraft',
        tex: '$F_{\\text{res}} = ma$, $F_g = mg$, $F_A = -F_B$',
      },
      {
        label: 'Friktionskraft och fjäderkraft (Hookes lag)',
        tex: '$F_f = \\mu F_N$, $F = kx$',
      },
      {
        label: 'Tryck, vätsketryck och Arkimedes princip',
        tex: '$p = \\frac{F}{A}$, $p = p_0 + \\rho g h$, $F_L = \\rho_{\\text{vätska}} \\cdot V_{\\text{undanträngd}} \\cdot g$',
      },
      {
        label: 'Rörelsemängd och impuls',
        tex: '$p = mv$, $I = F \\Delta t = \\Delta p = mv - mv_0$',
      },
      {
        label: 'Vridmoment och statisk jämvikt',
        tex: '$M = F \\cdot l_\\perp$, $\\sum F = 0$, $\\sum M_{\\text{medurs}} = \\sum M_{\\text{moturs}}$',
      },
    ],
  },
  {
    id: 'energi-arbete',
    title: 'Energi, arbete och effekt',
    keywords: [
      'energi',
      'energiresurser',
      'arbete',
      'effekt',
      'verkningsgrad',
      'kinetisk',
      'potentiell',
    ],
    minLevel: 1,
    items: [
      {
        label: 'Mekaniskt arbete',
        tex: '$W = F \\cdot s \\cdot \\cos\\alpha$',
      },
      {
        label: 'Kinetisk energi (rörelseenergi)',
        tex: '$E_k = \\frac{mv^2}{2}$',
      },
      {
        label: 'Potentiell energi (lägesenergi och fjäderenergi)',
        tex: '$E_p = mgh$, $E_{p,\\text{fjäder}} = \\frac{kx^2}{2}$',
      },
      {
        label: 'Energiprincipen (mekanisk energi)',
        tex: '$E_{k1} + E_{p1} = E_{k2} + E_{p2}$',
      },
      {
        label: 'Effekt och verkningsgrad',
        tex: '$P = \\frac{W}{t} = \\frac{\\Delta E}{t} = Fv$, $\\eta = \\frac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}} = \\frac{P_{\\text{nyttig}}}{P_{\\text{tillförd}}}$',
      },
    ],
  },
  {
    id: 'termodynamik',
    title: 'Termodynamik',
    keywords: [
      'termodynamik',
      'värme',
      'temperatur',
      'värmekapacitet',
      'fasövergång',
      'inre energi',
      'gaslagen',
    ],
    minLevel: 1,
    items: [
      {
        label: 'Temperaturskalor (Celsius och Kelvin)',
        tex: '$T\\text{ (K)} = t\\text{ (}^\\circ\\text{C)} + 273{,}15$, $\\Delta T = \\Delta t$',
      },
      {
        label: 'Uppvärmning och avsvalning',
        tex: '$Q = c \\cdot m \\cdot \\Delta T$, $Q = C \\cdot \\Delta T$',
      },
      {
        label: 'Fasövergångar (smältning och ångbildning)',
        tex: '$Q = l_s \\cdot m$, $Q = l_{\\text{å}} \\cdot m$',
      },
      {
        label: 'Termodynamikens första huvudsats',
        tex: '$\\Delta U = Q + W$',
      },
      {
        label: 'Ideala gaslagen',
        tex: '$pV = nRT$, $\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}$',
      },
    ],
  },
  {
    id: 'elektricitet',
    title: 'Elektricitet',
    keywords: [
      'elektricitet',
      'ström',
      'spänning',
      'resistans',
      'ohm',
      'laddning',
      'elektriska fält',
      'krets',
      'polspänning',
      'spektrumet',
    ],
    minLevel: 1,
    items: [
      {
        label: 'Laddning, elektrisk ström och spänning',
        tex: '$Q = N \\cdot e$, $I = \\frac{Q}{t}$, $U = \\frac{W}{Q} = \\frac{\\Delta E}{Q}$',
      },
      {
        label: 'Ohms lag och resistivitet',
        tex: '$U = R \\cdot I$, $R = \\rho \\cdot \\frac{l}{A}$',
      },
      {
        label: 'Elektrisk effekt och energi',
        tex: '$P = U \\cdot I = R \\cdot I^2 = \\frac{U^2}{R}$, $E = P \\cdot t = U \\cdot I \\cdot t$',
      },
      {
        label: 'Seriekoppling och parallellkoppling',
        tex: '$R_{\\text{serie}} = R_1 + R_2 + \\dots$, $\\frac{1}{R_{\\text{par}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$',
      },
      {
        label: 'Polspänning och inre resistans',
        tex: '$U = \\mathcal{E} - R_i \\cdot I$',
      },
      {
        label: 'Homogena elektriska fält',
        tex: '$E = \\frac{F}{Q} = \\frac{U}{d}$, $F = Q \\cdot E$',
      },
      {
        label: 'Elektromagnetiska spektrumet (våghastighet i vakuum)',
        tex: '$c = f \\cdot \\lambda \\; (c = 3{,}00 \\cdot 10^8\\text{ m/s})$',
      },
    ],
  },
  {
    id: 'atom-karnfysik',
    title: 'Atom- och kärnfysik',
    keywords: [
      'atom',
      'kärnfysik',
      'strålning',
      'sönderfall',
      'halveringstid',
      'aktivitet',
      'kärnreaktion',
      'stråldos',
    ],
    minLevel: 1,
    items: [
      {
        label: 'Fotonenergi och energinivåer',
        tex: '$E_{\\text{foton}} = hf = \\frac{hc}{\\lambda} = E_m - E_n$',
      },
      {
        label: 'Radioaktivt sönderfall och aktivitet',
        tex: '$N = N_0 \\cdot \\left(\\frac{1}{2}\\right)^{\\frac{t}{T_{1/2}}}$, $A = A_0 \\cdot \\left(\\frac{1}{2}\\right)^{\\frac{t}{T_{1/2}}}$, $A = \\lambda N$',
        note: '$\\lambda = \\frac{\\ln 2}{T_{1/2}}$ är sönderfallskonstanten',
      },
      {
        label: 'Massdefekt och kärnenergi',
        tex: '$\\Delta E = \\Delta m \\cdot c^2$',
      },
      {
        label: 'Absorberad dos och ekvivalent dos',
        tex: '$D = \\frac{E}{m}$, $H = w_R \\cdot D$',
      },
    ],
  },
  {
    id: 'rorelse-2d',
    title: 'Rörelse och krafter i två dimensioner',
    keywords: [
      'två dimensioner',
      'kaströrelse',
      'centralrörelse',
      'centripetal',
      'gravitation',
      'avböjningsplatt',
    ],
    minLevel: 2,
    items: [
      {
        label: 'Kaströrelse i gravitationsfält',
        tex: '$v_{0x} = v_0 \\cos\\alpha$, $v_{0y} = v_0 \\sin\\alpha$, $x = v_{0x} t$, $y = v_{0y} t - \\frac{gt^2}{2}$',
      },
      {
        label: 'Tvådimensionell rörelse i homogent elektriskt fält',
        tex: '$E = \\frac{U}{d}$, $F = QE$, $a = \\frac{QE}{m}$, $y = \\frac{at^2}{2}$',
      },
      {
        label: 'Likformig cirkulär rörelse och centripetalkraft',
        tex: '$v = \\frac{2\\pi r}{T} = 2\\pi r f$, $a_c = \\frac{v^2}{r} = \\frac{4\\pi^2 r}{T^2}$, $F_c = \\frac{mv^2}{r} = \\frac{4\\pi^2 m r}{T^2}$',
      },
      {
        label: 'Newtons gravitationslag och Keplers tredje lag',
        tex: '$F = G \\frac{m_1 m_2}{r^2}$, $\\frac{T^2}{r^3} = \\frac{4\\pi^2}{GM}$',
      },
    ],
  },
  {
    id: 'svangningar-vagor',
    title: 'Svängningar och vågor',
    keywords: [
      'svängning',
      'svängningar',
      'vågor',
      'våg',
      'pendel',
      'interferens',
      'diffraktion',
      'ljud',
      'frekvens',
      'gitter',
    ],
    minLevel: 2,
    items: [
      {
        label: 'Harmonisk svängning',
        tex: '$y = A \\sin(\\omega t)$, $\\omega = 2\\pi f = \\frac{2\\pi}{T}$, $v_{\\max} = \\omega A$, $a_{\\max} = \\omega^2 A$',
      },
      {
        label: 'Fjäderpendel och matematisk pendel',
        tex: '$T = 2\\pi\\sqrt{\\frac{m}{k}}$, $T = 2\\pi\\sqrt{\\frac{l}{g}}$',
      },
      {
        label: 'Våghastighet och brytningslag',
        tex: '$v = f \\cdot \\lambda$, $\\frac{\\sin\\alpha_1}{\\sin\\alpha_2} = \\frac{v_1}{v_2} = \\frac{n_2}{n_1}$',
      },
      {
        label: 'Interferens, dubbelspalt och gitter',
        tex: '$\\Delta s = k\\lambda \\text{ (maximum)}$, $\\Delta s = \\left(k + \\frac{1}{2}\\right)\\lambda \\text{ (minimum)}$, $d\\sin\\alpha_k = k\\lambda$',
      },
      {
        label: 'Stående vågor på sträng och i pipa',
        tex: '$l = n \\cdot \\frac{\\lambda}{2} \\text{ (öppen/sluten i båda ändar)}$, $l = (2n - 1)\\frac{\\lambda}{4} \\text{ (halvöppen pipa)}$',
      },
      {
        label: 'Ljudintensitet och ljudnivå',
        tex: '$I = \\frac{P}{A} = \\frac{P}{4\\pi r^2}$, $L = 10 \\lg\\left(\\frac{I}{I_0}\\right) \\; (I_0 = 10^{-12}\\text{ W/m}^2)$',
      },
    ],
  },
  {
    id: 'elektromagnetism-induktion',
    title: 'Elektromagnetism och induktion',
    keywords: [
      'elektromagnetism',
      'induktion',
      'flöde',
      'lenz',
      'transformator',
      'lorentz',
      'magnetfält',
      'växelström',
    ],
    minLevel: 2,
    items: [
      {
        label: 'Magnetisk flödestäthet kring rak ledare och spole',
        tex: '$B = k \\cdot \\frac{I}{r} \\; (k = 2{,}00 \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A})$, $B = \\mu_0 \\frac{NI}{l} \\; (\\mu_0 = 4\\pi \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A})$',
      },
      {
        label: 'Magnetisk kraft på ledare och laddad partikel',
        tex: '$F = B \\cdot I \\cdot l \\cdot \\sin\\alpha$, $F = Q \\cdot v \\cdot B \\cdot \\sin\\alpha$',
      },
      {
        label: 'Magnetiskt flöde och Faradays induktionslag',
        tex: '$\\Phi = B \\cdot A$, $e = -N \\frac{\\Delta \\Phi}{\\Delta t}$, $e = B \\cdot l \\cdot v$',
      },
      {
        label: 'Ideal transformator och växelström (effektivvärde)',
        tex: '$\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}$, $U_{\\text{eff}} = \\frac{\\hat{u}}{\\sqrt{2}}$, $I_{\\text{eff}} = \\frac{\\hat{i}}{\\sqrt{2}}$',
      },
    ],
  },
  {
    id: 'kvantfysik-relativitet',
    title: 'Kvantfysik och relativitet',
    keywords: [
      'kvantfysik',
      'relativitet',
      'foton',
      'fotoelektrisk',
      'broglie',
      'spektra',
      'tidsdilatation',
      'längdkontraktion',
    ],
    minLevel: 2,
    items: [
      {
        label: 'Fotoelektrisk effekt och utträdesarbete',
        tex: '$hf = W_u + E_{k,\\max}$, $W_u = hf_0$',
      },
      {
        label: 'Våg-partikeldualitet (de Broglie och fotonrörelsemängd)',
        tex: '$\\lambda = \\frac{h}{p} = \\frac{h}{mv}$, $p_{\\text{foton}} = \\frac{h}{\\lambda} = \\frac{hf}{c}$',
      },
      {
        label: 'Atomers elektronstruktur och spektra',
        tex: '$hf = \\frac{hc}{\\lambda} = E_m - E_n$, $E_n = -\\frac{13{,}6\\text{ eV}}{n^2} \\text{ (väte)}$',
      },
      {
        label: 'Speciella relativitetsteorin',
        tex: '$\\gamma = \\frac{1}{\\sqrt{1 - \\frac{v^2}{c^2}}}$, $\\Delta t = \\gamma \\Delta t_0$, $l = \\frac{l_0}{\\gamma}$, $E = \\gamma m c^2$, $E_k = (\\gamma - 1)mc^2$',
      },
    ],
  },
  {
    id: 'astrofysik-kosmologi',
    title: 'Astrofysik och kosmologi',
    keywords: [
      'astrofysik',
      'kosmologi',
      'stjärn',
      'wien',
      'stefan',
      'boltzmann',
      'rödförskjutning',
      'hubble',
      'universum',
    ],
    minLevel: 2,
    items: [
      {
        label: 'Wiens förskjutningslag',
        tex: '$\\lambda_{\\max} \\cdot T = 2{,}898 \\cdot 10^{-3}\\text{ m}\\cdot\\text{K}$',
      },
      {
        label: 'Stefan-Boltzmanns lag, strålningsbalans och luminositet',
        tex: '$M = \\sigma T^4$, $P = 4\\pi R^2 \\sigma T^4 \\; (\\sigma = 5{,}67 \\cdot 10^{-8}\\text{ W}/(\\text{m}^2\\cdot\\text{K}^4))$, $I_{\\text{in}} = (1 - \\alpha)\\frac{S_0}{4}$',
      },
      {
        label: 'Intensitet och astronomiska avstånd',
        tex: '$I = \\frac{P}{4\\pi r^2}$, $1\\text{ ljusår} \\approx 9{,}46 \\cdot 10^{15}\\text{ m}$, $1\\text{ pc} \\approx 3{,}26\\text{ ljusår}$',
      },
      {
        label: 'Dopplereffekt och kosmologisk rödförskjutning',
        tex: '$z = \\frac{\\Delta \\lambda}{\\lambda_0} = \\frac{\\lambda - \\lambda_0}{\\lambda_0} \\approx \\frac{v}{c} \\; (v \\ll c)$',
      },
      {
        label: 'Hubbles lag',
        tex: '$v = H_0 \\cdot d$',
      },
    ],
  },
];

function detectCourseLevel(course?: string): 1 | 2 | 3 | 4 | 5 {
  const c = (course ?? '').toLowerCase();

  if (c.includes('fysik 2') || /\b2\b/.test(c)) return 2;
  if (c.includes('fysik 1') || /\b1[ab]?\b/.test(c)) return 1;

  return 1;
}

export function getFormulasForTask(
  course?: string,
  topicLabel?: string,
  subtopic?: string
): {
  matchedSections: FormulaSection[];
  allCourseSections: FormulaSection[];
} {
  const level = detectCourseLevel(course);
  const allCourseSections = FORMULA_SECTIONS.filter(
    (sec) =>
      sec.minLevel <= level &&
      (sec.maxLevel === undefined || sec.maxLevel >= level)
  );

  const searchHaystack = `${topicLabel ?? ''} ${subtopic ?? ''}`.toLowerCase();

  const matched = allCourseSections.filter((sec) =>
    sec.keywords.some((kw) => searchHaystack.includes(kw))
  );

  return {
    matchedSections:
      matched.length > 0 ? matched : allCourseSections.slice(0, 2),
    allCourseSections,
  };
}