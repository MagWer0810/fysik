import type { CourseName } from '../types';

export interface FormulaItem {
  name: string;
  formula: string;
  note?: string;
}

export interface FormulaSection {
  title: string;
  items: FormulaItem[];
}

export const FORMULA_BY_COURSE: Record<CourseName, FormulaSection[]> = {
  'Fysik 1b': [
    {
      title: 'Rörelse och krafter',
      items: [
        {
          name: 'Medelhastighet och medelacceleration',
          formula:
            '$$v_m = \\dfrac{\\Delta s}{\\Delta t}, \\qquad a_m = \\dfrac{\\Delta v}{\\Delta t}$$',
        },
        {
          name: 'Likformigt accelererad rätlinjig rörelse',
          formula:
            '$$v = v_0 + at, \\qquad s = v_0 t + \\dfrac{at^2}{2}$$\n$$s = \\dfrac{v_0 + v}{2} \\cdot t, \\qquad v^2 - v_0^2 = 2as$$',
          note: 'Vid fritt fall utan luftmotstånd är accelerationen $g = 9{,}82\\text{ m/s}^2$.',
        },
        {
          name: 'Newtons lagar, tyngdkraft och friktion',
          formula:
            '$$F_{\\text{res}} = ma, \\qquad F_g = mg, \\qquad F_A = -F_B$$\n$$F_f = \\mu F_N, \\qquad F = kx$$',
        },
        {
          name: 'Rörelsemängd och impuls',
          formula:
            '$$p = mv, \\qquad I = F\\Delta t = \\Delta p = mv - mv_0$$',
          note: 'Rörelsemängden bevaras i slutna system utan yttre resultantkraft.',
        },
        {
          name: 'Vridmoment och statisk jämvikt',
          formula:
            '$$M = F \\cdot l_\\perp$$\n$$\\sum F = 0, \\qquad \\sum M_{\\text{medurs}} = \\sum M_{\\text{moturs}}$$',
        },
        {
          name: 'Tryck, Arkimedes princip och allmänna gaslagen',
          formula:
            '$$p = \\dfrac{F}{A}, \\qquad p = p_0 + \\rho g h, \\qquad F_L = \\rho_{\\text{vätska}} V_{\\text{undanträngd}} g$$\n$$pV = nRT, \\qquad \\dfrac{p_1 V_1}{T_1} = \\dfrac{p_2 V_2}{T_2}$$',
          note: 'I allmänna gaslagen anges temperaturen i kelvin ($T = t + 273{,}15$).',
        },
      ],
    },
    {
      title: 'Energi och energiresurser',
      items: [
        {
          name: 'Mekaniskt arbete, kinetisk och potentiell energi',
          formula:
            '$$W = F \\cdot s \\cdot \\cos\\alpha$$\n$$E_k = \\dfrac{mv^2}{2}, \\qquad E_p = mgh, \\qquad E_{p,\\text{fjäder}} = \\dfrac{kx^2}{2}$$',
        },
        {
          name: 'Energiprincipen',
          formula: '$$E_{k1} + E_{p1} = E_{k2} + E_{p2}$$',
          note: 'Gäller när endast konservativa krafter utför arbete.',
        },
        {
          name: 'Effekt och verkningsgrad',
          formula:
            '$$P = \\dfrac{W}{t} = \\dfrac{\\Delta E}{t} = Fv, \\qquad \\eta = \\dfrac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}} = \\dfrac{P_{\\text{nyttig}}}{P_{\\text{tillförd}}}$$',
        },
      ],
    },
    {
      title: 'Termodynamik',
      items: [
        {
          name: 'Temperaturskalor',
          formula: '$$T\\text{ (K)} = t\\text{ (}^\\circ\\text{C)} + 273{,}15, \\qquad \\Delta T = \\Delta t$$',
        },
        {
          name: 'Termisk energi och specifik värmekapacitet',
          formula: '$$Q = c \\cdot m \\cdot \\Delta T, \\qquad Q = C \\cdot \\Delta T$$',
          note: 'För vatten är $c = 4{,}18\\text{ kJ}/(\\text{kg}\\cdot\\text{K})$.',
        },
        {
          name: 'Fasomvandlingar (smältning och ångbildning)',
          formula: '$$Q = l_s \\cdot m, \\qquad Q = l_{\\text{å}} \\cdot m$$',
          note: 'För vatten är $l_s = 334\\text{ kJ/kg}$ och $l_{\\text{å}} = 2260\\text{ kJ/kg}$.',
        },
      ],
    },
    {
      title: 'Elektricitet',
      items: [
        {
          name: 'Elektrisk laddning och homogena elektriska fält',
          formula:
            '$$Q = N \\cdot e, \\qquad E = \\dfrac{F}{Q} = \\dfrac{U}{d}, \\qquad F = Q \\cdot E$$',
          note: 'Elementarladdningen är $e = 1{,}602 \\cdot 10^{-19}\\text{ C}$.',
        },
        {
          name: 'Ström, spänning, resistans och Ohms lag',
          formula:
            '$$I = \\dfrac{Q}{t}, \\qquad U = \\dfrac{W}{Q}, \\qquad U = R \\cdot I, \\qquad R = \\rho \\dfrac{l}{A}$$',
        },
        {
          name: 'Elektriska kretsar och polspänning',
          formula:
            '$$R_{\\text{serie}} = R_1 + R_2 + \\dots, \\qquad \\dfrac{1}{R_{\\text{par}}} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\dots$$\n$$U = \\mathcal{E} - R_i \\cdot I$$',
        },
        {
          name: 'Elektrisk effekt, energi och elektromagnetiska spektrumet',
          formula:
            '$$P = U \\cdot I = R \\cdot I^2 = \\dfrac{U^2}{R}, \\qquad E = P \\cdot t$$\n$$c = f \\cdot \\lambda \\; (c = 3{,}00 \\cdot 10^8\\text{ m/s})$$',
        },
      ],
    },
    {
      title: 'Atom- och kärnfysik',
      items: [
        {
          name: 'Radioaktivt sönderfall, halveringstid och aktivitet',
          formula:
            '$$N = N_0 \\cdot \\left(\\dfrac{1}{2}\\right)^{\\frac{t}{T_{1/2}}}, \\qquad A = A_0 \\cdot \\left(\\dfrac{1}{2}\\right)^{\\frac{t}{T_{1/2}}}, \\qquad A = \\lambda N$$',
          note: 'Sönderfallskonstanten är $\\lambda = \\dfrac{\\ln 2}{T_{1/2}}$.',
        },
        {
          name: 'Kärnreaktioner, bindningsenergi och massaenergiekvivalensen',
          formula:
            '$$\\Delta E = \\Delta m \\cdot c^2$$\n$$1\\text{ u} = 1{,}661 \\cdot 10^{-27}\\text{ kg} \\approx 931{,}5\\text{ MeV}/c^2$$',
          note: 'Massdefekten beräknas som $\\Delta m = m_{\\text{före}} - m_{\\text{efter}}$.',
        },
        {
          name: 'Absorberad dos och ekvivalent stråldos',
          formula: '$$D = \\dfrac{E}{m}, \\qquad H = w_R \\cdot D$$',
          note: 'Enheten för absorberad dos är gray ($\\text{Gy}$) och för ekvivalent dos sievert ($\\text{Sv}$).',
        },
      ],
    },
    {
      title: 'Fysikens karaktär och arbetsmetoder',
      items: [
        {
          name: 'Mätosäkerhet och SI-prefix',
          formula:
            '$$\\Delta x = \\dfrac{x_{\\max} - x_{\\min}}{2}, \\qquad \\text{Relativ osäkerhet} = \\dfrac{\\Delta x}{\\bar{x}}$$\n$$\\text{n} = 10^{-9}, \\; \\mu = 10^{-6}, \\; \\text{m} = 10^{-3}, \\; \\text{k} = 10^3, \\; \\text{M} = 10^6, \\; \\text{G} = 10^9$$',
        },
      ],
    },
  ],

  'Fysik 2': [
    {
      title: 'Rörelse och krafter i två dimensioner',
      items: [
        {
          name: 'Kaströrelse i gravitationsfält',
          formula:
            '$$v_{0x} = v_0 \\cos\\alpha, \\qquad v_{0y} = v_0 \\sin\\alpha$$\n$$x = v_{0x} t, \\qquad y = v_{0y} t - \\dfrac{gt^2}{2}, \\qquad v_y = v_{0y} - gt$$',
        },
        {
          name: 'Tvådimensionell rörelse i homogent elektriskt fält',
          formula:
            '$$E = \\dfrac{U}{d}, \\qquad F = QE, \\qquad a = \\dfrac{QE}{m}, \\qquad y = \\dfrac{at^2}{2}$$',
        },
        {
          name: 'Centralrörelse och centripetalkraft',
          formula:
            '$$v = \\dfrac{2\\pi r}{T} = 2\\pi r f, \\qquad a_c = \\dfrac{v^2}{r} = \\dfrac{4\\pi^2 r}{T^2}$$\n$$F_c = \\dfrac{mv^2}{r} = \\dfrac{4\\pi^2 m r}{T^2}$$',
        },
        {
          name: 'Gravitationsfält och Keplers tredje lag',
          formula:
            '$$F = G\\dfrac{m_1 m_2}{r^2}, \\qquad \\dfrac{T^2}{r^3} = \\dfrac{4\\pi^2}{GM}$$',
          note: 'Gravitationskonstanten är $G = 6{,}67 \\cdot 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$.',
        },
      ],
    },
    {
      title: 'Svängningar och vågor',
      items: [
        {
          name: 'Harmonisk svängning',
          formula:
            '$$y = A\\sin(\\omega t), \\qquad \\omega = 2\\pi f = \\dfrac{2\\pi}{T}$$\n$$v_{\\max} = \\omega A, \\qquad a_{\\max} = \\omega^2 A$$',
        },
        {
          name: 'Fjäderpendel och matematisk pendel',
          formula:
            '$$T = 2\\pi\\sqrt{\\dfrac{m}{k}}, \\qquad T = 2\\pi\\sqrt{\\dfrac{l}{g}}$$',
        },
        {
          name: 'Vågutbredning och brytningslagen',
          formula:
            '$$v = f \\cdot \\lambda, \\qquad \\dfrac{\\sin\\alpha_1}{\\sin\\alpha_2} = \\dfrac{v_1}{v_2} = \\dfrac{n_2}{n_1}$$',
        },
        {
          name: 'Interferens, dubbelspalt och gitter',
          formula:
            '$$\\Delta s = k\\lambda \\text{ (max)}, \\qquad \\Delta s = \\left(k + \\dfrac{1}{2}\\right)\\lambda \\text{ (min)}, \\qquad d\\sin\\alpha_k = k\\lambda$$',
        },
        {
          name: 'Stående vågor, resonans och akustik',
          formula:
            '$$l = n\\dfrac{\\lambda}{2} \\text{ (sträng / öppen pipa)}, \\qquad l = (2n - 1)\\dfrac{\\lambda}{4} \\text{ (halvöppen pipa)}$$\n$$I = \\dfrac{P}{4\\pi r^2}, \\qquad L = 10\\lg\\left(\\dfrac{I}{I_0}\\right) \\; (I_0 = 10^{-12}\\text{ W/m}^2)$$',
        },
      ],
    },
    {
      title: 'Elektromagnetism och induktion',
      items: [
        {
          name: 'Magnetfält kring rak ledare och spole',
          formula:
            '$$B = k\\dfrac{I}{r} \\; (k = 2{,}00 \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A}), \\qquad B = \\mu_0 \\dfrac{NI}{l}$$',
          note: 'Permeabiliteten i vakuum är $\\mu_0 = 4\\pi \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A}$.',
        },
        {
          name: 'Magnetisk kraft på ledare och laddad partikel',
          formula:
            '$$F = BIl\\sin\\alpha, \\qquad F = QvB\\sin\\alpha$$',
        },
        {
          name: 'Magnetiskt flöde och elektromagnetisk induktion',
          formula:
            '$$\\Phi = B \\cdot A, \\qquad e = -N\\dfrac{\\Delta\\Phi}{\\Delta t}, \\qquad e = Blv$$',
          note: 'Enligt Lenz lag motverkar den inducerade strömmen flödesförändringen.',
        },
        {
          name: 'Växelström, generatorer och transformatorer',
          formula:
            '$$\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}, \\qquad U_{\\text{eff}} = \\dfrac{\\hat{u}}{\\sqrt{2}}, \\qquad I_{\\text{eff}} = \\dfrac{\\hat{i}}{\\sqrt{2}}$$',
        },
      ],
    },
    {
      title: 'Kvantfysik och relativitet',
      items: [
        {
          name: 'Fotonenergi och fotoelektrisk effekt',
          formula:
            '$$E_{\\text{foton}} = hf = \\dfrac{hc}{\\lambda}, \\qquad hf = W_u + E_{k,\\max}, \\qquad W_u = hf_0$$',
          note: 'Plancks konstant är $h = 6{,}63 \\cdot 10^{-34}\\text{ J}\\cdot\\text{s}$.',
        },
        {
          name: 'Våg-partikeldualism (de Broglie-våglängd)',
          formula:
            '$$\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}, \\qquad p_{\\text{foton}} = \\dfrac{h}{\\lambda} = \\dfrac{hf}{c}$$',
        },
        {
          name: 'Atomers elektronstruktur och spektra',
          formula:
            '$$hf = \\dfrac{hc}{\\lambda} = E_m - E_n, \\qquad E_n = -\\dfrac{13{,}6\\text{ eV}}{n^2} \\text{ (väte)}$$',
        },
        {
          name: 'Speciella relativitetsteorin',
          formula:
            '$$\\gamma = \\dfrac{1}{\\sqrt{1 - \\dfrac{v^2}{c^2}}}, \\qquad \\Delta t = \\gamma \\Delta t_0, \\qquad l = \\dfrac{l_0}{\\gamma}$$\n$$E = \\gamma m c^2, \\qquad E_k = (\\gamma - 1)mc^2$$',
        },
      ],
    },
    {
      title: 'Astrofysik och kosmologi',
      items: [
        {
          name: 'Temperaturstrålning och jordens strålningsbalans',
          formula:
            '$$\\lambda_{\\max} \\cdot T = 2{,}898 \\cdot 10^{-3}\\text{ m}\\cdot\\text{K}$$\n$$M = \\sigma T^4, \\qquad I_{\\text{in}} = (1 - \\alpha)\\dfrac{S_0}{4}$$',
          note: 'Stefan-Boltzmanns konstant är $\\sigma = 5{,}67 \\cdot 10^{-8}\\text{ W}/(\\text{m}^2\\cdot\\text{K}^4)$.',
        },
        {
          name: 'Stjärnors strålning och luminositet',
          formula:
            '$$P = 4\\pi R^2 \\sigma T^4, \\qquad I = \\dfrac{P}{4\\pi r^2}$$',
        },
        {
          name: 'Kosmologisk rödförskjutning och Hubbles lag',
          formula:
            '$$z = \\dfrac{\\lambda - \\lambda_0}{\\lambda_0} \\approx \\dfrac{v}{c} \\; (v \\ll c), \\qquad v = H_0 \\cdot d$$',
        },
      ],
    },
    {
      title: 'Fysikens karaktär och arbetsmetoder',
      items: [
        {
          name: 'Mätosäkerhet och astronomiska längdenheter',
          formula:
            '$$\\Delta x = \\dfrac{x_{\\max} - x_{\\min}}{2}, \\qquad 1\\text{ ljusår} \\approx 9{,}46 \\cdot 10^{15}\\text{ m}, \\qquad 1\\text{ pc} \\approx 3{,}26\\text{ ljusår}$$',
        },
      ],
    },
  ],
};

export const FORMULA_SECTIONS: FormulaSection[] =
  FORMULA_BY_COURSE['Fysik 1b'];

const TOPIC_TO_FORMULA_TITLES: Record<string, string[]> = {
  'Rörelse och krafter': ['Rörelse och krafter'],
  'Energi och energiresurser': ['Energi och energiresurser'],
  Termodynamik: ['Termodynamik'],
  Elektricitet: ['Elektricitet'],
  'Atom- och kärnfysik': ['Atom- och kärnfysik'],
  'Rörelse och krafter i två dimensioner': [
    'Rörelse och krafter i två dimensioner',
  ],
  'Svängningar och vågor': ['Svängningar och vågor'],
  'Elektromagnetism och induktion': ['Elektromagnetism och induktion'],
  'Kvantfysik och relativitet': ['Kvantfysik och relativitet'],
  'Astrofysik och kosmologi': ['Astrofysik och kosmologi'],
  'Fysikens karaktär och arbetsmetoder': [
    'Fysikens karaktär och arbetsmetoder',
  ],
};

const SUBTOPIC_ITEM_KEYWORDS: Record<string, string[]> = {
  'Likformig & likformigt accelererad rörelse': [
    'medelhastighet',
    'likformigt accelererad',
  ],
  'Newtons lagar, tyngd & friktion': ['newtons lagar', 'friktionskraft'],
  'Rörelsemängd & impuls': ['rörelsemängd'],
  'Vridmoment & statisk jämvikt': ['vridmoment'],
  'Tryck, Arkimedes princip & allmänna gaslagen': ['tryck', 'allmänna gaslagen'],
  'Arbete, effekt & verkningsgrad': ['mekaniskt arbete', 'effekt'],
  'Kinetisk, potentiell & mekanisk energi': [
    'mekaniskt arbete',
    'energiprincipen',
  ],
  'Termisk energi, värme & temperatur': ['temperaturskalor', 'termisk energi'],
  'Fasomvandlingar & värmeutbyte': ['termisk energi', 'fasomvandlingar'],
  'Elektrisk laddning & homogena elektriska fält': ['elektrisk laddning'],
  'Spänning, ström, resistans & elektriska kretsar': [
    'ström',
    'elektriska kretsar',
  ],
  'Elektrisk effekt, energi & polspänning': [
    'elektriska kretsar',
    'elektrisk effekt',
  ],
  'Elektromagnetiska spektrumet': ['elektromagnetiska spektrumet'],
  'Radioaktivt sönderfall, halveringstid & aktivitet': [
    'radioaktivt sönderfall',
  ],
  'Kärnreaktioner, bindningsenergi & stråldos': [
    'kärnreaktioner',
    'stråldos',
  ],
  'Kaströrelse & tvådimensionell rörelse i fält': [
    'kaströrelse',
    'tvådimensionell rörelse',
  ],
  'Centralrörelse & gravitationsfält': ['centralrörelse', 'gravitationsfält'],
  'Harmonisk svängning & resonans': [
    'harmonisk svängning',
    'fjäderpendel',
    'stående vågor',
  ],
  'Vågutbredning, brytning, diffraktion & interferens': [
    'vågutbredning',
    'interferens',
  ],
  'Akustik & tekniska vågtillämpningar': ['stående vågor'],
  'Magnetfält & elektriska laddningars rörelse i fält': [
    'magnetfält',
    'magnetisk kraft',
  ],
  'Elektromagnetisk induktion': ['magnetiskt flöde'],
  'Växelström, generatorer & transformatorer': ['växelström'],
  'Fotoelektrisk effekt, fotoner & våg-partikeldualism': [
    'fotonenergi',
    'våg-partikeldualism',
  ],
  'Atomers elektronstruktur & spektra': ['atomers elektronstruktur'],
  'Speciella relativitetsteorin': ['speciella relativitetsteorin'],
  'Temperaturstrålning & jordens strålningsbalans': ['temperaturstrålning'],
  'Stjärnors strålning & undersökningsmetoder': ['stjärnors strålning'],
  'Universums utveckling, stjärnbildning & exoplaneter': [
    'rödförskjutning',
  ],
};

/**
 * Returnerar de formelbladsavsnitt som hör till en given kurs och uppgiftens ämnesområde/moment.
 */
export function findRelevantFormulaSections(
  course: CourseName,
  topic?: string,
  subtopic?: string
): FormulaSection[] {
  const sections = FORMULA_BY_COURSE[course] ?? [];
  if (!topic || sections.length === 0) return sections;

  void subtopic;
  const mappedTitles = TOPIC_TO_FORMULA_TITLES[topic];
  if (mappedTitles && mappedTitles.length > 0) {
    const matched = sections.filter((s) => mappedTitles.includes(s.title));
    if (matched.length > 0) return matched;
  }

  const topicLower = topic.toLowerCase();
  const fuzzy = sections.filter(
    (s) =>
      s.title.toLowerCase().includes(topicLower) ||
      topicLower.includes(s.title.toLowerCase())
  );
  return fuzzy.length > 0 ? fuzzy : sections;
}

/**
 * Avgör om en enskild formel i formelbladet är extra relevant för uppgiftens moment.
 */
export function isFormulaItemRelevantToSubtopic(
  item: FormulaItem,
  subtopic?: string
): boolean {
  if (!subtopic) return false;
  const keywords = SUBTOPIC_ITEM_KEYWORDS[subtopic];
  if (!keywords || keywords.length === 0) return false;
  const nameLower = item.name.toLowerCase();
  return keywords.some((kw) => nameLower.includes(kw));
}