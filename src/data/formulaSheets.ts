import type { CourseName, MathTask } from '../types';

export interface FormulaItem {
  name: string;
  formula: string;
  note?: string;
}

export interface FormulaSection {
  title: string;
  items: FormulaItem[];
}

const CONSTANTS_AND_PREFIXES_SECTION: FormulaSection = {
  title: 'Naturkonstanter och SI-prefix',
  items: [
    {
      name: 'Tyngdaccelerationen (Sverige / normalvärde)',
      formula: '$$g = 9{,}82\\text{ m/s}^2$$',
      note: 'Vid överslagsberäkningar utan räknare används ibland $g \\approx 10\\text{ m/s}^2$ eller $9{,}8\\text{ m/s}^2$.',
    },
    {
      name: 'Ljushastigheten i vakuum och Plancks konstant',
      formula:
        '$$c = 2{,}998 \\cdot 10^8\\text{ m/s}$$\n$$h = 6{,}626 \\cdot 10^{-34}\\text{ J}\\cdot\\text{s} = 4{,}136 \\cdot 10^{-15}\\text{ eV}\\cdot\\text{s}$$',
    },
    {
      name: 'Elementarladdning och partikelmassor',
      formula:
        '$$e = 1{,}602 \\cdot 10^{-19}\\text{ C}$$\n$$m_e = 9{,}109 \\cdot 10^{-31}\\text{ kg}, \\qquad m_p = 1{,}673 \\cdot 10^{-27}\\text{ kg}$$\n$$m_n = 1{,}675 \\cdot 10^{-27}\\text{ kg}, \\qquad 1\\text{ u} = 1{,}661 \\cdot 10^{-27}\\text{ kg}$$',
      note: 'Atommassenheten $1\\text{ u}$ motsvarar energin $931{,}5\\text{ MeV}$.',
    },
    {
      name: 'Termodynamiska konstanter',
      formula:
        '$$R = 8{,}314\\text{ J/(mol}\\cdot\\text{K)}, \\qquad k = 1{,}381 \\cdot 10^{-23}\\text{ J/K}$$\n$$N_A = 6{,}022 \\cdot 10^{23}\\text{ mol}^{-1}, \\qquad \\sigma = 5{,}67 \\cdot 10^{-8}\\text{ W/(m}^2\\cdot\\text{K}^4)$$',
    },
    {
      name: 'Gravitations-, elektriska och magnetiska konstanter',
      formula:
        '$$G = 6{,}674 \\cdot 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$$\n$$k_e = \\dfrac{1}{4\\pi\\varepsilon_0} = 8{,}988 \\cdot 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2$$\n$$\\mu_0 = 4\\pi \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A}, \\qquad k_m = 2{,}00 \\cdot 10^{-7}\\text{ T}\\cdot\\text{m/A}$$',
    },
    {
      name: 'SI-prefix',
      formula:
        '$$\\scriptsize\\begin{array}{|l|c|c|c|c|c|c|c|c|c|}\n\\hline\n\\text{Prefix} & \\text{p} & \\text{n} & \\mu & \\text{m} & \\text{c} & \\text{k} & \\text{M} & \\text{G} & \\text{T} \\\\[3pt]\n\\hline\n\\text{Faktor} & 10^{-12} & 10^{-9} & 10^{-6} & 10^{-3} & 10^{-2} & 10^{3} & 10^{6} & 10^{9} & 10^{12} \\\\[3pt]\n\\hline\n\\end{array}$$',
    },
  ],
};

export const FORMULA_BY_COURSE: Record<CourseName, FormulaSection[]> = {
  'Fysik nivå 1b': [
    CONSTANTS_AND_PREFIXES_SECTION,
    {
      title: 'Rörelse och krafter',
      items: [
        {
          name: 'Likformig och likformigt föränderlig rätlinjig rörelse',
          formula:
            '$$s = v \\cdot t, \\qquad v = v_0 + a t$$\n$$s = v_0 t + \\dfrac{a t^2}{2} = \\dfrac{v_0 + v}{2} \\cdot t$$\n$$v^2 - v_0^2 = 2 a s$$',
          note: 'Vid fritt fall utan luftmotstånd är accelerationen $a = g = 9{,}82\\text{ m/s}^2$.',
        },
        {
          name: 'Newtons andra lag och tyngdkraft',
          formula:
            '$$F_{\\text{res}} = m \\cdot a, \\qquad F_g = m \\cdot g$$',
        },
        {
          name: 'Friktionskraft och fjäderkraft (Hookes lag)',
          formula:
            '$$F_f = \\mu \\cdot F_N, \\qquad F = k \\cdot \\Delta l$$',
          note: '$\\mu$ är friktionstalet, $F_N$ är normalkraften och $k$ är fjäderkonstanten.',
        },
        {
          name: 'Rörelsemängd och impuls',
          formula:
            '$$p = m \\cdot v, \\qquad I = F \\cdot \\Delta t = \\Delta p = m v - m v_0$$',
          note: 'Vid slutet system utan yttre krafter bevaras den totala rörelsemängden: $p_{\\text{före}} = p_{\\text{efter}}$.',
        },
        {
          name: 'Densitet, tryck och lyftkraft (Arkimedes princip)',
          formula:
            '$$\\rho = \\dfrac{m}{V}, \\qquad p = \\dfrac{F}{A}, \\qquad p = p_0 + \\rho g h$$\n$$F_L = \\rho_{\\text{vätska}} \\cdot V_{\\text{undanträngd}} \\cdot g$$',
          note: '$p_0$ är lufttrycket vid vätskeytan (normalt lufttryck $\\approx 101{,}3\\text{ kPa}$).',
        },
      ],
    },
    {
      title: 'Energi och arbete',
      items: [
        {
          name: 'Mekaniskt arbete',
          formula: '$$W = F \\cdot s \\cdot \\cos\\alpha$$',
          note: '$\\alpha$ är vinkeln mellan kraftens riktning och förflyttningens riktning.',
        },
        {
          name: 'Kinetisk och potentiell energi',
          formula:
            '$$E_k = \\dfrac{m v^2}{2}, \\qquad E_p = m g h$$',
        },
        {
          name: 'Effekt och verkningsgrad',
          formula:
            '$$P = \\dfrac{W}{t} = \\dfrac{\\Delta E}{t} = F \\cdot v$$\n$$\\eta = \\dfrac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}} = \\dfrac{P_{\\text{nyttig}}}{P_{\\text{tillförd}}}$$',
        },
      ],
    },
    {
      title: 'Termodynamik',
      items: [
        {
          name: 'Temperaturskalor och specifik värmekapacitet',
          formula:
            '$$T\\text{ (K)} = t\\text{ (}^\\circ\\text{C)} + 273{,}15$$\n$$Q = c \\cdot m \\cdot \\Delta T$$',
          note: 'För flytande vatten är $c \\approx 4{,}18\\text{ kJ/(kg}\\cdot\\text{K)}$.',
        },
        {
          name: 'Fasövergångar (smältning och ångbildning)',
          formula:
            '$$Q_s = l_s \\cdot m, \\qquad Q_å = l_å \\cdot m$$',
          note: 'För vatten är smältentalpiteten $l_s = 334\\text{ kJ/kg}$ och ångbildningsentalpiteten $l_å = 2260\\text{ kJ/kg}$.',
        },
        {
          name: 'Ideala gaslagen och termodynamikens första huvudsats',
          formula:
            '$$p \\cdot V = n \\cdot R \\cdot T = N \\cdot k \\cdot T, \\qquad \\dfrac{p_1 V_1}{T_1} = \\dfrac{p_2 V_2}{T_2}$$\n$$\\Delta U = Q + W$$',
          note: '$T$ måste alltid anges i kelvin (K). $Q$ är tillförd värme och $W$ är tillfört arbete på gasen.',
        },
      ],
    },
    {
      title: 'Ellära och likströmskretsar',
      items: [
        {
          name: 'Elektrisk laddning, ström och spänning',
          formula:
            '$$Q = N \\cdot e, \\qquad I = \\dfrac{Q}{t}, \\qquad U = \\dfrac{W}{Q} = \\dfrac{E}{Q}$$',
        },
        {
          name: 'Elektriskt fält och Coulombs lag',
          formula:
            '$$E = \\dfrac{F}{Q} = \\dfrac{U}{d}, \\qquad F = k_e \\dfrac{|Q_1 Q_2|}{r^2}$$',
          note: 'Sambandet $E = \\frac{U}{d}$ gäller i ett homogent elektriskt fält mellan två parallella plattor med avståndet $d$.',
        },
        {
          name: 'Ohms lag, resistivitet och elektrisk effekt',
          formula:
            '$$U = R \\cdot I, \\qquad R = \\rho \\dfrac{l}{A}$$\n$$P = U \\cdot I = R I^2 = \\dfrac{U^2}{R}$$',
        },
        {
          name: 'Serie- och parallellkoppling samt polspänning',
          formula:
            '$$R_{\\text{serie}} = R_1 + R_2 + \\dots$$\n$$\\dfrac{1}{R_{\\text{par}}} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\dots$$\n$$U = \\mathcal{E} - R_i \\cdot I$$',
          note: '$\\mathcal{E}$ är spänningskällans elektromotoriska spänning (ems) och $R_i$ dess inre resistans.',
        },
      ],
    },
    {
      title: 'Kärnfysik och strålning',
      items: [
        {
          name: 'Radioaktivt sönderfall och aktivitet',
          formula:
            '$$N = N_0 \\cdot \\left(\\dfrac{1}{2}\\right)^{t / T_{1/2}}, \\qquad A = A_0 \\cdot \\left(\\dfrac{1}{2}\\right)^{t / T_{1/2}}$$\n$$A = \\lambda \\cdot N, \\qquad \\lambda = \\dfrac{\\ln 2}{T_{1/2}}$$',
        },
        {
          name: 'Absorberad dos och ekvivalent dos',
          formula:
            '$$D = \\dfrac{E}{m}, \\qquad H = w_R \\cdot D$$',
          note: '$D$ mäts i gray ($1\\text{ Gy} = 1\\text{ J/kg}$) och $H$ mäts i sievert ($\\text{Sv}$).',
        },
        {
          name: 'Mass-energiekvivalensen',
          formula: '$$E = \\Delta m \\cdot c^2$$',
          note: 'Vid kärnreaktioner frigörs energi motsvarande massdefekten $\\Delta m = m_{\\text{före}} - m_{\\text{efter}}$.',
        },
        {
          name: 'Strålningsintensitet och värmestrålning',
          formula:
            '$$I = \\dfrac{P}{A} = \\dfrac{P}{4\\pi r^2}, \\qquad M = \\sigma T^4$$',
          note: 'Solkonstanten vid jordens omloppsbana är $I \\approx 1{,}36\\text{ kW/m}^2$.',
        },
      ],
    },
  ],

  'Fysik nivå 2': [
    CONSTANTS_AND_PREFIXES_SECTION,
    {
      title: 'Kaströrelse och centralrörelse',
      items: [
        {
          name: 'Sned kaströrelse (utan luftmotstånd)',
          formula:
            '$$v_{0x} = v_0 \\cos\\alpha, \\qquad v_{0y} = v_0 \\sin\\alpha$$\n$$x = v_{0x} \\cdot t, \\qquad y = v_{0y} \\cdot t - \\dfrac{g t^2}{2}$$\n$$v_x = v_{0x}, \\qquad v_y = v_{0y} - g t$$',
        },
        {
          name: 'Likformig cirkulär centralrörelse',
          formula:
            '$$v = \\dfrac{2\\pi r}{T} = 2\\pi r f = \\omega r$$\n$$a_c = \\dfrac{v^2}{r} = \\dfrac{4\\pi^2 r}{T^2} = \\omega^2 r$$\n$$F_c = m a_c = \\dfrac{m v^2}{r} = \\dfrac{4\\pi^2 m r}{T^2}$$',
        },
        {
          name: 'Vridmoment och jämvikt',
          formula: '$$M = F \\cdot l_\\perp$$',
          note: 'Vid jämvikt gäller $\\sum F = 0$ och $\\sum M_{\\text{medurs}} = \\sum M_{\\text{moturs}}$.',
        },
        {
          name: 'Newtons gravitationslag',
          formula: '$$F = G \\dfrac{m_1 m_2}{r^2}$$',
        },
      ],
    },
    {
      title: 'Svängningar och vågor',
      items: [
        {
          name: 'Harmonisk svängningsrörelse',
          formula:
            '$$T_{\\text{fjäder}} = 2\\pi\\sqrt{\\dfrac{m}{k}}, \\qquad T_{\\text{pendel}} = 2\\pi\\sqrt{\\dfrac{l}{g}}$$\n$$y(t) = A \\sin(\\omega t), \\qquad \\omega = 2\\pi f = \\dfrac{2\\pi}{T}$$',
          note: 'Pendelformeln gäller för matematisk pendel vid små utslagsvinklar.',
        },
        {
          name: 'Vågekvationen',
          formula: '$$v = f \\cdot \\lambda, \\qquad f = \\dfrac{1}{T}$$',
        },
        {
          name: 'Ljudnivå och Dopplereffekten',
          formula:
            '$$L = 10 \\lg\\left(\\dfrac{I}{I_0}\\right) \\quad (I_0 = 10^{-12}\\text{ W/m}^2)$$\n$$f\' = f \\dfrac{v \\pm v_{\\text{obs}}}{v \\mp v_{\\text{källa}}}$$',
          note: 'Övre tecken ($+$ i täljaren, $-$ i nämnaren) används när observatör och källa närmar sig varandra.',
        },
      ],
    },
    {
      title: 'Elektromagnetism',
      items: [
        {
          name: 'Magnetisk kraft på strömförande ledare och laddning',
          formula:
            '$$F = B \\cdot I \\cdot l \\cdot \\sin\\alpha$$\n$$F = Q \\cdot v \\cdot B \\cdot \\sin\\alpha$$',
          note: '$\\alpha$ är vinkeln mellan ström-/hastighetsriktningen och magnetfältet $\\vec{B}$.',
        },
        {
          name: 'Magnetfält kring rak ledare och i lång spole',
          formula:
            '$$B_{\\text{ledare}} = k_m \\dfrac{I}{r}, \\qquad B_{\\text{spole}} = \\mu_0 \\dfrac{N \\cdot I}{l}$$',
        },
        {
          name: 'Magnetiskt flöde och Faradays induktionslag',
          formula:
            '$$\\Phi = B \\cdot A \\cdot \\cos\\alpha$$\n$$e = -N \\dfrac{\\Delta\\Phi}{\\Delta t}, \\qquad e = B \\cdot l \\cdot v$$',
          note: 'Minustecknet uttrycker Lenz lag: den inducerade strömmen motverkar förändringen av magnetiskt flöde.',
        },
        {
          name: 'Ideal transformator och växelström',
          formula:
            '$$\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}$$\n$$U_{\\text{eff}} = \\dfrac{\\hat{u}}{\\sqrt{2}}, \\qquad I_{\\text{eff}} = \\dfrac{\\hat{i}}{\\sqrt{2}}$$',
        },
      ],
    },
    {
      title: 'Ljus och optik',
      items: [
        {
          name: 'Brytningslagen (Snells lag) och totalreflektion',
          formula:
            '$$n_1 \\sin\\alpha_1 = n_2 \\sin\\alpha_2, \\qquad n = \\dfrac{c}{v}$$\n$$\\sin\\alpha_g = \\dfrac{n_2}{n_1} \\quad (n_1 > n_2)$$',
          note: '$\\alpha_g$ är gränsvinkeln för totalreflektion vid övergång till ett optiskt tunnare medium.',
        },
        {
          name: 'Interferens och optiskt gitter',
          formula:
            '$$\\Delta s = k \\cdot \\lambda \\quad (\\text{konstruktiv interferens / maximum})$$\n$$\\Delta s = (2k + 1)\\dfrac{\\lambda}{2} \\quad (\\text{destruktiv interferens / minimum})$$\n$$d \\sin\\alpha_k = k \\cdot \\lambda \\quad (k = 0, 1, 2, \\dots)$$',
          note: 'Gitterkonstanten $d$ är avståndet mellan två intilliggande spalter i gittret.',
        },
      ],
    },
    {
      title: 'Kvant- och atomfysik',
      items: [
        {
          name: 'Fotonenergi och fotonens rörelsemängd',
          formula:
            '$$E_{\\text{foton}} = h \\cdot f = \\dfrac{h \\cdot c}{\\lambda}, \\qquad p = \\dfrac{h}{\\lambda}$$',
        },
        {
          name: 'Fotoelektriska effekten',
          formula: '$$h \\cdot f = E_u + E_{k,\\max}$$',
          note: '$E_u$ är metallens utträdesarbete och $E_{k,\\max} = e \\cdot U_0$ är elektronernas maximala rörelseenergi.',
        },
        {
          name: 'Atomens energinivåer och de Broglie-våglängd',
          formula:
            '$$\\Delta E = |E_m - E_n| = h \\cdot f = \\dfrac{h \\cdot c}{\\lambda}$$\n$$\\lambda = \\dfrac{h}{m \\cdot v}$$',
        },
        {
          name: 'Speciell relativitetsteori',
          formula:
            '$$\\gamma = \\dfrac{1}{\\sqrt{1 - v^2/c^2}}$$\n$$t = \\gamma t_0, \\qquad l = \\dfrac{l_0}{\\gamma}, \\qquad E_k = (\\gamma - 1) m_0 c^2$$',
        },
      ],
    },
  ],
};

export const FORMULA_SECTIONS: FormulaSection[] =
  FORMULA_BY_COURSE['Fysik nivå 1b'];

const TOPIC_TO_FORMULA_TITLES: Record<string, string[]> = {
  'Rörelse och krafter': ['Rörelse och krafter'],
  'Energi och arbete': ['Energi och arbete', 'Rörelse och krafter'],
  Termodynamik: ['Termodynamik'],
  'Ellära och likströmskretsar': ['Ellära och likströmskretsar'],
  'Kärnfysik och strålning': ['Kärnfysik och strålning'],
  'Klimat och vetenskaplig metod': [
    'Naturkonstanter och SI-prefix',
    'Kärnfysik och strålning',
    'Termodynamik',
  ],
  'Kaströrelse och centralrörelse': ['Kaströrelse och centralrörelse'],
  'Svängningar och vågor': ['Svängningar och vågor', 'Ljus och optik'],
  Elektromagnetism: ['Elektromagnetism'],
  'Ljus och optik': ['Ljus och optik', 'Svängningar och vågor'],
  'Kvant- och atomfysik': ['Kvant- och atomfysik'],
};

const SUBTOPIC_ITEM_KEYWORDS: Record<string, string[]> = {
  'Likformig och likformigt föränderlig rörelse': ['rätlinjig rörelse'],
  'Newtons lagar och krafter': ['newtons andra lag', 'friktionskraft'],
  'Rörelsemängd och impuls': ['rörelsemängd'],
  'Tryck och Arkimedes princip': ['densitet, tryck'],
  'Mekaniskt arbete och effekt': ['mekaniskt arbete', 'effekt'],
  'Kinetisk och potentiell energi': ['kinetisk och potentiell'],
  'Värmekapacitet och fasövergångar': ['värmekapacitet', 'fasövergångar'],
  'Ideala gaslagen': ['ideala gaslagen'],
  'Elektriska fält och laddning': ['laddning, ström', 'elektriskt fält'],
  'Ohms lag och likströmskretsar': ['ohms lag', 'serie- och parallellkoppling'],
  'Radioaktivt sönderfall och halveringstid': ['radioaktivt sönderfall'],
  'Kärnenergi och strålningsdos': ['absorberad dos', 'mass-energiekvivalensen'],
  'Strålningsbalans och klimat': ['strålningsintensitet'],
  'Mätosäkerhet, enheter och prefix': ['si-prefix', 'tyngdaccelerationen'],
  'Kaströrelse': ['sned kaströrelse'],
  'Centralrörelse och gravitation': ['cirkulär centralrörelse', 'gravitationslag'],
  'Vridmoment och jämvikt': ['vridmoment'],
  'Harmonisk svängning och pendel': ['harmonisk svängningsrörelse'],
  'Vågor, ljud och Dopplereffekten': ['vågekvationen', 'ljudnivå'],
  'Magnetfält och magnetisk kraft': ['magnetisk kraft', 'magnetfält kring'],
  'Induktion och transformator': ['magnetiskt flöde', 'ideal transformator'],
  'Brytning och totalreflektion': ['brytningslagen'],
  'Interferens och gitter': ['interferens och optiskt gitter'],
  'Fotoner och fotoelektriska effekten': ['fotonenergi', 'fotoelektriska effekten'],
  'Atomfysik och spektra': ['atomens energinivåer'],
  'Relativitetsteori': ['relativitetsteori'],
};

/**
 * Returnerar de formelbladsavsnitt som hör till en given kurs och uppgiftens ämnesområde/moment.
 */
export function findRelevantFormulaSections(
  course: CourseName,
  topic?: string,
  _subtopic?: string
): FormulaSection[] {
  const sections = FORMULA_BY_COURSE[course] ?? [];
  if (!topic || sections.length === 0) return sections;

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
/**
 * Hämtar relevanta fysikformler för en specifik uppgift baserat på kurs, område och moment.
 */
export function getFormulasForTask(task: MathTask): FormulaItem[] {
  const course: CourseName =
    task.course && task.course in FORMULA_BY_COURSE
      ? task.course
      : 'Fysik nivå 1b';

  const sections = findRelevantFormulaSections(course, task.topic, task.subtopic);
  const items = sections.flatMap((section) => section.items);

  if (!task.subtopic) {
    return items;
  }

  // Sortera formler som matchar uppgiftens specifika moment överst
  return [...items].sort((a, b) => {
    const aMatch = isFormulaItemRelevantToSubtopic(a, task.subtopic) ? 1 : 0;
    const bMatch = isFormulaItemRelevantToSubtopic(b, task.subtopic) ? 1 : 0;
    return bMatch - aMatch;
  });
}