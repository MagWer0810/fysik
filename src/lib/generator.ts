import {
  COURSE_CATALOG,
  DEFAULT_COURSE,
  isCalculatorAllowed,
  type CourseName,
  type ExamPart,
  type GradeLevel,
  type MathTask,
  type TaskCategory,
  type TopicArea,
} from '../types';

export interface TaskTemplate {
  id: string;
  course: CourseName;
  part: ExamPart;
  topic: TopicArea;
  level: GradeLevel;
  category: TaskCategory;
  generate: () => MathTask;
}

const COURSE_FY1B: CourseName =
  COURSE_CATALOG[0]?.id ?? ('Fysik 1b' as CourseName);
const COURSE_FY2: CourseName =
  COURSE_CATALOG[1]?.id ?? ('Fysik 2' as CourseName);

function resolveCourseTopic(
  courseIndex: number,
  keyword: string,
  fallback: string
): TopicArea {
  const topics = COURSE_CATALOG[courseIndex]?.topics ?? [];
  const found = topics.find((t) =>
    t.title.toLowerCase().includes(keyword.toLowerCase())
  );
  return (found?.title ?? fallback) as TopicArea;
}

// Kursområden Fysik 1b
const T1_MEK = resolveCourseTopic(0, 'rörelse', 'Rörelse och krafter');
const T1_ENE = resolveCourseTopic(0, 'energi', 'Energi och energiresurser');
const T1_TER = resolveCourseTopic(0, 'termodynamik', 'Termodynamik');
const T1_EL = resolveCourseTopic(0, 'elektricitet', 'Elektricitet');
const T1_ATOM = resolveCourseTopic(0, 'atom', 'Atom- och kärnfysik');
const T1_MET = resolveCourseTopic(
  0,
  'karaktär',
  'Fysikens karaktär och arbetsmetoder'
);

// Kursområden Fysik 2
const T2_MEK = resolveCourseTopic(
  1,
  'rörelse',
  'Rörelse och krafter i två dimensioner'
);
const T2_VAG = resolveCourseTopic(1, 'svängning', 'Svängningar och vågor');
const T2_ELM = resolveCourseTopic(
  1,
  'elektromagnetism',
  'Elektromagnetism och induktion'
);
const T2_KVA = resolveCourseTopic(1, 'kvant', 'Kvantfysik och relativitet');
const T2_AST = resolveCourseTopic(1, 'astro', 'Astrofysik och kosmologi');

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fmt(num: number, decimals = 2): string {
  return num.toFixed(decimals).replace('.', ',');
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const TASK_TEMPLATES: TaskTemplate[] = [
  // =========================================================================
  // FYSIK 1b (16 mallar)
  // =========================================================================

  // --- Rörelse och krafter (4 mallar) ---
  {
    id: 'fy1b-mek-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_MEK,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { m: 4, f: 12, a: 3, t: 4 },
        { m: 5, f: 20, a: 4, t: 3 },
        { m: 8, f: 24, a: 3, t: 5 },
        { m: 6, f: 18, a: 3, t: 4 },
      ]);
      const v = cfg.a * cfg.t;
      return {
        id: uid('fy1b-mek-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_MEK,
        level: 'E',
        category: 'Standard',
        prompt: `En låda med massan $${cfg.m}\\text{ kg}$ vilar på ett friktionsfritt horisontellt golv och dras med en konstant horisontell kraft $F = ${cfg.f}\\text{ N}$. Beräkna lådans acceleration samt dess fart efter $${cfg.t}\\text{ s}$.`,
        shortAnswer: `$a = ${cfg.a}\\text{ m/s}^2$, $v = ${v}\\text{ m/s}$`,
        solution: `Newtons andra lag $F_{\\text{res}} = ma$ ger accelerationen:\n$$a = \\dfrac{F}{m} = \\dfrac{${cfg.f}\\text{ N}}{${cfg.m}\\text{ kg}} = ${cfg.a}\\text{ m/s}^2.$$\nEftersom lådan startar från vila ($v_0 = 0$) blir farten efter $${cfg.t}\\text{ s}$:\n$$v = v_0 + at = 0 + ${cfg.a} \\cdot ${cfg.t} = ${v}\\text{ m/s}.$$`,
        grading:
          'E: Beräknar accelerationen korrekt med Newtons andra lag (+1 E).\nE: Beräknar sluthastigheten korrekt med rätt enhet (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-mek-e-2',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_MEK,
    level: 'E',
    category: 'Standard',
    generate() {
      const h = pick([15, 20, 25, 30]);
      const g = 9.82;
      const t = Math.sqrt((2 * h) / g);
      const v = g * t;
      return {
        id: uid('fy1b-mek-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_MEK,
        level: 'E',
        category: 'Standard',
        prompt: `En sten släpps från vila från en bro på höjden $${h}\\text{ m}$ över vattenytan. Bortse från luftmotståndet ($g = 9{,}82\\text{ m/s}^2$). Beräkna hur lång tid fallet tar samt med vilken fart stenen träffar vattnet.`,
        shortAnswer: `$t \\approx ${fmt(t, 2)}\\text{ s}$, $v \\approx ${fmt(v, 1)}\\text{ m/s}$`,
        solution: `Fritt fall utan utgångshastighet ger fallsträckan $s = \\dfrac{gt^2}{2}$:\n$$t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2 \\cdot ${h}}{9{,}82}} \\approx ${fmt(t, 2)}\\text{ s}.$$\nNedslagshastigheten blir:\n$$v = gt = 9{,}82 \\cdot ${fmt(t, 2)} \\approx ${fmt(v, 1)}\\text{ m/s}.$$`,
        grading:
          'E: Beräknar falltiden korrekt (+1 E).\nE: Beräknar nedslagshastigheten korrekt (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-mek-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_MEK,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const m = pick([2.5, 4.0, 5.0]);
      const f = pick([6.0, 8.5, 11.0]);
      const g = 9.82;
      const fn = m * g;
      const mu = f / fn;
      return {
        id: uid('fy1b-mek-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_MEK,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En träkloss med massan $${fmt(m, 1)}\\text{ kg}$ dras med **konstant hastighet** längs ett horisontellt bord med en horisontell dragkraft på $${fmt(f, 1)}\\text{ N}$. Bestäm glidfriktionstalet $\\mu$ mellan klossen och bordet ($g = 9{,}82\\text{ m/s}^2$).`,
        shortAnswer: `$\\mu \\approx ${fmt(mu, 2)}$`,
        solution: `Eftersom hastigheten är konstant är kraftresultanten noll i både horisontell och vertikal led:\n- Vertikalt: $F_N = F_g = mg = ${fmt(m, 1)} \\cdot 9{,}82 \\approx ${fmt(fn, 2)}\\text{ N}$.\n- Horisontellt: $F_f = F_{\\text{drag}} = ${fmt(f, 1)}\\text{ N}$.\nFriktionstalet ges av $F_f = \\mu F_N$:\n$$\\mu = \\dfrac{F_f}{F_N} = \\dfrac{${fmt(f, 1)}}{${fmt(fn, 2)}} \\approx ${fmt(mu, 2)}.$$`,
        grading:
          'E: Inser att dragkraften är lika stor som friktionskraften vid konstant fart (+1 E).\nC: Beräknar normalkraften och friktionstalet korrekt utan enhet (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-mek-c-2',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_MEK,
    level: 'C',
    category: 'Standard',
    generate() {
      const fp = pick([600, 800]);
      const fb = 100 + fp / 4;
      const fa = 200 + fp - fb;
      return {
        id: uid('fy1b-mek-c-2'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_MEK,
        level: 'C',
        category: 'Standard',
        prompt: `En homogen planka med längden $4{,}0\\text{ m}$ och tyngden $200\\text{ N}$ vilar horisontellt på två stöd $A$ och $B$ vid plankans båda ändar. En person med tyngden $${fp}\\text{ N}$ står $1{,}0\\text{ m}$ från stöd $A$. Beräkna normalkrafterna $F_A$ och $F_B$ vid de båda stöden.`,
        shortAnswer: `$F_A = ${fa}\\text{ N}$, $F_B = ${fb}\\text{ N}$`,
        solution: `Momentjämvikt kring stöd $A$ ($\\sum M_{\\text{moturs}} = \\sum M_{\\text{medurs}}$):\n$$F_B \\cdot 4{,}0 = 200 \\cdot 2{,}0 + ${fp} \\cdot 1{,}0 = ${400 + fp} \\Rightarrow F_B = ${fb}\\text{ N}.$$\nKraftjämvikt i vertikal led ($F_A + F_B = 200 + ${fp}$) ger:\n$$F_A = ${200 + fp} - ${fb} = ${fa}\\text{ N}.$$`,
        grading:
          'E: Ställer upp en korrekt momentekvation kring ett av stöden (+1 E).\nC: Beräknar båda normalkrafterna korrekt (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-mek-a-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_MEK,
    level: 'A',
    category: 'Resonemang',
    generate() {
      return {
        id: uid('fy1b-mek-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_MEK,
        level: 'A',
        category: 'Resonemang',
        prompt: `En bok ligger stilla på ett horisontellt bord. På boken verkar jordens tyngdkraft $F_g$ nedåt och bordets normalkraft $F_N$ uppåt.\n\nEn elev påstår: *"Eftersom $F_g$ och $F_N$ är lika stora och motriktade utgör de kraft och motkraft enligt Newtons tredje lag."*\n\nUtred om eleven har rätt eller fel och ange vad som utgör den verkliga motkraften till både $F_g$ och $F_N$.`,
        shortAnswer:
          'Eleven har fel; kraft och motkraft verkar alltid på två olika kroppar.',
        solution: `Eleven har **fel**.\n- **Motivering:** Kraft och motkraft enligt Newtons tredje lag ($\\vec{F}_{A \\to B} = -\\vec{F}_{B \\to A}$) verkar alltid på **två olika föremål**, medan både $F_g$ och $F_N$ verkar på samma föremål (boken). Att de tar ut varandra beror på jämvikt (Newtons första/andra lag).\n- **Motkraften till $F_g$** (jordens dragningskraft på boken) är bokens lika stora gravitationskraft uppåt på jorden.\n- **Motkraften till $F_N$** (bordets tryckkraft uppåt på boken) är bokens lika stora tryckkraft nedåt på bordet.`,
        grading:
          'C: Förklarar att kraft och motkraft måste verka på olika kroppar (+1 C).\nA: Anger korrekt motkraft för både tyngdkraften och normalkraften (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Energi och energiresurser (2 mallar) ---
  {
    id: 'fy1b-ene-e-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ENE,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([120, 150, 180]);
      const h = pick([8.0, 10.0, 12.0]);
      const t = 15;
      const pIn = 2.0; // kW
      const eUseful = m * 9.82 * h;
      const eIn = pIn * 1000 * t;
      const eta = (eUseful / eIn) * 100;
      return {
        id: uid('fy1b-ene-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ENE,
        level: 'E',
        category: 'Standard',
        prompt: `En elmotor med den tillförda effekten $2{,}0\\text{ kW}$ lyfter en last med massan $${m}\\text{ kg}$ rakt upp med konstant fart till höjden $${fmt(h, 1)}\\text{ m}$ på tiden $${t}\\text{ s}$. Beräkna motorns verkningsgrad i procent ($g = 9{,}82\\text{ m/s}^2$).`,
        shortAnswer: `$\\eta \\approx ${fmt(eta, 1)}\\,\\%$`,
        solution: `Nyttig energi är ökningen av lägesenergi:\n$$E_{\\text{nyttig}} = mgh = ${m} \\cdot 9{,}82 \\cdot ${fmt(h, 1)} \\approx ${Math.round(eUseful)}\\text{ J}.$$\nTillförd energi under $${t}\\text{ s}$ är:\n$$E_{\\text{tillförd}} = P \\cdot t = 2000 \\cdot ${t} = ${eIn}\\text{ J}.$$\nVerkningsgraden blir:\n$$\\eta = \\dfrac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}} = \\dfrac{${Math.round(eUseful)}}{${eIn}} \\approx ${fmt(eta / 100, 3)} = ${fmt(eta, 1)}\\,\\%.$$`,
        grading:
          'E: Beräknar nyttig och tillförd energi korrekt (+1 E).\nE: Beräknar verkningsgraden i procent (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ene-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ENE,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const h1 = pick([24, 28, 32]);
      const h2 = pick([10, 12, 14]);
      const v = Math.sqrt(2 * 9.82 * (h1 - h2));
      return {
        id: uid('fy1b-ene-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ENE,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En berg-och-dalbanevagn startar från vila på höjden $${h1}\\text{ m}$ och rullar nedför backen och upp på nästa kulle som har höjden $${h2}\\text{ m}$. Bortse från friktion och luftmotstånd ($g = 9{,}82\\text{ m/s}^2$). Beräkna vagnens fart på toppen av kullen.`,
        shortAnswer: `$v \\approx ${fmt(v, 1)}\\text{ m/s}$`,
        solution: `Enligt energiprincipen är den mekaniska energin bevarad ($E_{p1} + E_{k1} = E_{p2} + E_{k2}$):\n$$mgh_1 + 0 = mgh_2 + \\dfrac{mv^2}{2}.$$\nMassan $m$ kan förkortas bort:\n$$v = \\sqrt{2g(h_1 - h_2)} = \\sqrt{2 \\cdot 9{,}82 \\cdot (${h1} - ${h2})} = \\sqrt{${fmt(2 * 9.82 * (h1 - h2), 2)}} \\approx ${fmt(v, 1)}\\text{ m/s}.$$`,
        grading:
          'E: Ställer upp energiprincipen för de två lägena (+1 E).\nC: Löser ut och beräknar farten v korrekt (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },

  // --- Termodynamik (3 mallar) ---
  {
    id: 'fy1b-ter-e-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_TER,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([0.8, 1.2, 1.5]);
      const t2 = pick([75, 85, 95]);
      const q = m * 4.18 * (t2 - 18);
      return {
        id: uid('fy1b-ter-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_TER,
        level: 'E',
        category: 'Standard',
        prompt: `Hur mycket värmeenergi krävs för att värma $${fmt(m, 1)}\\text{ kg}$ vatten från $18\\,^\\circ\\text{C}$ till $${t2}\\,^\\circ\\text{C}$? Vattnets specifika värmekapacitet är $c = 4{,}18\\text{ kJ}/(\\text{kg}\\cdot\\text{K})$.`,
        shortAnswer: `$Q \\approx ${fmt(q, 0)}\\text{ kJ}$`,
        solution: `Temperaturökningen är $\\Delta T = ${t2} - 18 = ${t2 - 18}\\text{ K}$.\nSambandet $Q = c m \\Delta T$ ger:\n$$Q = 4{,}18 \\cdot ${fmt(m, 1)} \\cdot ${t2 - 18} \\approx ${fmt(q, 1)}\\text{ kJ} \\approx ${fmt(q, 0)}\\text{ kJ}.$$`,
        grading:
          'E: Tillämpar sambandet Q = cmΔT korrekt (+1 E).\nE: Beräknar värmeenergin med rätt enhet (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ter-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_TER,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const mv = pick([0.25, 0.3, 0.4]);
      const tv = pick([40, 45, 50]);
      const mis = 0.05;
      const cv = 4.18;
      const ls = 334;
      const tFinal = (mv * cv * tv - mis * ls) / ((mv + mis) * cv);
      return {
        id: uid('fy1b-ter-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_TER,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En isbit med massan $50\\text{ g}$ och temperaturen $0{,}0\\,^\\circ\\text{C}$ läggs i en välisolerad termos med $${fmt(mv, 2)}\\text{ kg}$ vatten som har temperaturen $${tv}\\,^\\circ\\text{C}$. Beräkna blandningens sluttemperatur när all is har smält. ($c_{\\text{vatten}} = 4{,}18\\text{ kJ}/(\\text{kg}\\cdot\\text{K})$, $l_s = 334\\text{ kJ/kg}$)`,
        shortAnswer: `$t \\approx ${fmt(tFinal, 1)}\\,^\\circ\\text{C}$`,
        solution: `Avgiven värme från det varma vattnet är lika med upptagen värme för att smälta isen och värma smältvattnet till sluttemperaturen $t$:\n$$m_{\\text{is}} l_s + m_{\\text{is}} c_v (t - 0) = m_v c_v (${tv} - t)$$\n$$0{,}050 \\cdot 334 + 0{,}050 \\cdot 4{,}18 \\cdot t = ${fmt(mv, 2)} \\cdot 4{,}18 \\cdot (${tv} - t)$$\n$$16{,}70 + 0{,}209t = ${fmt(mv * cv * tv, 2)} - ${fmt(mv * cv, 3)}t \\Rightarrow t \\approx ${fmt(tFinal, 1)}\\,^\\circ\\text{C}.$$`,
        grading:
          'E: Tecknar energibalans med både smältvärme och uppvärmning (+1 E).\nC: Löser ekvationen och beräknar sluttemperaturen korrekt (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ter-a-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_TER,
    level: 'A',
    category: 'Förståelse',
    generate() {
      return {
        id: uid('fy1b-ter-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_TER,
        level: 'A',
        category: 'Förståelse',
        prompt: `En ideal gas i en sluten, oformbar behållare värms upp från $27\\,^\\circ\\text{C}$ till $327\\,^\\circ\\text{C}$. En elev beräknar kvoten $\\dfrac{327}{27} \\approx 12{,}1$ och drar slutsatsen att gastrycket blir drygt tolv gånger så stort.\n\nFörklara vad som är fel i elevens resonemang och bestäm hur trycket egentligen förändras.`,
        shortAnswer:
          'Trycket fördubblas (absolut temperatur i kelvin måste användas: 300 K till 600 K).',
        solution: `Elevens fel är att använda **Celsiusskalan** i stället för den **absoluta temperaturskalan (Kelvin)**.\nEnligt ideala gaslagen $pV = nRT$ är trycket vid konstant volym direkt proportionellt mot temperaturen i kelvin ($\\dfrac{p_1}{T_1} = \\dfrac{p_2}{T_2}$):\n- $T_1 = 27 + 273 = 300\\text{ K}$\n- $T_2 = 327 + 273 = 600\\text{ K}$\nEftersom $\\dfrac{T_2}{T_1} = \\dfrac{600}{300} = 2$ **fördubblas** trycket i behållaren.`,
        grading:
          'C: Identifierar att temperatur måste anges i kelvin (+1 C).\nA: Omvandlar båda temperaturerna korrekt och visar att trycket fördubblas (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Elektricitet och magnetism (3 mallar) ---
  {
    id: 'fy1b-el-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_EL,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { r1: 6, r2: 3, rTot: 2, u: 12, i: 6 },
        { r1: 12, r2: 4, rTot: 3, u: 12, i: 4 },
        { r1: 10, r2: 10, rTot: 5, u: 20, i: 4 },
      ]);
      return {
        id: uid('fy1b-el-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_EL,
        level: 'E',
        category: 'Standard',
        prompt: `Två resistorer med resistanserna $R_1 = ${cfg.r1}\\,\\Omega$ och $R_2 = ${cfg.r2}\\,\\Omega$ parallellkopplas och ansluts till en spänningskälla med spänningen $U = ${cfg.u}\\text{ V}$. Beräkna ersättningsresistansen $R_{\\text{ers}}$ samt huvudströmmen $I$ genom spänningskällan.`,
        shortAnswer: `$R_{\\text{ers}} = ${cfg.rTot}\\,\\Omega$, $I = ${cfg.i}\\text{ A}$`,
        solution: `För parallellkopplade resistorer gäller:\n$$\\dfrac{1}{R_{\\text{ers}}} = \\dfrac{1}{${cfg.r1}} + \\dfrac{1}{${cfg.r2}} = \\dfrac{1}{${cfg.rTot}} \\Rightarrow R_{\\text{ers}} = ${cfg.rTot}\\,\\Omega.$$\nOhms lag ger huvudströmmen:\n$$I = \\dfrac{U}{R_{\\text{ers}}} = \\dfrac{${cfg.u}\\text{ V}}{${cfg.rTot}\\,\\Omega} = ${cfg.i}\\text{ A}.$$`,
        grading:
          'E: Beräknar ersättningsresistansen vid parallellkoppling (+1 E).\nE: Beräknar huvudströmmen med Ohms lag (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-el-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_EL,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const ri = pick([0.4, 0.5, 0.8]);
      const rExt = pick([3.6, 4.5, 5.2]);
      const emf = 12.0;
      const current = emf / (rExt + ri);
      const uPole = emf - ri * current;
      return {
        id: uid('fy1b-el-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_EL,
        level: 'C',
        category: 'Problemlösning',
        prompt: `Ett batteri med den elektromotoriska spänningen $\\mathcal{E} = 12{,}0\\text{ V}$ och den inre resistansen $R_i = ${fmt(ri, 2)}\\,\\Omega$ ansluts till en yttre resistor med resistansen $R = ${fmt(rExt, 1)}\\,\\Omega$. Beräkna strömmen i kretsen samt batteriets polspänning $U$.`,
        shortAnswer: `$I \\approx ${fmt(current, 2)}\\text{ A}$, $U \\approx ${fmt(uPole, 2)}\\text{ V}$`,
        solution: `Totala resistansen i kretsen är $R_{\\text{tot}} = R + R_i = ${fmt(rExt, 1)} + ${fmt(ri, 2)} = ${fmt(rExt + ri, 2)}\\,\\Omega$.\nStrömmen blir:\n$$I = \\dfrac{\\mathcal{E}}{R + R_i} = \\dfrac{12{,}0}{${fmt(rExt + ri, 2)}} \\approx ${fmt(current, 2)}\\text{ A}.$$\nPolspänningen blir:\n$$U = \\mathcal{E} - R_i I = 12{,}0 - ${fmt(ri, 2)} \\cdot ${fmt(current, 2)} \\approx ${fmt(uPole, 2)}\\text{ V}.$$`,
        grading:
          'E: Beräknar strömmen genom den slutna kretsen (+1 E).\nC: Beräknar batteriets polspänning U = E - Ri·I korrekt (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-el-a-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_EL,
    level: 'A',
    category: 'Resonemang',
    generate() {
      return {
        id: uid('fy1b-el-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_EL,
        level: 'A',
        category: 'Resonemang',
        prompt: `Två identiska glödlampor med resistansen $R$ kopplas först **i serie** till ett idealt batteri med spänningen $U$. Därefter kopplas samma två glödlampor i stället **parallellt** till samma batteri.\n\nBestäm algebraiskt förhållandet $\\dfrac{P_{\\text{par}}}{P_{\\text{serie}}}$ mellan den sammanlagda utvecklade effekten i parallellkopplingen och i seriekopplingen.`,
        shortAnswer: `$\\dfrac{P_{\\text{par}}}{P_{\\text{serie}}} = 4$`,
        solution: `- **Seriekoppling:** Ersättningsresistansen är $R_{\\text{serie}} = R + R = 2R$, vilket ger effekten:\n$$P_{\\text{serie}} = \\dfrac{U^2}{R_{\\text{serie}}} = \\dfrac{U^2}{2R}.$$\n- **Parallellkoppling:** Varje lampa får full spänning $U$ (eller $R_{\\text{par}} = \\dfrac{R}{2}$), vilket ger totala effekten:\n$$P_{\\text{par}} = 2 \\cdot \\dfrac{U^2}{R} = \\dfrac{2U^2}{R}.$$\n- **Förhållande:**\n$$\\dfrac{P_{\\text{par}}}{P_{\\text{serie}}} = \\dfrac{2U^2 / R}{U^2 / (2R)} = 4.$$`,
        grading:
          'C: Tecknar korrekta algebraiska effektuttryck för ett av kopplingsfallen (+1 C).\nA: Genomför båda effektuttrycken och beräknar kvoten 4 korrekt (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Atom- och kärnfysik (2 mallar) ---
  {
    id: 'fy1b-atom-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_ATOM,
    level: 'E',
    category: 'Standard',
    generate() {
      const a0 = pick([640, 800, 960]);
      const halves = pick([2, 3, 4]);
      const days = halves * 8;
      const ans = a0 / Math.pow(2, halves);
      return {
        id: uid('fy1b-atom-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_ATOM,
        level: 'E',
        category: 'Standard',
        prompt: `Det radioaktiva preparatet jod-131 har halveringstiden $T_{1/2} = 8{,}0\\text{ dygn}$. Ett prov har från början aktiviteten $A_0 = ${a0}\\text{ Bq}$. Beräkna preparatets aktivitet efter $${days}\\text{ dygn}$.`,
        shortAnswer: `$A = ${ans}\\text{ Bq}$`,
        solution: `Antalet halveringstider är $\\dfrac{t}{T_{1/2}} = \\dfrac{${days}}{8{,}0} = ${halves}$.\nAktiviteten blir:\n$$A = A_0 \\cdot \\left(\\dfrac{1}{2}\\right)^${halves} = ${a0} \\cdot \\dfrac{1}{${Math.pow(2, halves)}} = ${ans}\\text{ Bq}.$$`,
        grading:
          'E: Bestämmer antalet halveringstider korrekt (+1 E).\nE: Beräknar den återstående aktiviteten med rätt enhet (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-atom-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ATOM,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      return {
        id: uid('fy1b-atom-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ATOM,
        level: 'C',
        category: 'Problemlösning',
        prompt: `Vid $\\alpha$-sönderfall av radiumkärnan $ {}^{226}_{88}\\text{Ra}$ bildas radongasen $ {}^{222}_{86}\\text{Rn}$ och en $\\alpha$-partikel ($ {}^4_2\\text{He}$).\n\nNuklidmassorna är:\n- $m({}^{226}_{88}\\text{Ra}) = 226{,}0254\\text{ u}$\n- $m({}^{222}_{86}\\text{Rn}) = 222{,}0176\\text{ u}$\n- $m({}^4_2\\text{He}) = 4{,}0026\\text{ u}$\n\nBeräkna den frigjorda energin i $\\text{MeV}$ vid ett sönderfall ($1\\text{ u} \\approx 931{,}5\\text{ MeV}/c^2$).`,
        shortAnswer: `$\\Delta E \\approx 4{,}84\\text{ MeV}$`,
        solution: `Massdefekten $\\Delta m$ vid reaktionen är:\n$$\\Delta m = m_{\\text{före}} - m_{\\text{efter}} = 226{,}0254 - (222{,}0176 + 4{,}0026) = 0{,}0052\\text{ u}.$$\nFrigjord energi blir:\n$$\\Delta E = \\Delta m \\cdot 931{,}5\\text{ MeV/u} = 0{,}0052 \\cdot 931{,}5 \\approx 4{,}84\\text{ MeV}.$$`,
        grading:
          'E: Beräknar massdefekten Δm korrekt (+1 E).\nC: Omvandlar massdefekten till energi i MeV (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },

  // --- Fysikens karaktär och arbetsmetoder (2 mallar) ---
  {
    id: 'fy1b-met-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_MET,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { vals: ['1,42', '1,45', '1,40', '1,46', '1,42'], mean: '1,43', err: '0,03' },
        { vals: ['2,10', '2,14', '2,06', '2,12', '2,08'], mean: '2,10', err: '0,04' },
      ]);
      return {
        id: uid('fy1b-met-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_MET,
        level: 'E',
        category: 'Standard',
        prompt: `Vid en laboration mäter en elev svängningstiden för en pendel fem gånger och får mätvärdena (i sekunder):\n$$${cfg.vals.join('\\text{ s}, \\; ')}\\text{ s}$$\nBeräkna mätseriens medelvärde $\\bar{t}$ samt den absoluta mätosäkerheten $\\Delta t = \\dfrac{t_{\\max} - t_{\\min}}{2}$.`,
        shortAnswer: `$\\bar{t} = ${cfg.mean}\\text{ s}$, $\\Delta t = ${cfg.err}\\text{ s}$`,
        solution: `- Medelvärdet är summan av mätvärdena delat med $5$: $\\bar{t} = ${cfg.mean}\\text{ s}$.\n- Absoluta mätosäkerheten beräknas ur största och minsta värdet: $\\Delta t = \\dfrac{${cfg.vals[1]} - ${cfg.vals[2]}}{2} = ${cfg.err}\\text{ s}$.`,
        grading:
          'E: Beräknar medelvärdet korrekt (+1 E).\nE: Beräknar den absoluta mätosäkerheten korrekt (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-met-c-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_MET,
    level: 'C',
    category: 'Resonemang',
    generate() {
      return {
        id: uid('fy1b-met-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_MET,
        level: 'C',
        category: 'Resonemang',
        prompt: `Visa med enhetsanalys i SI-grundenheter ($\\text{kg}$, $\\text{m}$, $\\text{s}$) att uttrycket $\\rho \\cdot g \\cdot h$ för vätsketryck har samma enhet som tryck $p = \\dfrac{F}{A}$, det vill säga pascal ($\\text{Pa}$).`,
        shortAnswer: `Båda uttrycken ger SI-enheten $\\text{kg}/(\\text{m}\\cdot\\text{s}^2) = \\text{Pa}$`,
        solution: `1) Enheten för tryck $p = \\dfrac{F}{A}$ (med $1\\text{ N} = 1\\text{ kg}\\cdot\\text{m}/\\text{s}^2$):\n$$[p] = \\dfrac{\\text{N}}{\\text{m}^2} = \\dfrac{\\text{kg}\\cdot\\text{m}/\\text{s}^2}{\\text{m}^2} = \\dfrac{\\text{kg}}{\\text{m}\\cdot\\text{s}^2}.$$\n2) Enheten för $\\rho \\cdot g \\cdot h$:\n$$[\\rho \\cdot g \\cdot h] = \\dfrac{\\text{kg}}{\\text{m}^3} \\cdot \\dfrac{\\text{m}}{\\text{s}^2} \\cdot \\text{m} = \\dfrac{\\text{kg}\\cdot\\text{m}^2}{\\text{m}^3\\cdot\\text{s}^2} = \\dfrac{\\text{kg}}{\\text{m}\\cdot\\text{s}^2}.$$\nEftersom båda uttrycken förenklas till samma SI-grundenheter stämmer enheten.`,
        grading:
          'E: Uttrycker newton eller pascal i SI-grundenheter (+1 E).\nC: Genomför fullständig enhetsförkortning för ρ·g·h och visar likheten (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },

  // =========================================================================
  // FYSIK 2 (16 mallar)
  // =========================================================================

  // --- Rörelse och krafter i två dimensioner (4 mallar) ---
  {
    id: 'fy2-mek-e-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_MEK,
    level: 'E',
    category: 'Standard',
    generate() {
      const h = pick([1.25, 1.8, 2.45]);
      const v0 = pick([3.0, 4.0, 5.0]);
      const t = Math.sqrt((2 * h) / 9.82);
      const x = v0 * t;
      return {
        id: uid('fy2-mek-e-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_MEK,
        level: 'E',
        category: 'Standard',
        prompt: `En kula rullar ut horisontellt från kanten av ett bord med höjden $${fmt(h, 2)}\\text{ m}$ och utgångsfarten $v_0 = ${fmt(v0, 1)}\\text{ m/s}$. Bortse från luftmotståndet ($g = 9{,}82\\text{ m/s}^2$). Beräkna hur långt horisontellt från bordskanten kulan träffar golvet.`,
        shortAnswer: `$x \\approx ${fmt(x, 2)}\\text{ m}$`,
        solution: `Vertikal rörelse ger falltiden ($v_{0y} = 0$):\n$$h = \\dfrac{gt^2}{2} \\Rightarrow t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2 \\cdot ${fmt(h, 2)}}{9{,}82}} \\approx ${fmt(t, 3)}\\text{ s}.$$\nHorisontell rörelse sker med konstant hastighet $v_{0x} = v_0$:\n$$x = v_0 \\cdot t = ${fmt(v0, 1)} \\cdot ${fmt(t, 3)} \\approx ${fmt(x, 2)}\\text{ m}.$$`,
        grading:
          'E: Beräknar falltiden ur den vertikala rörelsen (+1 E).\nE: Beräknar kastvidden horisontellt korrekt (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-mek-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_MEK,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const m = pick([1200, 1400, 1500]);
      const vKmh = pick([54, 72, 90]);
      const v = vKmh / 3.6;
      const r = pick([60, 80, 100]);
      const fc = (m * v * v) / r;
      const muMin = (v * v) / (r * 9.82);
      return {
        id: uid('fy2-mek-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_MEK,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En bil med massan $${m}\\text{ kg}$ kör med farten $${vKmh}\\text{ km/h}$ i en plan, odoserad kurva med krökningsradien $${r}\\text{ m}$. Beräkna den centripetalkraft som krävs samt det minsta friktionstal $\\mu$ mellan däck och vägbana för att bilen inte ska sladda ($g = 9{,}82\\text{ m/s}^2$).`,
        shortAnswer: `$F_c = ${Math.round(fc)}\\text{ N}$, $\\mu_{\\min} \\approx ${fmt(muMin, 2)}$`,
        solution: `Omvandla farten till SI-enhet: $v = \\dfrac{${vKmh}}{3{,}6} = ${v}\\text{ m/s}$.\nCentripetalkraften som krävs är:\n$$F_c = \\dfrac{mv^2}{r} = \\dfrac{${m} \\cdot ${v}^2}{${r}} = ${Math.round(fc)}\\text{ N}.$$\nCentripetalkraften utgörs av friktionskraften $F_f \\le \\mu F_N = \\mu mg$:\n$$\\mu_{\\min} = \\dfrac{v^2}{rg} = \\dfrac{${v}^2}{${r} \\cdot 9{,}82} \\approx ${fmt(muMin, 2)}.$$`,
        grading:
          'E: Omvandlar hastigheten till m/s och beräknar centripetalkraften (+1 E).\nC: Kopplar centripetalkraften till maximal friktionskraft och beräknar μ (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-mek-c-2',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_MEK,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const u = pick([120, 160, 200]);
      const d = 0.02;
      const len = 0.06;
      const v0 = 2.0e7;
      const eField = u / d;
      const a = (1.602e-19 * eField) / 9.11e-31;
      const t = len / v0;
      const yMm = 0.5 * a * t * t * 1000;
      return {
        id: uid('fy2-mek-c-2'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_MEK,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En elektron kommer in horisontellt med farten $v_0 = 2{,}0 \\cdot 10^7\\text{ m/s}$ mitt emellan två horisontella avböjningsplattor med längden $6{,}0\\text{ cm}$ och plattavståndet $2{,}0\\text{ cm}$. Spänningen mellan plattorna är $U = ${u}\\text{ V}$ med den övre plattan positivt laddad.\n\nBeräkna elektronens vertikala avböjning $y$ när den lämnar plattorna. Bortse från tyngdkraften. ($m_e = 9{,}11 \\cdot 10^{-31}\\text{ kg}$, $e = 1{,}602 \\cdot 10^{-19}\\text{ C}$)`,
        shortAnswer: `$y \\approx ${fmt(yMm, 1)}\\text{ mm}$`,
        solution: `Den elektriska fältstyrkan mellan plattorna är $E = \\dfrac{U}{d} = \\dfrac{${u}}{0{,}020} = ${eField}\\text{ V/m}$.\nElektronen påverkas av en konstant uppåtriktad kraft $F = eE$, vilket ger accelerationen:\n$$a = \\dfrac{eE}{m_e} = \\dfrac{1{,}602 \\cdot 10^{-19} \\cdot ${eField}}{9{,}11 \\cdot 10^{-31}} \\approx ${fmt(a / 1e15, 2)} \\cdot 10^{15}\\text{ m/s}^2.$$\nPassagetiden ges av den horisontella rörelsen: $t = \\dfrac{L}{v_0} = \\dfrac{0{,}060}{2{,}0 \\cdot 10^7} = 3{,}0 \\cdot 10^{-9}\\text{ s}$.\nVertikal avböjning blir:\n$$y = \\dfrac{at^2}{2} = \\dfrac{${fmt(a / 1e15, 2)} \\cdot 10^{15} \\cdot (3{,}0 \\cdot 10^{-9})^2}{2} \\approx ${fmt(yMm, 1)}\\text{ mm}.$$`,
        grading:
          'E: Beräknar fältstyrkan E och elektronens acceleration a (+1 E).\nC: Kopplar passagetiden ur horisontell rörelse till vertikal avböjning y (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-mek-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_MEK,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const hKm = pick([400, 600, 800]);
      const r = 6.37e6 + hKm * 1000;
      const gConst = 6.67e-11;
      const mEarth = 5.97e24;
      const v = Math.sqrt((gConst * mEarth) / r);
      const tMin = (2 * Math.PI * r) / v / 60;
      return {
        id: uid('fy2-mek-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_MEK,
        level: 'A',
        category: 'Problemlösning',
        prompt: `En satellit kretsar i en cirkulär bana kring jorden på höjden $${hKm}\\text{ km}$ över jordytan. Jordens radie är $R_J = 6{,}37 \\cdot 10^6\\text{ m}$ och dess massa är $M_J = 5{,}97 \\cdot 10^{24}\\text{ kg}$.\n\na) Härled ett uttryck för satellitens banfart $v$ uttryckt i $G$, $M_J$ och banradien $r$.\nb) Beräkna satellitens omloppstid i minuter ($G = 6{,}67 \\cdot 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$).`,
        shortAnswer: `a) $v = \\sqrt{\\dfrac{GM_J}{r}}$  b) $T \\approx ${Math.round(tMin)}\\text{ min}$`,
        solution: `a) Gravitationskraften fungerar som centripetalkraft ($F_g = F_c$):\n$$G\\dfrac{M_J m}{r^2} = \\dfrac{mv^2}{r} \\Rightarrow v = \\sqrt{\\dfrac{GM_J}{r}}.$$\nb) Banradien är $r = 6{,}37 \\cdot 10^6 + ${hKm} \\cdot 10^3 = ${fmt(r / 1e6, 2)} \\cdot 10^6\\text{ m}$.\nBanfarten blir $v = \\sqrt{\\dfrac{6{,}67 \\cdot 10^{-11} \\cdot 5{,}97 \\cdot 10^{24}}{${fmt(r / 1e6, 2)} \\cdot 10^6}} \\approx ${Math.round(v)}\\text{ m/s}$.\nOmloppstiden blir:\n$$T = \\dfrac{2\\pi r}{v} \\approx ${Math.round(tMin * 60)}\\text{ s} \\approx ${Math.round(tMin)}\\text{ min}.$$`,
        grading:
          'C: Sätter gravitationskraft lika med centripetalkraft och härleder banfarten (+1 C).\nA: Tar hänsyn till jordradien i banradien r och beräknar omloppstiden korrekt (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Svängningar och vågor (3 mallar) ---
  {
    id: 'fy2-vag-e-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_VAG,
    level: 'E',
    category: 'Förståelse',
    generate() {
      const t0 = pick([1.2, 1.5, 1.8]);
      return {
        id: uid('fy2-vag-e-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_VAG,
        level: 'E',
        category: 'Förståelse',
        prompt: `En vikt hänger i en ideal spiralfjäder och utför en harmonisk svängning med svängningstiden $T_0 = ${fmt(t0, 1)}\\text{ s}$. Hur stor blir svängningstiden om man i stället hänger en vikt med **fyra gånger** så stor massa i samma fjäder? Motivera med formel.`,
        shortAnswer: `$T = ${fmt(2 * t0, 1)}\\text{ s}$`,
        solution: `Svängningstiden för en fjäderpendel ges av $T = 2\\pi\\sqrt{\\dfrac{m}{k}}$.\nOm massan ersätts med $4m$ fås:\n$$T = 2\\pi\\sqrt{\\dfrac{4m}{k}} = 2 \\cdot 2\\pi\\sqrt{\\dfrac{m}{k}} = 2 T_0 = 2 \\cdot ${fmt(t0, 1)} = ${fmt(2 * t0, 1)}\\text{ s}.$$`,
        grading:
          'E: Använder formeln för fjäderpendelns svängningstid (+1 E).\nE: Visar att svängningstiden fördubblas (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-vag-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_VAG,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const lambdaNm = pick([532, 589, 633]);
      const d = 2.0e-6;
      const lambda = lambdaNm * 1e-9;
      const alpha1 = (Math.asin(lambda / d) * 180) / Math.PI;
      const kMax = Math.floor(d / lambda);
      return {
        id: uid('fy2-vag-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_VAG,
        level: 'C',
        category: 'Problemlösning',
        prompt: `Monokromatiskt laserljus med våglängden $${lambdaNm}\\text{ nm}$ infaller vinkelrätt mot ett optiskt gitter som har $500\\text{ spalter/mm}$. Beräkna avböjningsvinkeln $\\alpha_1$ för första ordningens ljusmaximum samt hur många ljusmaxima som totalt kan observeras på en halvcirkelformad skärm bakom gittret.`,
        shortAnswer: `$\\alpha_1 \\approx ${fmt(alpha1, 1)}^\\circ$, totalt $${2 * kMax + 1}$ ljusmaxima`,
        solution: `Gitterkonstanten är $d = \\dfrac{10^{-3}\\text{ m}}{500} = 2{,}00 \\cdot 10^{-6}\\text{ m}$.\nGitterekvationen $d\\sin\\alpha_k = k\\lambda$ ger för $k = 1$:\n$$\\sin\\alpha_1 = \\dfrac{${lambdaNm} \\cdot 10^{-9}}{2{,}00 \\cdot 10^{-6}} = ${fmt(lambda / d, 4)} \\Rightarrow \\alpha_1 \\approx ${fmt(alpha1, 1)}^\\circ.$$\nHögsta ordningstalet uppfyller $k < \\dfrac{d}{\\lambda} = ${fmt(d / lambda, 2)} \\Rightarrow k_{\\max} = ${kMax}$.\nTotalt antal maxima (inklusive centralmax $k=0$) blir $2 \\cdot ${kMax} + 1 = ${2 * kMax + 1}$ st.`,
        grading:
          'E: Beräknar gitterkonstanten d och avböjningsvinkeln α1 (+1 E).\nC: Bestämmer k_max och totalt antal maxima inklusive centralmaximum (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-vag-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_VAG,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const fTension = pick([75, 85, 95]);
      const len = 0.65;
      const mass = 0.0032;
      const v = Math.sqrt(fTension / (mass / len));
      const f1 = v / (2 * len);
      const f3 = 3 * f1;
      return {
        id: uid('fy2-vag-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_VAG,
        level: 'A',
        category: 'Problemlösning',
        prompt: `En gitarrsträng med längden $0{,}65\\text{ m}$ och massan $3{,}2\\text{ g}$ spänns med kraften $${fTension}\\text{ N}$. Utbredningshastigheten för en transversell våg på strängen ges av $v = \\sqrt{\\dfrac{F}{\\mu}}$, där $\\mu = \\dfrac{m}{L}$ är strängens linjära densitet.\n\nBeräkna strängens grundtonsfrekvens $f_1$ samt frekvensen för den andra övertonen.`,
        shortAnswer: `$f_1 \\approx ${Math.round(f1)}\\text{ Hz}$, andra övertonen $\\approx ${Math.round(f3)}\\text{ Hz}$`,
        solution: `Linjära densiteten är $\\mu = \\dfrac{3{,}2 \\cdot 10^{-3}\\text{ kg}}{0{,}65\\text{ m}} \\approx 4{,}923 \\cdot 10^{-3}\\text{ kg/m}$.\nVåghastigheten blir:\n$$v = \\sqrt{\\dfrac{${fTension}}{4{,}923 \\cdot 10^{-3}}} \\approx ${fmt(v, 1)}\\text{ m/s}.$$\nFör grundtonen gäller $L = \\dfrac{\\lambda_1}{2} \\Rightarrow \\lambda_1 = 2L = 1{,}30\\text{ m}$, vilket ger:\n$$f_1 = \\dfrac{v}{\\lambda_1} = \\dfrac{${fmt(v, 1)}}{1{,}30} \\approx ${Math.round(f1)}\\text{ Hz}.$$\nAndra övertonen motsvarar tredje deltonen ($n = 3$): $f_3 = 3 f_1 \\approx ${Math.round(f3)}\\text{ Hz}$.`,
        grading:
          'C: Beräknar våghastigheten v och grundtonsfrekvensen f1 korrekt (+1 C).\nA: Identifierar att andra övertonen motsvarar n = 3 och beräknar f3 (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Elektromagnetism och induktion (3 mallar) ---
  {
    id: 'fy2-elm-e-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_ELM,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { n1: 800, u2: 11.5, n2: 40, i2: 2.0, i1: '0,10' },
        { n1: 1000, u2: 23, n2: 100, i2: 1.5, i1: '0,15' },
      ]);
      return {
        id: uid('fy2-elm-e-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_ELM,
        level: 'E',
        category: 'Standard',
        prompt: `En ideal transformator ansluts till växelspänningen $U_1 = 230\\text{ V}$ och ska ge sekundärspänningen $U_2 = ${String(cfg.u2).replace('.', ',')}\\text{ V}$. Primärspolen har $N_1 = ${cfg.n1}\\text{ varv}$. Beräkna antalet varv $N_2$ i sekundärspolen samt strömmen $I_1$ i primärspolen om sekundärkretsen belastas med strömmen $I_2 = ${fmt(cfg.i2, 1)}\\text{ A}$.`,
        shortAnswer: `$N_2 = ${cfg.n2}\\text{ varv}$, $I_1 = ${cfg.i1}\\text{ A}$`,
        solution: `Transformatorformeln $\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}$ ger:\n- $N_2 = N_1 \\cdot \\dfrac{U_2}{U_1} = ${cfg.n1} \\cdot \\dfrac{${String(cfg.u2).replace('.', ',')}}{230} = ${cfg.n2}\\text{ varv}$.\n- $I_1 = I_2 \\cdot \\dfrac{U_2}{U_1} = ${fmt(cfg.i2, 1)} \\cdot \\dfrac{${String(cfg.u2).replace('.', ',')}}{230} = ${cfg.i1}\\text{ A}$.`,
        grading:
          'E: Beräknar antalet varv N2 korrekt (+1 E).\nE: Beräknar primärströmmen I1 korrekt (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-elm-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_ELM,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const v = pick([2.4, 3.2, 4.0]);
      const b = 0.45;
      const l = 0.25;
      const r = 3.0;
      const emf = b * l * v;
      const current = emf / r;
      const force = b * current * l;
      return {
        id: uid('fy2-elm-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_ELM,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En $0{,}25\\text{ m}$ lång metallstav glider friktionsfritt med den konstanta farten $${fmt(v, 1)}\\text{ m/s}$ vinkelrätt över ett homogent magnetfält med flödestätheten $B = 0{,}45\\text{ T}$ på två parallella ledande skenor som är slutna över en resistor $R = 3{,}0\\,\\Omega$. Beräkna den inducerade spänningen samt hur stor dragkraft som krävs för att hålla staven i likformig rörelse.`,
        shortAnswer: `$e \\approx ${fmt(emf, 2)}\\text{ V}$, $F \\approx ${fmt(force * 1000, 1)}\\text{ mN}$`,
        solution: `Den inducerade spänningen i staven är:\n$$e = B l v = 0{,}45 \\cdot 0{,}25 \\cdot ${fmt(v, 1)} = ${fmt(emf, 3)}\\text{ V}.$$\nInducerad ström i kretsen blir $I = \\dfrac{e}{R} = \\dfrac{${fmt(emf, 3)}}{3{,}0} = ${fmt(current, 4)}\\text{ A}$.\nEnligt Lenz lag bromsar magnetfältet staven med kraften $F = B I l$, så dragkraften måste vara lika stor:\n$$F = 0{,}45 \\cdot ${fmt(current, 4)} \\cdot 0{,}25 \\approx ${fmt(force, 4)}\\text{ N} \\approx ${fmt(force * 1000, 1)}\\text{ mN}.$$`,
        grading:
          'E: Beräknar den inducerade spänningen e = Blv (+1 E).\nC: Beräknar den inducerade strömmen och den nödvändiga dragkraften F = BIl (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-elm-a-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_ELM,
    level: 'A',
    category: 'Resonemang',
    generate() {
      return {
        id: uid('fy2-elm-a-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_ELM,
        level: 'A',
        category: 'Resonemang',
        prompt: `En sluten kopparring släpps och faller horisontellt rakt ned mot nordpolen på en kraftig stavmagnet som står upprätt på ett bord.\n\nRedogör med hjälp av Faradays induktionslag och Lenz lag för:\na) varför en elektrisk ström induceras i ringen och vilken riktning strömmen har sett uppifrån,\nb) hur ringens acceleration under fallet förhåller sig till tyngdaccelerationen $g$.`,
        shortAnswer:
          'a) Moturs ström (sett uppifrån) som motverkar flödesökningen  b) Accelerationen är mindre än g.',
        solution: `a) När ringen närmar sig magnetens nordpol ökar det uppåtriktade magnetiska flödet $\\Phi$ genom ringens area. Enligt Faradays induktionslag ($e = -\\dfrac{\\Delta\\Phi}{\\Delta t}$) induceras en spänning och därmed en ström i den slutna kopparringen. Enligt **Lenz lag** motverkar den inducerade strömmen orsaken till sin uppkomst (flödesökningen) genom att skapa ett eget magnetfält riktat nedåt (en nordpol på ringens undersida). Enligt högerhandsregeln går strömmen därför **moturs** sett uppifrån.\nb) Eftersom ringens undersida blir en magnetisk nordpol repelleras ringen uppåt av stavmagnetens nordpol. Kraftresultanten nedåt blir $F_{\\text{res}} = mg - F_{\\text{mag}} < mg$, vilket innebär att ringens acceleration är **mindre än $g$**.`,
        grading:
          'C: Förklarar flödesförändringen och använder Lenz lag för att ange strömriktningen moturs (+1 C).\nA: Motiverar repulsionskraften och drar korrekt slutsats om att accelerationen blir mindre än g (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Kvantfysik och relativitet (3 mallar) ---
  {
    id: 'fy2-kva-e-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_KVA,
    level: 'E',
    category: 'Standard',
    generate() {
      const wu = pick([2.1, 2.3, 2.5]);
      const ef = pick([3.8, 4.1, 4.5]);
      const ek = ef - wu;
      return {
        id: uid('fy2-kva-e-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_KVA,
        level: 'E',
        category: 'Standard',
        prompt: `En metallyta med utträdesarbetet $W_u = ${fmt(wu, 1)}\\text{ eV}$ belyses med monokromatiskt ljus vars fotoner har energin $E_{\\text{foton}} = ${fmt(ef, 1)}\\text{ eV}$. Beräkna de utlösta fotoelektronernas maximala kinetiska energi i elektronvolt ($\\text{eV}$).`,
        shortAnswer: `$E_{k,\\max} = ${fmt(ek, 1)}\\text{ eV}$`,
        solution: `Einsteins fotoelektriska ekvation $E_{\\text{foton}} = W_u + E_{k,\\max}$ ger:\n$$E_{k,\\max} = E_{\\text{foton}} - W_u = ${fmt(ef, 1)}\\text{ eV} - ${fmt(wu, 1)}\\text{ eV} = ${fmt(ek, 1)}\\text{ eV}.$$`,
        grading:
          'E: Ställer upp sambandet för fotoelektrisk effekt (+1 E).\nE: Beräknar maximal kinetisk energi i eV (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kva-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KVA,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const u = pick([150, 250, 400]);
      const me = 9.11e-31;
      const eCharge = 1.602e-19;
      const h = 6.63e-34;
      const p = Math.sqrt(2 * me * eCharge * u);
      const lambdaPm = (h / p) * 1e12;
      return {
        id: uid('fy2-kva-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KVA,
        level: 'C',
        category: 'Problemlösning',
        prompt: `I ett elektrondiffraktionsexperiment accelereras elektroner från vila genom spänningen $U = ${u}\\text{ V}$. Beräkna elektronernas de Broglie-våglängd. ($m_e = 9{,}11 \\cdot 10^{-31}\\text{ kg}$, $e = 1{,}602 \\cdot 10^{-19}\\text{ C}$, $h = 6{,}63 \\cdot 10^{-34}\\text{ J}\\cdot\\text{s}$)`,
        shortAnswer: `$\\lambda \\approx ${fmt(lambdaPm, 0)}\\text{ pm}$`,
        solution: `Elektronens rörelseenergi efter accelerationen är $E_k = eU = \\dfrac{p^2}{2m_e}$, vilket ger rörelsemängden:\n$$p = \\sqrt{2 m_e e U} = \\sqrt{2 \\cdot 9{,}11 \\cdot 10^{-31} \\cdot 1{,}602 \\cdot 10^{-19} \\cdot ${u}} \\approx ${fmt(p * 1e24, 2)} \\cdot 10^{-24}\\text{ kg}\\cdot\\text{m/s}.$$\nde Broglie-våglängden blir:\n$$\\lambda = \\dfrac{h}{p} = \\dfrac{6{,}63 \\cdot 10^{-34}}{${fmt(p * 1e24, 2)} \\cdot 10^{-24}} \\approx ${fmt(lambdaPm, 1)} \\cdot 10^{-12}\\text{ m} \\approx ${fmt(lambdaPm, 0)}\\text{ pm}.$$`,
        grading:
          'E: Beräknar elektronens fart eller rörelsemängd ur accelerationsspänningen (+1 E).\nC: Beräknar de Broglie-våglängden korrekt (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kva-a-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_KVA,
    level: 'A',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { vText: '0{,}80c', v2: '0{,}64', root: '0{,}60', gammaFrac: '\\dfrac{5}{3}', t0: 6, tEarth: 10 },
        { vText: '0{,}60c', v2: '0{,}36', root: '0{,}80', gammaFrac: '\\dfrac{5}{4}', t0: 8, tEarth: 10 },
      ]);
      return {
        id: uid('fy2-kva-a-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_KVA,
        level: 'A',
        category: 'Standard',
        prompt: `En rymdfarkost färdas med den konstanta farten $v = ${cfg.vText}$ relativt jorden. Enligt en klocka ombord på farkosten tar resan mellan två rymdstationer $\\Delta t_0 = ${cfg.t0}{,}0\\text{ år}$. Beräkna lorentzfaktorn $\\gamma$ exakt samt hur lång tid resan tar mätt från jordens referenssystem.`,
        shortAnswer: `$\\gamma = ${cfg.gammaFrac}$, $\\Delta t = ${cfg.tEarth}\\text{ år}$`,
        solution: `Lorentzfaktorn beräknas exakt:\n$$\\gamma = \\dfrac{1}{\\sqrt{1 - \\dfrac{v^2}{c^2}}} = \\dfrac{1}{\\sqrt{1 - ${cfg.v2}}} = \\dfrac{1}{${cfg.root}} = ${cfg.gammaFrac}.$$\nEgentiden $\\Delta t_0 = ${cfg.t0}{,}0\\text{ år}$ mäts ombord på farkosten. Sett från jorden uppstår tidsdilatation:\n$$\\Delta t = \\gamma \\Delta t_0 = ${cfg.gammaFrac} \\cdot ${cfg.t0}{,}0 = ${cfg.tEarth}\\text{ år}.$$`,
        grading:
          'C: Beräknar lorentzfaktorn exakt utan räknare (+1 C).\nA: Identifierar egentiden korrekt och beräknar tiden i jordens referenssystem (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- Astrofysik och kosmologi (3 mallar) ---
  {
    id: 'fy2-ast-e-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_AST,
    level: 'E',
    category: 'Standard',
    generate() {
      const lambdaNm = pick([420, 500, 620]);
      const temp = 2.898e-3 / (lambdaNm * 1e-9);
      return {
        id: uid('fy2-ast-e-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_AST,
        level: 'E',
        category: 'Standard',
        prompt: `Spektralfördelningen från en stjärna har sitt strålningsmaximum vid våglängden $\\lambda_{\\max} = ${lambdaNm}\\text{ nm}$. Beräkna stjärnans yttemperatur med Wiens förskjutningslag ($\\lambda_{\\max} \\cdot T = 2{,}898 \\cdot 10^{-3}\\text{ m}\\cdot\\text{K}$).`,
        shortAnswer: `$T \\approx ${Math.round(temp)}\\text{ K}$`,
        solution: `Wiens förskjutningslag ger:\n$$T = \\dfrac{2{,}898 \\cdot 10^{-3}\\text{ m}\\cdot\\text{K}}{${lambdaNm} \\cdot 10^{-9}\\text{ m}} \\approx ${Math.round(temp)}\\text{ K}.$$`,
        grading:
          'E: Omvandlar våglängden till meter (+1 E).\nE: Beräknar yttemperaturen korrekt med Wiens förskjutningslag (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-ast-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_AST,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const temp = pick([5800, 6500, 7200]);
      const r = 1.4e9;
      const sigma = 5.67e-8;
      const power = 4 * Math.PI * r * r * sigma * Math.pow(temp, 4);
      const exp = Math.floor(Math.log10(power));
      const mantissa = power / Math.pow(10, exp);
      return {
        id: uid('fy2-ast-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_AST,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En stjärna har radien $R = 1{,}4 \\cdot 10^9\\text{ m}$ och yttemperaturen $T = ${temp}\\text{ K}$. Beräkna stjärnans totala utstrålade effekt (luminositet) $P$ med Stefan-Boltzmanns lag ($\\sigma = 5{,}67 \\cdot 10^{-8}\\text{ W}/(\\text{m}^2\\cdot\\text{K}^4)$).`,
        shortAnswer: `$P \\approx ${fmt(mantissa, 2)} \\cdot 10^{${exp}}\\text{ W}$`,
        solution: `Stjärnans begränsningsarea är $A = 4\\pi R^2$. Stefan-Boltzmanns lag ger luminositeten:\n$$P = 4\\pi R^2 \\sigma T^4 = 4\\pi \\cdot (1{,}4 \\cdot 10^9)^2 \\cdot 5{,}67 \\cdot 10^{-8} \\cdot ${temp}^4 \\approx ${fmt(mantissa, 2)} \\cdot 10^{${exp}}\\text{ W}.$$`,
        grading:
          'E: Ställer upp uttrycket för stjärnans area och Stefan-Boltzmanns lag (+1 E).\nC: Beräknar den utstrålade effekten korrekt med rätt enhet (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-ast-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_AST,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const obsNm = pick([689.1, 695.4, 702.2]);
      const labNm = 656.3;
      const z = (obsNm - labNm) / labNm;
      const vKmS = z * 3.0e5;
      const dMpc = vKmS / 70;
      return {
        id: uid('fy2-ast-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_AST,
        level: 'A',
        category: 'Problemlösning',
        prompt: `I spektrumet från en avlägsen galax observeras vätets $H_\\alpha$-linje vid våglängden $\\lambda = ${fmt(obsNm, 1)}\\text{ nm}$, medan samma spektrallinje uppmätt i laboratorium har våglängden $\\lambda_0 = 656{,}3\\text{ nm}$.\n\nBeräkna galaxens rödförskjutning $z$, dess flykthastighet $v$ samt avståndet $d$ till galaxen i megaparsec ($\\text{Mpc}$) med Hubbles lag ($H_0 = 70\\text{ km}/(\\text{s}\\cdot\\text{Mpc})$, $c = 3{,}00 \\cdot 10^8\\text{ m/s}$).`,
        shortAnswer: `$z \\approx ${fmt(z, 3)}$, $v \\approx ${Math.round(vKmS)}\\text{ km/s}$, $d \\approx ${Math.round(dMpc)}\\text{ Mpc}$`,
        solution: `1) **Rödförskjutning:**\n$$z = \\dfrac{\\lambda - \\lambda_0}{\\lambda_0} = \\dfrac{${fmt(obsNm, 1)} - 656{,}3}{656{,}3} \\approx ${fmt(z, 4)}.$$\n2) **Flykthastighet ($v \\ll c$):**\n$$v \\approx z \\cdot c = ${fmt(z, 4)} \\cdot 3{,}00 \\cdot 10^5\\text{ km/s} \\approx ${Math.round(vKmS)}\\text{ km/s}.$$\n3) **Avstånd enligt Hubbles lag ($v = H_0 d$):**\n$$d = \\dfrac{v}{H_0} = \\dfrac{${Math.round(vKmS)}\\text{ km/s}}{70\\text{ km}/(\\text{s}\\cdot\\text{Mpc})} \\approx ${Math.round(dMpc)}\\text{ Mpc}.$$`,
        grading:
          'E: Beräknar rödförskjutningen z korrekt (+1 E).\nC: Bestämmer galaxens flykthastighet v (+1 C).\nA: Tillämpar Hubbles lag med konsekventa enheter och beräknar avståndet i Mpc (+1 A).',
        points: { e: 1, c: 1, a: 1 },
        source: 'builtin',
      };
    },
  },
];

export function getBuiltinTemplateCountForCourse(course: CourseName): number {
  return TASK_TEMPLATES.filter((t) => t.course === course).length;
}

export function generatePracticeTasks(options: {
  count: number;
  part: ExamPart | 'Alla';
  topic: TopicArea | 'Alla';
  level: GradeLevel | 'Alla';
  sharedTasks: MathTask[];
  sourceFilter: 'all' | 'shared' | 'builtin';
  calculatorAllowed?: boolean;
  course?: CourseName;
}): MathTask[] {
  const {
    count,
    part,
    topic,
    level,
    sharedTasks,
    sourceFilter,
    calculatorAllowed,
    course,
  } = options;

  const targetCourse: CourseName =
    course ?? sharedTasks[0]?.course ?? DEFAULT_COURSE;

  const filteredShared =
    sourceFilter === 'builtin'
      ? []
      : sharedTasks.filter(
          (t) =>
            (part === 'Alla' || t.part === part) &&
            (topic === 'Alla' || t.topic === topic) &&
            (level === 'Alla' || t.level === level) &&
            (typeof calculatorAllowed !== 'boolean' ||
              isCalculatorAllowed(t) === calculatorAllowed)
        );

  const filteredTemplates =
    sourceFilter === 'shared'
      ? []
      : TASK_TEMPLATES.filter(
          (t) =>
            t.course === targetCourse &&
            (part === 'Alla' || t.part === part) &&
            (topic === 'Alla' || t.topic === topic) &&
            (level === 'Alla' || t.level === level) &&
            (typeof calculatorAllowed !== 'boolean' ||
              isCalculatorAllowed({ course: t.course, part: t.part } as MathTask) ===
                calculatorAllowed)
        );

  const result: MathTask[] = [];
  const shuffledShared = [...filteredShared].sort(() => Math.random() - 0.5);

  const sharedToTake =
    sourceFilter === 'shared'
      ? shuffledShared.slice(0, count)
      : shuffledShared.slice(
          0,
          Math.min(shuffledShared.length, Math.ceil(count / 2))
        );

  result.push(...sharedToTake);

  while (result.length < count && filteredTemplates.length > 0) {
    const tpl = pick(filteredTemplates);
    const generated = tpl.generate();
    result.push({
      ...generated,
      course: targetCourse,
      calculatorAllowed: isCalculatorAllowed(generated),
    });
  }

  return result.slice(0, count);
}