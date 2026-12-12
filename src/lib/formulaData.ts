export interface FormulaItem {
  label: string;
  tex: string;
  note?: string;
}

export interface FormulaSection {
  id: string;
  title: string;
  keywords: string[];
  minLevel: 1 | 2;
  maxLevel?: 1 | 2;
  items: FormulaItem[];
}

const FORMULA_SECTIONS: FormulaSection[] = [
  {
    id: 'konstanter-prefix',
    title: 'Naturkonstanter och SI-prefix',
    keywords: ['konstant', 'prefix', 'enhet', 'metod', 'mätosäkerhet'],
    minLevel: 1,
    items: [
      {
        label: 'Tyngdaccelerationen (Sverige / normalvärde)',
        tex: '$g = 9{,}82\\text{ m/s}^2$',
      },
      {
        label: 'Ljushastigheten i vakuum och Plancks konstant',
        tex: '$c = 2{,}998 \\cdot 10^8\\text{ m/s}$, $h = 6{,}626 \\cdot 10^{-34}\\text{ J}\\cdot\\text{s}$',
      },
      {
        label: 'Elementarladdning och partikelmassor',
        tex: '$e = 1{,}602 \\cdot 10^{-19}\\text{ C}$, $m_e = 9{,}11 \\cdot 10^{-31}\\text{ kg}$, $m_p = 1{,}673 \\cdot 10^{-27}\\text{ kg}$',
      },
      {
        label: 'Gaskonstanten, Boltzmanns konstant och Avogadros tal',
        tex: '$R = 8{,}314\\text{ J/(mol}\\cdot\\text{K)}$, $k = 1{,}38 \\cdot 10^{-23}\\text{ J/K}$, $N_A = 6{,}022 \\cdot 10^{23}\\text{ mol}^{-1}$',
      },
      {
        label: 'Gravitations- och Coulombs konstant',
        tex: '$G = 6{,}67 \\cdot 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$, $k_e = \\frac{1}{4\\pi\\varepsilon_0} = 8{,}99 \\cdot 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2$',
      },
      {
        label: 'Vanliga SI-prefix',
        tex: '$\\text{p } (10^{-12})$, $\\text{n } (10^{-9})$, $\\mu\\text{ } (10^{-6})$, $\\text{m } (10^{-3})$, $\\text{k } (10^3)$, $\\text{M } (10^6)$, $\\text{G } (10^9)$, $\\text{T } (10^{12})$',
      },
    ],
  },
  {
    id: 'rorelse-krafter',
    title: 'Rörelse, krafter och tryck',
    keywords: ['rörelse', 'kraft', 'krafter', 'acceleration', 'hastighet', 'friktion', 'tryck', 'arkimedes'],
    minLevel: 1,
    items: [
      {
        label: 'Likformig och likformigt föränderlig rörelse',
        tex: '$s = v \\cdot t$, $v = v_0 + at$, $s = v_0 t + \\frac{at^2}{2}$, $v^2 - v_0^2 = 2as$',
      },
      {
        label: 'Newtons andra lag och tyngdkraft',
        tex: '$F_{\\text{res}} = m \\cdot a$, $F_g = m \\cdot g$',
      },
      {
        label: 'Friktionskraft och fjäderkraft (Hookes lag)',
        tex: '$F_f = \\mu \\cdot F_N$, $F = k \\cdot \\Delta l$',
      },
      {
        label: 'Rörelsemängd och impuls',
        tex: '$p = m \\cdot v$, $I = F \\cdot \\Delta t = \\Delta p$',
      },
      {
        label: 'Densitet, tryck och lyftkraft (Arkimedes princip)',
        tex: '$\\rho = \\frac{m}{V}$, $p = \\frac{F}{A}$, $p = p_0 + \\rho g h$, $F_L = \\rho_{\\text{vätska}} \\cdot V_{\\text{undanträngd}} \\cdot g$',
      },
    ],
  },
  {
    id: 'energi-arbete',
    title: 'Energi, arbete och effekt',
    keywords: ['energi', 'arbete', 'effekt', 'verkningsgrad', 'kinetisk', 'potentiell'],
    minLevel: 1,
    items: [
      {
        label: 'Mekaniskt arbete',
        tex: '$W = F \\cdot s \\cdot \\cos\\alpha$',
      },
      {
        label: 'Kinetisk och potentiell energi',
        tex: '$E_k = \\frac{mv^2}{2}$, $E_p = mgh$',
      },
      {
        label: 'Effekt och verkningsgrad',
        tex: '$P = \\frac{W}{t} = \\frac{\\Delta E}{t} = F \\cdot v$, $\\eta = \\frac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}} = \\frac{P_{\\text{nyttig}}}{P_{\\text{tillförd}}}$',
      },
    ],
  },
  {
    id: 'termodynamik',
    title: 'Termodynamik och gaser',
    keywords: ['termodynamik', 'värme', 'temperatur', 'gas', 'fasövergång'],
    minLevel: 1,
    items: [
      {
        label: 'Temperatur och specifik värmekapacitet',
        tex: '$T\\text{ (K)} = t\\text{ (}^\\circ\\text{C)} + 273{,}15$, $Q = c \\cdot m \\cdot \\Delta T$',
      },
      {
        label: 'Fasövergångar (smältning och ångbildning)',
        tex: '$Q_s = l_s \\cdot m$, $Q_å = l_å \\cdot m$',
      },
      {
        label: 'Ideala gaslagen och inre energi',
        tex: '$p \\cdot V = n \\cdot R \\cdot T = N \\cdot k \\cdot T$, $\\Delta U = Q + W$',
      },
    ],
  },
  {
    id: 'ellara-likstrom',
    title: 'Ellära och likströmskretsar',
    keywords: ['el', 'ellära', 'ström', 'spänning', 'resistans', 'krets', 'laddning', 'fält'],
    minLevel: 1,
    items: [
      {
        label: 'Elektrisk laddning, ström och spänning',
        tex: '$Q = N \\cdot e$, $I = \\frac{Q}{t}$, $U = \\frac{W}{Q} = \\frac{E}{Q}$',
      },
      {
        label: 'Elektriskt fält och Coulombs lag',
        tex: '$E = \\frac{F}{Q} = \\frac{U}{d}$, $F = k_e \\frac{|Q_1 Q_2|}{r^2}$',
      },
      {
        label: 'Ohms lag, resistivitet och elektrisk effekt',
        tex: '$U = R \\cdot I$, $R = \\rho \\frac{l}{A}$, $P = U \\cdot I = R I^2 = \\frac{U^2}{R}$',
      },
      {
        label: 'Serie- och parallellkoppling samt polspänning',
        tex: '$R_{\\text{serie}} = R_1 + R_2 + \\dots$, $\\frac{1}{R_{\\text{par}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$, $U = \\mathcal{E} - R_i \\cdot I$',
      },
    ],
  },
  {
    id: 'karnfysik-stralning',
    title: 'Kärnfysik, strålning och klimat',
    keywords: ['kärnfysik', 'strålning', 'sönderfall', 'halveringstid', 'aktivitet', 'klimat'],
    minLevel: 1,
    items: [
      {
        label: 'Radioaktivt sönderfall och aktivitet',
        tex: '$N = N_0 \\cdot \\left(\\frac{1}{2}\\right)^{t / T_{1/2}}$, $A = A_0 \\cdot \\left(\\frac{1}{2}\\right)^{t / T_{1/2}} = \\lambda N$, $\\lambda = \\frac{\\ln 2}{T_{1/2}}$',
      },
      {
        label: 'Absorberad dos och ekvivalent dos',
        tex: '$D = \\frac{E}{m}$, $H = w_R \\cdot D$',
      },
      {
        label: 'Mass-energiekvivalensen',
        tex: '$E = \\Delta m \\cdot c^2$',
        note: '1 u motsvarar 931,5 MeV',
      },
      {
        label: 'Strålningsintensitet och Stefan-Boltzmanns lag',
        tex: '$I = \\frac{P}{A} = \\frac{P}{4\\pi r^2}$, $M = \\sigma T^4$',
      },
    ],
  },
  {
    id: 'kastrorelse-centralrorelse',
    title: 'Kaströrelse, centralrörelse och gravitation',
    keywords: ['kaströrelse', 'centralrörelse', 'cirkulär', 'centripetal', 'vridmoment', 'gravitation'],
    minLevel: 2,
    items: [
      {
        label: 'Sned kaströrelse (utan luftmotstånd)',
        tex: '$v_{0x} = v_0 \\cos\\alpha$, $v_{0y} = v_0 \\sin\\alpha$, $x = v_{0x} t$, $y = v_{0y} t - \\frac{gt^2}{2}$',
      },
      {
        label: 'Likformig cirkulär centralrörelse',
        tex: '$v = \\frac{2\\pi r}{T} = 2\\pi r f = \\omega r$, $a_c = \\frac{v^2}{r} = \\frac{4\\pi^2 r}{T^2}$, $F_c = m a_c = \\frac{mv^2}{r}$',
      },
      {
        label: 'Vridmoment och jämvikt',
        tex: '$M = F \\cdot l_\\perp$',
      },
      {
        label: 'Newtons gravitationslag',
        tex: '$F = G \\frac{m_1 m_2}{r^2}$',
      },
    ],
  },
  {
    id: 'svangningar-vagor-optik',
    title: 'Svängningar, vågor och optik',
    keywords: ['svängning', 'våg', 'pendel', 'interferens', 'gitter', 'ljud', 'doppler', 'optik', 'ljus', 'brytning'],
    minLevel: 2,
    items: [
      {
        label: 'Harmonisk svängning (fjäder och matematisk pendel)',
        tex: '$T_{\\text{fjäder}} = 2\\pi\\sqrt{\\frac{m}{k}}$, $T_{\\text{pendel}} = 2\\pi\\sqrt{\\frac{l}{g}}$, $y(t) = A \\sin(\\omega t)$',
      },
      {
        label: 'Vågekvationen',
        tex: '$v = f \\cdot \\lambda$, $f = \\frac{1}{T}$',
      },
      {
        label: 'Interferens och gitter',
        tex: '$\\Delta s = k \\cdot \\lambda$ (förstärkning), $\\Delta s = (2k + 1)\\frac{\\lambda}{2}$ (försvagning), $d \\sin\\alpha_k = k \\cdot \\lambda$',
      },
      {
        label: 'Brytningslagen (Snells lag)',
        tex: '$n_1 \\sin\\alpha_1 = n_2 \\sin\\alpha_2$, $n = \\frac{c}{v}$',
      },
      {
        label: 'Ljudnivå och Dopplereffekten',
        tex: '$L = 10 \\lg\\left(\\frac{I}{I_0}\\right)$ ($I_0 = 10^{-12}\\text{ W/m}^2$), $f\' = f \\frac{v \\pm v_{\\text{obs}}}{v \\mp v_{\\text{källa}}}$',
      },
    ],
  },
  {
    id: 'elektromagnetism',
    title: 'Elektromagnetism och induktion',
    keywords: ['elektromagnetism', 'magnet', 'induktion', 'spole', 'generator', 'transformator', 'flöde'],
    minLevel: 2,
    items: [
      {
        label: 'Magnetisk kraft på strömförande ledare och laddning',
        tex: '$F = B \\cdot I \\cdot l \\cdot \\sin\\alpha$, $F = Q \\cdot v \\cdot B \\cdot \\sin\\alpha$',
      },
      {
        label: 'Magnetfält kring rak ledare och i lång spole',
        tex: '$B = k_m \\frac{I}{r}$ ($k_m = 2 \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A}$), $B = \\mu_0 \\frac{N \\cdot I}{l}$ ($\\mu_0 = 4\\pi \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A}$)',
      },
      {
        label: 'Magnetiskt flöde och Faradays induktionslag',
        tex: '$\\Phi = B \\cdot A \\cdot \\cos\\alpha$, $e = -N \\frac{\\Delta\\Phi}{\\Delta t}$, $e = B \\cdot l \\cdot v$',
      },
      {
        label: 'Ideal transformator och växelström',
        tex: '$\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}$, $U_{\\text{eff}} = \\frac{\\hat{u}}{\\sqrt{2}}$, $I_{\\text{eff}} = \\frac{\\hat{i}}{\\sqrt{2}}$',
      },
    ],
  },
  {
    id: 'kvant-atomfysik',
    title: 'Kvantfysik, atomfysik och relativitet',
    keywords: ['kvant', 'atom', 'foton', 'fotoelektrisk', 'broglie', 'spektral', 'relativitet'],
    minLevel: 2,
    items: [
      {
        label: 'Fotonenergi och rörelsemängd',
        tex: '$E_{\\text{foton}} = h \\cdot f = \\frac{h \\cdot c}{\\lambda}$, $p = \\frac{h}{\\lambda}$',
      },
      {
        label: 'Fotoelektriska effekten',
        tex: '$h \\cdot f = E_u + E_{k,\\max}$',
      },
      {
        label: 'Atomens energinivåer och de Broglie-våglängd',
        tex: '$\\Delta E = E_m - E_n = h \\cdot f$, $\\lambda = \\frac{h}{m \\cdot v}$',
      },
      {
        label: 'Relativistisk tidsdilatation, längdkontraktion och rörelseenergi',
        tex: '$t = \\gamma t_0$, $l = \\frac{l_0}{\\gamma}$, $\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}$, $E_k = (\\gamma - 1) m_0 c^2$',
      },
    ],
  },
];

function detectCourseLevel(course?: string): 1 | 2 {
  const c = (course ?? '').toLowerCase();
  if (c.includes('nivå 2') || /\b2[ab]?\b/.test(c)) return 2;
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
    matchedSections: matched.length > 0 ? matched : allCourseSections.slice(0, 2),
    allCourseSections,
  };
}