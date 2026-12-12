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
  COURSE_CATALOG[0]?.id ?? ('Fysik nivå 1b' as CourseName);
const COURSE_FY2: CourseName =
  COURSE_CATALOG[1]?.id ?? ('Fysik nivå 2' as CourseName);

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

const T1_ROR = resolveCourseTopic(0, 'rörelse', 'Rörelse och krafter');
const T1_ENE = resolveCourseTopic(0, 'energi', 'Energi och arbete');
const T1_TER = resolveCourseTopic(0, 'termodynamik', 'Termodynamik');
const T1_EL = resolveCourseTopic(0, 'ellära', 'Ellära och likströmskretsar');
const T1_KARN = resolveCourseTopic(0, 'kärnfysik', 'Kärnfysik och strålning');
const T1_KLIM = resolveCourseTopic(0, 'klimat', 'Klimat och vetenskaplig metod');

const T2_KAST = resolveCourseTopic(
  1,
  'kaströrelse',
  'Kaströrelse och centralrörelse'
);
const T2_SVANG = resolveCourseTopic(1, 'svängningar', 'Svängningar och vågor');
const T2_ELMAG = resolveCourseTopic(1, 'elektromagnetism', 'Elektromagnetism');
const T2_OPTIK = resolveCourseTopic(1, 'optik', 'Ljus och optik');
const T2_KVANT = resolveCourseTopic(1, 'kvant', 'Kvant- och atomfysik');

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function sv(num: number, decimals = 2): string {
  return Number(num.toFixed(decimals)).toString().replace('.', ',');
}

export const TASK_TEMPLATES: TaskTemplate[] = [
  // =========================================================================
  // FYSIK NIVÅ 1b (24 mallar – E, C och A inom samtliga 6 områden)
  // =========================================================================

  // --- 1. Rörelse och krafter (4 mallar) ---
  {
    id: 'fy1b-ror-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_ROR,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { kmh: 54, ms: 15, t: 6.0, a: 2.5 },
        { kmh: 72, ms: 20, t: 8.0, a: 2.5 },
        { kmh: 90, ms: 25, t: 10, a: 2.5 },
        { kmh: 108, ms: 30, t: 12, a: 2.5 },
        { kmh: 72, ms: 20, t: 5.0, a: 4.0 },
        { kmh: 90, ms: 25, t: 5.0, a: 5.0 },
      ]);
      return {
        id: uid('fy1b-ror-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_ROR,
        level: 'E',
        category: 'Standard',
        prompt: `En bil startar från vila och accelererar likformigt till hastigheten $${cfg.kmh}\\text{ km/h}$ på $${sv(cfg.t, 1)}\\text{ s}$. Beräkna bilens acceleration.`,
        shortAnswer: `$${sv(cfg.a, 1)}\\text{ m/s}^2$`,
        solution: `Omvandla först hastigheten till SI-enheten m/s:\n$$v = \\dfrac{${cfg.kmh}}{3{,}6}\\text{ m/s} = ${cfg.ms}\\text{ m/s}.$$\nMed $v_0 = 0$ ger sambandet $v = v_0 + a t$:\n$$a = \\dfrac{\\Delta v}{\\Delta t} = \\dfrac{${cfg.ms} - 0}{${sv(cfg.t, 1)}} = ${sv(cfg.a, 1)}\\text{ m/s}^2.$$`,
        grading:
          'E: Omvandlar hastigheten från km/h till m/s korrekt (+1 E).\nE: Beräknar accelerationen med korrekt enhet (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ror-e-2',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ROR,
    level: 'E',
    category: 'Standard',
    generate() {
      const volDm3 = pick([2.5, 4.0, 6.0, 8.5]);
      const volM3 = volDm3 * 1e-3;
      const fl = 1000 * volM3 * 9.82;
      return {
        id: uid('fy1b-ror-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ROR,
        level: 'E',
        category: 'Standard',
        prompt: `En sten med volymen $${sv(volDm3, 1)}\\text{ dm}^3$ sänks ned helt under vattenytan i en sjö. Beräkna den lyftkraft som vattnet utövar på stenen. (Vattnets densitet är $1000\\text{ kg/m}^3$.)`,
        shortAnswer: `$${sv(fl, 0)}\\text{ N}$`,
        solution: `Omvandla volymen till kubikmeter: $V = ${sv(volDm3, 1)}\\text{ dm}^3 = ${sv(volDm3, 1)} \\cdot 10^{-3}\\text{ m}^3$.\nEnligt Arkimedes princip är lyftkraften lika med tyngden av den undanträngda vätskan:\n$$F_L = \\rho \\cdot V \\cdot g = 1000 \\cdot ${sv(volDm3, 1)} \\cdot 10^{-3} \\cdot 9{,}82 \\approx ${sv(fl, 1)}\\text{ N} \\approx ${sv(fl, 0)}\\text{ N}.$$`,
        grading:
          'E: Omvandlar volymen till kubikmeter (+1 E).\nE: Tillämpar Arkimedes princip och beräknar lyftkraften korrekt (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ror-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ROR,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const m = pick([15, 20, 25]);
      const fPull = pick([70, 90, 110]);
      const mu = 0.25;
      const g = 9.82;
      const fFric = mu * m * g;
      const fRes = fPull - fFric;
      const a = fRes / m;
      return {
        id: uid('fy1b-ror-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ROR,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En låda med massan $${m}\\text{ kg}$ dras längs ett horisontellt golv av en horisontell kraft på $${fPull}\\text{ N}$. Friktionstalet mellan lådan och golvet är $\\mu = 0{,}25$. Beräkna lådans acceleration.`,
        shortAnswer: `$${sv(a, 2)}\\text{ m/s}^2$`,
        solution: `Eftersom underlaget är horisontellt och dragkraften är horisontell är normalkraften $F_N = F_g = m g = ${m} \\cdot 9{,}82 = ${sv(m * g, 1)}\\text{ N}$.\nFriktionskraften blir:\n$$F_f = \\mu \\cdot F_N = 0{,}25 \\cdot ${sv(m * g, 1)} = ${sv(fFric, 2)}\\text{ N}.$$\nNewtons andra lag ger:\n$$a = \\dfrac{F_{\\text{res}}}{m} = \\dfrac{${fPull} - ${sv(fFric, 2)}}{${m}} = \\dfrac{${sv(fRes, 2)}}{${m}} \\approx ${sv(a, 2)}\\text{ m/s}^2.$$`,
        grading:
          'E: Beräknar normalkraft och friktionskraft korrekt (+1 E).\nC: Tecknar resulterande kraft och beräknar accelerationen korrekt (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ror-a-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ROR,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const m1 = pick([1.2, 1.5, 2.0]);
      const m2 = pick([0.8, 1.0, 1.5]);
      const v1 = pick([3.0, 4.0]);
      const vAfter = (m1 * v1) / (m1 + m2);
      const lossPct = (m2 / (m1 + m2)) * 100;
      return {
        id: uid('fy1b-ror-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ROR,
        level: 'A',
        category: 'Problemlösning',
        prompt: `På en friktionsfri luftkuddebana rör sig en vagn med massan $${sv(m1, 1)}\\text{ kg}$ och hastigheten $${sv(v1, 1)}\\text{ m/s}$ rakt mot en stillastående vagn med massan $${sv(m2, 1)}\\text{ kg}$. Vid kollisionen hakar vagnarna i varandra och fortsätter tillsammans.\na) Beräkna vagnarnas gemensamma hastighet efter kollisionen.\nb) Hur många procent av den ursprungliga rörelseenergin omvandlas till andra energiformer vid kollisionen?`,
        shortAnswer: `a) $${sv(vAfter, 2)}\\text{ m/s}$  b) $${sv(lossPct, 0)}\\,\\%$`,
        solution: `a) Rörelsemängdens bevarande ger:\n$$m_1 v_1 = (m_1 + m_2) v \\Rightarrow v = \\dfrac{${sv(m1, 1)} \\cdot ${sv(v1, 1)}}{${sv(m1, 1)} + ${sv(m2, 1)}} = ${sv(vAfter, 2)}\\text{ m/s}.$$\nb) Kinetisk energi före stöten: $E_{k,\\text{före}} = \\dfrac{1}{2} \\cdot ${sv(m1, 1)} \\cdot ${sv(v1, 1)}^2 = ${sv(0.5 * m1 * v1 * v1, 2)}\\text{ J}$.\nKinetisk energi efter stöten: $E_{k,\\text{efter}} = \\dfrac{1}{2} \\cdot ${sv(m1 + m2, 1)} \\cdot ${sv(vAfter, 2)}^2 \\approx ${sv(0.5 * (m1 + m2) * vAfter * vAfter, 2)}\\text{ J}$.\nAndelen förlorad rörelseenergi är $1 - \\dfrac{E_{k,\\text{efter}}}{E_{k,\\text{före}}} = \\dfrac{m_2}{m_1 + m_2} = \\dfrac{${sv(m2, 1)}}{${sv(m1 + m2, 1)}} \\approx ${sv(lossPct, 0)}\\,\\%$.`,
        grading:
          'E: Tillämpar rörelsemängdens bevarande och beräknar gemensam hastighet i a) (+1 E).\nC: Beräknar rörelseenergin före och efter kollisionen (+1 C).\nA: Beräknar och anger den procentuella energiförlusten korrekt (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 2. Energi och arbete (4 mallar) ---
  {
    id: 'fy1b-ene-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_ENE,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([60, 70, 80]);
      const v = pick([5.0, 10]);
      const ekKj = (0.5 * m * v * v) / 1000;
      return {
        id: uid('fy1b-ene-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_ENE,
        level: 'E',
        category: 'Standard',
        prompt: `En cyklist med totala massan $${m}\\text{ kg}$ färdas med farten $${sv(v, 1)}\\text{ m/s}$ på en plan väg. Beräkna cyklistens rörelseenergi i kJ.`,
        shortAnswer: `$${sv(ekKj, 2)}\\text{ kJ}$`,
        solution: `Rörelseenergin ges av $E_k = \\dfrac{m v^2}{2}$:\n$$E_k = \\dfrac{${m} \\cdot ${sv(v, 1)}^2}{2} = ${0.5 * m * v * v}\\text{ J} = ${sv(ekKj, 2)}\\text{ kJ}.$$`,
        grading:
          'E: Beräknar rörelseenergin korrekt och anger svaret i kJ (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ene-e-2',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ENE,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([200, 300, 500]);
      const h = pick([10, 15, 20]);
      const t = pick([10, 15, 25]);
      const pWatt = (m * 9.82 * h) / t;
      const pKw = pWatt / 1000;
      return {
        id: uid('fy1b-ene-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ENE,
        level: 'E',
        category: 'Standard',
        prompt: `En lyftkran lyfter en last med massan $${m}\\text{ kg}$ rakt uppåt sträckan $${h}\\text{ m}$ med konstant fart under $${t}\\text{ s}$. Beräkna den nyttiga lyfteffekten i kW.`,
        shortAnswer: `$${sv(pKw, 2)}\\text{ kW}$`,
        solution: `Lyftarbetet motsvarar ökningen i lägesenergi:\n$$W = m g h = ${m} \\cdot 9{,}82 \\cdot ${h} = ${sv(m * 9.82 * h, 0)}\\text{ J}.$$\nEffekten blir:\n$$P = \\dfrac{W}{t} = \\dfrac{${sv(m * 9.82 * h, 0)}}{${t}} \\approx ${sv(pWatt, 0)}\\text{ W} \\approx ${sv(pKw, 2)}\\text{ kW}.$$`,
        grading:
          'E: Beräknar lyftarbetet W = mgh korrekt (+1 E).\nE: Beräknar effekten i kW med rätt enhet (+1 E).',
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
      const q = pick([30, 40, 50]);
      const h = pick([35, 45, 55]);
      const eta = pick([0.8, 0.85, 0.9]);
      const pMw = (eta * 1000 * q * 9.82 * h) / 1e6;
      return {
        id: uid('fy1b-ene-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ENE,
        level: 'C',
        category: 'Problemlösning',
        prompt: `I ett vattenkraftverk strömmar $${q}\\text{ m}^3$ vatten per sekund genom turbinerna med fallhöjden $${h}\\text{ m}$. Kraftverkets totala verkningsgrad är $${Math.round(eta * 100)}\\,\\%$. Beräkna den elektriska effekt som kraftverket levererar. Svara i MW. (Vattnets densitet är $1000\\text{ kg/m}^3$.)`,
        shortAnswer: `$${sv(pMw, 1)}\\text{ MW}$`,
        solution: `Varje sekund faller massan $m = \\rho \\cdot V = 1000 \\cdot ${q} = ${q * 1000}\\text{ kg}$ sträckan $h = ${h}\\text{ m}$.\nDen tillförda effekten från vattnets lägesenergi är:\n$$P_{\\text{tillförd}} = \\dfrac{m g h}{t} = ${q * 1000} \\cdot 9{,}82 \\cdot ${h} \\approx ${sv((q * 1000 * 9.82 * h) / 1e6, 2)}\\text{ MW}.$$\nMed verkningsgraden $\\eta = ${sv(eta, 2)}$ blir den elektriska effekten:\n$$P_{\\text{el}} = \\eta \\cdot P_{\\text{tillförd}} = ${sv(eta, 2)} \\cdot ${sv((q * 1000 * 9.82 * h) / 1e6, 2)} \\approx ${sv(pMw, 1)}\\text{ MW}.$$`,
        grading:
          'E: Beräknar tillförd effekt utifrån vattenflöde och fallhöjd (+1 E).\nC: Tillämpar verkningsgraden och anger elektrisk effekt i MW (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ene-a-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_ENE,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const m = 75;
      const h = pick([12, 15, 18]);
      const v = pick([12, 13, 14]);
      const s = pick([60, 75, 90]);
      const ep = m * 9.82 * h;
      const ek = 0.5 * m * v * v;
      const eHeat = ep - ek;
      const fFric = eHeat / s;
      return {
        id: uid('fy1b-ene-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_ENE,
        level: 'A',
        category: 'Problemlösning',
        prompt: `En skidåkare med massan $${m}\\text{ kg}$ startar från vila på toppen av en backe med höjden $${h}\\text{ m}$ och når botten av backen med farten $${v}\\text{ m/s}$. Backens längd längs spåret är $${s}\\text{ m}$.\na) Beräkna hur mycket mekanisk energi som omvandlats till värmeenergi på grund av friktion och luftmotstånd.\nb) Beräkna den genomsnittliga bromsande friktionskraften längs backen.`,
        shortAnswer: `a) $${sv(eHeat / 1000, 2)}\\text{ kJ}$  b) $${sv(fFric, 0)}\\text{ N}$`,
        solution: `a) Energiprincipen ger att minskningen i lägesenergi motsvaras av ökningen i rörelseenergi plus bildad värmeenergi:\n$$E_p = m g h = ${m} \\cdot 9{,}82 \\cdot ${h} = ${sv(ep, 0)}\\text{ J}$$\n$$E_k = \\dfrac{m v^2}{2} = \\dfrac{${m} \\cdot ${v}^2}{2} = ${sv(ek, 0)}\\text{ J}$$\n$$E_{\\text{värme}} = E_p - E_k = ${sv(ep, 0)} - ${sv(ek, 0)} = ${sv(eHeat, 0)}\\text{ J} \\approx ${sv(eHeat / 1000, 2)}\\text{ kJ}.$$\nb) Friktionsarbetet är $W_f = F_f \\cdot s = E_{\\text{värme}}$, vilket ger:\n$$F_f = \\dfrac{${sv(eHeat, 0)}}{${s}} \\approx ${sv(fFric, 0)}\\text{ N}.$$`,
        grading:
          'E: Beräknar läges- och rörelseenergi korrekt (+1 E).\nC: Bestämmer den omvandlade värmeenergin med energiprincipen (+1 C).\nA: Beräknar den genomsnittliga friktionskraften via sambandet för arbete (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 3. Termodynamik (4 mallar) ---
  {
    id: 'fy1b-ter-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_TER,
    level: 'E',
    category: 'Förståelse',
    generate() {
      const cfg = pick([
        { t1C: 27, t1K: 300, t2C: 327, t2K: 600, p1: 100, p2: 200 },
        { t1C: -73, t1K: 200, t2C: 127, t2K: 400, p1: 120, p2: 240 },
        { t1C: 27, t1K: 300, t2C: 177, t2K: 450, p1: 100, p2: 150 },
      ]);
      return {
        id: uid('fy1b-ter-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_TER,
        level: 'E',
        category: 'Förståelse',
        prompt: `En sluten stålbehållare med konstant volym innehåller en ideal gas vid temperaturen $${cfg.t1C}^\\circ\\text{C}$ och trycket $${cfg.p1}\\text{ kPa}$. Behållaren värms upp till $${cfg.t2C}^\\circ\\text{C}$. Beräkna det nya trycket i behållaren.`,
        shortAnswer: `$${cfg.p2}\\text{ kPa}$`,
        solution: `Omvandla först temperaturerna till den absoluta temperaturskalan (kelvin):\n$$T_1 = ${cfg.t1C} + 273 = ${cfg.t1K}\\text{ K}, \\qquad T_2 = ${cfg.t2C} + 273 = ${cfg.t2K}\\text{ K}.$$\nVid konstant volym är trycket direkt proportionellt mot den absoluta temperaturen ($\\dfrac{p_1}{T_1} = \\dfrac{p_2}{T_2}$):\n$$p_2 = ${cfg.p1} \\cdot \\dfrac{${cfg.t2K}}{${cfg.t1K}} = ${cfg.p2}\\text{ kPa}.$$`,
        grading:
          'E: Omvandlar temperaturerna till kelvin (+1 E).\nE: Beräknar det nya trycket korrekt (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ter-e-2',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_TER,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([0.5, 1.0, 1.5]);
      const dT = pick([40, 60, 80]);
      const qKj = 4.18 * m * dT;
      return {
        id: uid('fy1b-ter-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_TER,
        level: 'E',
        category: 'Standard',
        prompt: `Hur mycket värmeenergi krävs för att värma $${sv(m, 1)}\\text{ kg}$ vatten från $20^\\circ\\text{C}$ till $${20 + dT}^\\circ\\text{C}$? Vattnets specifika värmekapacitet är $4{,}18\\text{ kJ/(kg}\\cdot\\text{K)}$.`,
        shortAnswer: `$${sv(qKj, 0)}\\text{ kJ}$`,
        solution: `Temperaturökningen är $\\Delta T = ${20 + dT} - 20 = ${dT}\\text{ K}$.\nSambandet $Q = c \\cdot m \\cdot \\Delta T$ ger:\n$$Q = 4{,}18 \\cdot ${sv(m, 1)} \\cdot ${dT} = ${sv(qKj, 1)}\\text{ kJ} \\approx ${sv(qKj, 0)}\\text{ kJ}.$$`,
        grading:
          'E: Ställer upp sambandet Q = c · m · ΔT korrekt (+1 E).\nE: Beräknar värmeenergin med korrekt enhet (+1 E).',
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
    category: 'Standard',
    generate() {
      const p1 = pick([120, 150, 200]);
      const t2C = pick([80, 110, 140]);
      const t1K = 293.15;
      const t2K = t2C + 273.15;
      const p2 = p1 * (t2K / t1K);
      return {
        id: uid('fy1b-ter-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_TER,
        level: 'C',
        category: 'Standard',
        prompt: `En sluten gasflaska med konstant volym innehåller en ideal gas med trycket $${p1}\\text{ kPa}$ vid temperaturen $20^\\circ\\text{C}$. Beräkna trycket i flaskan om gasen värms upp till $${t2C}^\\circ\\text{C}$.`,
        shortAnswer: `$${sv(p2, 0)}\\text{ kPa}$`,
        solution: `Omvandla temperaturerna till kelvin:\n$$T_1 = 20 + 273{,}15 = 293{,}15\\text{ K}, \\qquad T_2 = ${t2C} + 273{,}15 = ${sv(t2K, 2)}\\text{ K}.$$\nVid konstant volym ger ideala gaslagen $\\dfrac{p_1}{T_1} = \\dfrac{p_2}{T_2}$:\n$$p_2 = ${p1} \\cdot \\dfrac{${sv(t2K, 2)}}{293{,}15} \\approx ${sv(p2, 0)}\\text{ kPa}.$$`,
        grading:
          'E: Omvandlar temperaturerna från °C till kelvin (+1 E).\nC: Tillämpar ideala gaslagen och beräknar det nya trycket korrekt (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-ter-a-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_TER,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const m = pick([0.4, 0.5, 0.6]);
      const pKw = pick([1.5, 1.8, 2.0]);
      const qIce = 2.1 * m * 10;
      const qMelt = 334 * m;
      const qWater = 4.18 * m * 100;
      const qTot = qIce + qMelt + qWater;
      const tSec = qTot / pKw;
      const tMin = tSec / 60;
      return {
        id: uid('fy1b-ter-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_TER,
        level: 'A',
        category: 'Problemlösning',
        prompt: `Hur lång tid tar det för en vattenkokare med nyttig effekt $${sv(pKw, 1)}\\text{ kW}$ att värma $${sv(m, 2)}\\text{ kg}$ is från $-10^\\circ\\text{C}$ till $0^\\circ\\text{C}$, smälta all is och därefter värma smältvattnet till kokpunkten $100^\\circ\\text{C}$? Svara i minuter. ($c_{\\text{is}} = 2{,}1\\text{ kJ/(kg}\\cdot\\text{K)}$, $l_s = 334\\text{ kJ/kg}$, $c_{\\text{vatten}} = 4{,}18\\text{ kJ/(kg}\\cdot\\text{K)}$.)`,
        shortAnswer: `$${sv(tMin, 1)}$ minuter`,
        solution: `Den totala värmeenergin delas upp i tre delsteg:\n1. Uppvärmning av is från $-10^\\circ\\text{C}$ till $0^\\circ\\text{C}$:\n$$Q_1 = c_{\\text{is}} \\cdot m \\cdot \\Delta T_1 = 2{,}1 \\cdot ${sv(m, 2)} \\cdot 10 = ${sv(qIce, 2)}\\text{ kJ}$$\n2. Smältning av isen vid $0^\\circ\\text{C}$:\n$$Q_2 = l_s \\cdot m = 334 \\cdot ${sv(m, 2)} = ${sv(qMelt, 1)}\\text{ kJ}$$\n3. Uppvärmning av vattnet från $0^\\circ\\text{C}$ till $100^\\circ\\text{C}$:\n$$Q_3 = c_{\\text{vatten}} \\cdot m \\cdot \\Delta T_2 = 4{,}18 \\cdot ${sv(m, 2)} \\cdot 100 = ${sv(qWater, 1)}\\text{ kJ}$$\nTotal energi: $Q_{\\text{tot}} = ${sv(qIce, 2)} + ${sv(qMelt, 1)} + ${sv(qWater, 1)} = ${sv(qTot, 1)}\\text{ kJ}$.\nTiden blir:\n$$t = \\dfrac{Q_{\\text{tot}}}{P} = \\dfrac{${sv(qTot, 1)}\\text{ kJ}}{${sv(pKw, 1)}\\text{ kJ/s}} \\approx ${sv(tSec, 0)}\\text{ s} \\approx ${sv(tMin, 1)}\\text{ min}.$$`,
        grading:
          'E: Beräknar minst ett delsteg med specifik värmekapacitet eller smältentalpi (+1 E).\nC: Tecknar och beräknar samtliga tre energibidrag inklusive smältvärmet (+1 C).\nA: Beräknar den totala tiden i minuter med konsekvent enhetshantering (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 4. Ellära och likströmskretsar (4 mallar) ---
  {
    id: 'fy1b-el-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_EL,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { u: 12, r: 24, i: 0.5 },
        { u: 15, r: 30, i: 0.5 },
        { u: 24, r: 60, i: 0.4 },
        { u: 9.0, r: 15, i: 0.6 },
      ]);
      return {
        id: uid('fy1b-el-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_EL,
        level: 'E',
        category: 'Standard',
        prompt: `En resistor med resistansen $${cfg.r}\\;\\Omega$ ansluts till en likspänningskälla på $${sv(cfg.u, 1)}\\text{ V}$. Beräkna strömmen genom resistorn.`,
        shortAnswer: `$${sv(cfg.i, 2)}\\text{ A}$`,
        solution: `Ohms lag $U = R \\cdot I$ ger:\n$$I = \\dfrac{U}{R} = \\dfrac{${sv(cfg.u, 1)}}{${cfg.r}} = ${sv(cfg.i, 2)}\\text{ A}.$$`,
        grading:
          'E: Tillämpar Ohms lag och beräknar strömmen med rätt enhet (+1 E).',
        points: { e: 1, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-el-e-2',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_EL,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { r1: 10, r2: 20, i: 0.4, p1: 1.6 },
        { r1: 15, r2: 25, i: 0.3, p1: 1.35 },
        { r1: 20, r2: 40, i: 0.2, p1: 0.8 },
      ]);
      return {
        id: uid('fy1b-el-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_EL,
        level: 'E',
        category: 'Standard',
        prompt: `Två resistorer med resistanserna $R_1 = ${cfg.r1}\\;\\Omega$ och $R_2 = ${cfg.r2}\\;\\Omega$ seriekopplas och ansluts till ett batteri med polspänningen $U = 12\\text{ V}$. Beräkna strömmen i kretsen samt den utvecklade effekten i resistorn $R_1$.`,
        shortAnswer: `$I = ${sv(cfg.i, 2)}\\text{ A}$, $P_1 = ${sv(cfg.p1, 2)}\\text{ W}$`,
        solution: `Ersättningsresistansen i seriekopplingen är $R_{\\text{tot}} = ${cfg.r1} + ${cfg.r2} = ${cfg.r1 + cfg.r2}\\;\\Omega$.\nStrömmen blir:\n$$I = \\dfrac{U}{R_{\\text{tot}}} = \\dfrac{12}{${cfg.r1 + cfg.r2}} = ${sv(cfg.i, 2)}\\text{ A}.$$\nEffekten i $R_1$ blir:\n$$P_1 = R_1 \\cdot I^2 = ${cfg.r1} \\cdot ${sv(cfg.i, 2)}^2 = ${sv(cfg.p1, 2)}\\text{ W}.$$`,
        grading:
          'E: Beräknar ersättningsresistans och ström i seriekopplingen (+1 E).\nE: Beräknar effekten i resistorn R1 korrekt (+1 E).',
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
      const ems = pick([9.0, 12.0, 15.0]);
      const ri = pick([0.5, 1.0]);
      const rExt = 4.0;
      const iTot = ems / (rExt + ri);
      const uPol = ems - ri * iTot;
      return {
        id: uid('fy1b-el-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_EL,
        level: 'C',
        category: 'Problemlösning',
        prompt: `Två resistorer med resistanserna $R_1 = 6{,}0\\;\\Omega$ och $R_2 = 12\\;\\Omega$ parallellkopplas och ansluts till ett batteri med elektromotoriska spänningen $\\mathcal{E} = ${sv(ems, 1)}\\text{ V}$ och inre resistansen $R_i = ${sv(ri, 2)}\\;\\Omega$. Beräkna batteriets polspänning $U$.`,
        shortAnswer: `$${sv(uPol, 2)}\\text{ V}$`,
        solution: `Ersättningsresistansen för parallellkopplingen är:\n$$\\dfrac{1}{R_{\\text{yttre}}} = \\dfrac{1}{6{,}0} + \\dfrac{1}{12} = \\dfrac{3}{12} \\Rightarrow R_{\\text{yttre}} = 4{,}0\\;\\Omega.$$\nHuvudströmmen i kretsen blir:\n$$I = \\dfrac{\\mathcal{E}}{R_{\\text{yttre}} + R_i} = \\dfrac{${sv(ems, 1)}}{4{,}0 + ${sv(ri, 2)}} = ${sv(iTot, 2)}\\text{ A}.$$\nPolspänningen blir då:\n$$U = \\mathcal{E} - R_i \\cdot I = ${sv(ems, 1)} - ${sv(ri, 2)} \\cdot ${sv(iTot, 2)} = ${sv(uPol, 2)}\\text{ V}.$$`,
        grading:
          'E: Beräknar ersättningsresistansen för parallellkopplingen (+1 E).\nC: Beräknar huvudströmmen och bestämmer polspänningen U korrekt (+2 C).',
        points: { e: 1, c: 2, a: 0 },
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
      const cfg = pick([
        { dCm: 2.0, dM: 0.02, u: 200, eField: 10000 },
        { dCm: 4.0, dM: 0.04, u: 400, eField: 10000 },
        { dCm: 5.0, dM: 0.05, u: 250, eField: 5000 },
      ]);
      return {
        id: uid('fy1b-el-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_EL,
        level: 'A',
        category: 'Resonemang',
        prompt: `Mellan två parallella metallplattor i vakuum med avståndet $d = ${sv(cfg.dCm, 1)}\\text{ cm}$ ligger likspänningen $U = ${cfg.u}\\text{ V}$.\na) Beräkna den elektriska fältstyrkan $E$ mellan plattorna i $\\text{V/m}$.\nb) En elektron (laddning $e$, massa $m_e$) startar från vila vid den negativa plattan och accelereras mot den positiva. Härled ett algebraiskt uttryck för elektronens slutfart $v$ uttryckt i $e$, $U$ och $m_e$, och förklara fysikaliskt varför slutfarten är oberoende av plattavståndet $d$ så länge spänningen $U$ hålls konstant.`,
        shortAnswer: `a) $${cfg.eField}\\text{ V/m}$ ($10\\text{ kV/m}$)  b) $v = \\sqrt{\\dfrac{2 e U}{m_e}}$; arbetet $W = e U$ beror endast av spänningen`,
        solution: `a) I ett homogent elektriskt fält gäller:\n$$E = \\dfrac{U}{d} = \\dfrac{${cfg.u}}{${sv(cfg.dM, 2)}} = ${cfg.eField}\\text{ V/m}.$$\nb) Det elektriska fältet utför arbetet $W = F \\cdot d = (e \\cdot E) \\cdot d = e \\cdot \\dfrac{U}{d} \\cdot d = e U$, vilket omvandlas till rörelseenergi:\n$$\\dfrac{m_e v^2}{2} = e U \\Rightarrow v = \\sqrt{\\dfrac{2 e U}{m_e}}.$$\nOm plattavståndet $d$ ökar (med konstant spänning $U$) blir fältstyrkan $E = U/d$ och kraften $F = eE$ proportionellt svagare, men samtidigt verkar kraften över en exakt lika mycket längre sträcka $d$. Det totala uträttade arbetet $W = eU$ och därmed slutfarten $v$ förblir därför oförändrade.`,
        grading:
          'E: Beräknar den elektriska fältstyrkan E = U/d i a) (+1 E).\nC: Härleder uttrycket för slutfarten v via energiprincipen (+1 C).\nA: Ger en fullständig fysikalisk förklaring till varför slutfarten inte beror på avståndet d (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 5. Kärnfysik och strålning (4 mallar) ---
  {
    id: 'fy1b-karn-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_KARN,
    level: 'E',
    category: 'Standard',
    generate() {
      const a0 = pick([640, 800, 1200, 1600]);
      const tHalf = pick([4.0, 6.0, 8.0]);
      const t = 3 * tHalf;
      const aEnd = a0 / 8;
      return {
        id: uid('fy1b-karn-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_KARN,
        level: 'E',
        category: 'Standard',
        prompt: `Ett radioaktivt preparat har aktiviteten $${a0}\\text{ Bq}$ och halveringstiden $${sv(tHalf, 1)}$ dygn. Beräkna preparatets aktivitet efter $${sv(t, 1)}$ dygn.`,
        shortAnswer: `$${aEnd}\\text{ Bq}$`,
        solution: `Antalet halveringstider är $\\dfrac{${sv(t, 1)}}{${sv(tHalf, 1)}} = 3$.\nSönderfallslagen ger:\n$$A = A_0 \\cdot \\left(\\dfrac{1}{2}\\right)^3 = \\dfrac{${a0}}{8} = ${aEnd}\\text{ Bq}.$$`,
        grading:
          'E: Bestämmer antalet halveringstider (+1 E).\nE: Beräknar aktiviteten med korrekt enhet (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-karn-e-2',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_KARN,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        {
          parent: '^{226}_{88}\\text{Ra}',
          daughter: '^{222}_{86}\\text{Rn}',
          particle: '^4_2\\text{He}',
          type: 'alfasönderfall ($\\alpha$-sönderfall)',
          desc: 'alfapartikel ($^4_2\\text{He}$)',
        },
        {
          parent: '^{238}_{92}\\text{U}',
          daughter: '^{234}_{90}\\text{Th}',
          particle: '^4_2\\text{He}',
          type: 'alfasönderfall ($\\alpha$-sönderfall)',
          desc: 'alfapartikel ($^4_2\\text{He}$)',
        },
        {
          parent: '^{14}_{6}\\text{C}',
          daughter: '^{14}_{7}\\text{N}',
          particle: '^0_{-1}\\text{e} + \\bar{\\nu}_e',
          type: 'beta-minus-sönderfall ($\\beta^-$-sönderfall)',
          desc: 'elektron ($^0_{-1}\\text{e}$) och antineutrino',
        },
      ]);
      return {
        id: uid('fy1b-karn-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_KARN,
        level: 'E',
        category: 'Standard',
        prompt: `Vid ett radioaktivt sönderfall omvandlas moderkärnan $${cfg.parent}$ till dotterkärnan $${cfg.daughter}$. Skriv en balanserad kärnreaktionsformel för sönderfallet och ange vilken typ av radioaktivt sönderfall det är.`,
        shortAnswer: `$${cfg.parent} \\to ${cfg.daughter} + ${cfg.particle}$ (${cfg.type})`,
        solution: `Bevarande av nukleontal (masstal) och laddning (atomnummer) ger reaktionsformeln:\n$$${cfg.parent} \\to ${cfg.daughter} + ${cfg.particle}.$$\nEftersom en ${cfg.desc} sänds ut är detta ett ${cfg.type}.`,
        grading:
          'E: Tecknar en korrekt balanserad kärnreaktionsformel (+1 E).\nE: Anger rätt sönderfallstyp (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-karn-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_KARN,
    level: 'C',
    category: 'Standard',
    generate() {
      const dmU = pick([0.0186, 0.0245, 0.0312]);
      const eMev = dmU * 931.5;
      return {
        id: uid('fy1b-karn-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_KARN,
        level: 'C',
        category: 'Standard',
        prompt: `Vid en kärnreaktion minskar den totala vilomassan med massdefekten $\\Delta m = ${sv(dmU, 4)}\\text{ u}$. Beräkna hur mycket energi som frigörs vid reaktionen. Svara i MeV.`,
        shortAnswer: `$${sv(eMev, 1)}\\text{ MeV}$`,
        solution: `Med mass-energiekvivalensen $E = \\Delta m \\cdot c^2$ (där $1\\text{ u}$ motsvarar $931{,}5\\text{ MeV}$) får vi:\n$$E = ${sv(dmU, 4)} \\cdot 931{,}5\\text{ MeV} \\approx ${sv(eMev, 1)}\\text{ MeV}.$$`,
        grading:
          'E: Ställer upp sambandet E = Δm · c² (+1 E).\nC: Genomför enhetsomvandlingen och anger frigjord energi i MeV (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-karn-a-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_KARN,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const a0 = pick([4.0, 6.0, 8.0]);
      const aTarget = 0.75;
      const tHalf = 8.0;
      const days = (tHalf * Math.log(a0 / aTarget)) / Math.log(2);
      const eAbs = pick([0.12, 0.15, 0.18]);
      const mOrgan = 0.25;
      const doseGy = eAbs / mOrgan;
      return {
        id: uid('fy1b-karn-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_KARN,
        level: 'A',
        category: 'Problemlösning',
        prompt: `Inom sjukvården används den radioaktiva isotopen $^{131}\\text{I}$ med halveringstiden $T_{1/2} = 8{,}0$ dygn. Ett preparat har från början aktiviteten $A_0 = ${sv(a0, 1)}\\text{ MBq}$.\na) Efter hur många dygn har preparatets aktivitet sjunkit till $0{,}75\\text{ MBq}$?\nb) Under behandlingen absorberar en vävnad med massan $0{,}25\\text{ kg}$ strålningsenergin $${sv(eAbs, 2)}\\text{ J}$ från betapartiklar (strålningsviktsfaktor $w_R = 1$). Beräkna den absorberade dosen i Gy samt den ekvivalenta dosen i Sv.`,
        shortAnswer: `a) $${sv(days, 1)}$ dygn  b) $D = ${sv(doseGy, 2)}\\text{ Gy}$, $H = ${sv(doseGy, 2)}\\text{ Sv}$`,
        solution: `a) Sönderfallslagen $A(t) = A_0 \\cdot 2^{-t/T_{1/2}}$ ger:\n$$0{,}75 = ${sv(a0, 1)} \\cdot 2^{-t/8{,}0} \\Leftrightarrow 2^{t/8{,}0} = \\dfrac{${sv(a0, 1)}}{0{,}75}.$$\nLogaritmering ger:\n$$t = 8{,}0 \\cdot \\dfrac{\\lg(${sv(a0, 1)} / 0{,}75)}{\\lg 2} \\approx ${sv(days, 1)}\\text{ dygn}.$$\nb) Absorberad dos: $D = \\dfrac{E}{m} = \\dfrac{${sv(eAbs, 2)}}{0{,}25} = ${sv(doseGy, 2)}\\text{ Gy}$.\nEkvivalent dos: $H = w_R \\cdot D = 1 \\cdot ${sv(doseGy, 2)} = ${sv(doseGy, 2)}\\text{ Sv}$.`,
        grading:
          'E: Beräknar absorberad och ekvivalent dos i b) (+1 E).\nC: Ställer upp sönderfallslagen med okänd tid i a) (+1 C).\nA: Löser ut tiden med logaritmer och anger korrekt svar i dygn (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 6. Klimat och vetenskaplig metod (4 mallar) ---
  {
    id: 'fy1b-klim-e-1',
    course: COURSE_FY1B,
    part: 'Delprov A',
    topic: T1_KLIM,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        {
          raw: '2{,}50\\text{ MW}',
          si: '2{,}50 \\cdot 10^6\\text{ W}',
          sig: 3,
        },
        {
          raw: '450\\text{ nm}',
          si: '4{,}5 \\cdot 10^{-7}\\text{ m}',
          sig: 2,
        },
        {
          raw: '0{,}0320\\text{ kJ}',
          si: '3{,}20 \\cdot 10^1\\text{ J} = 32{,}0\\text{ J}',
          sig: 3,
        },
      ]);
      return {
        id: uid('fy1b-klim-e-1'),
        course: COURSE_FY1B,
        part: 'Delprov A',
        topic: T1_KLIM,
        level: 'E',
        category: 'Standard',
        prompt: `Skriv mätvärdet $${cfg.raw}$ i grundläggande SI-enhet utan prefix (använd grundpotensform) och ange hur många värdesiffror (gällande siffror) mätvärdet har.`,
        shortAnswer: `$${cfg.si}$, $${cfg.sig}$ värdesiffror`,
        solution: `Prefixet omvandlas till motsvarande tiopotens och antalet värdesiffror avläses (inledande nollor räknas inte, avslutande nollor efter decimaltecken räknas):\n$$${cfg.raw} = ${cfg.si}$$\nMätvärdet har $${cfg.sig}$ värdesiffror.`,
        grading:
          'E: Omvandlar prefixet till korrekt SI-enhet i grundpotensform (+1 E).\nE: Anger korrekt antal värdesiffror (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-klim-e-2',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_KLIM,
    level: 'E',
    category: 'Standard',
    generate() {
      const tempK = pick([285, 288, 290]);
      const lambdaUm = (2.898e-3 / tempK) * 1e6;
      return {
        id: uid('fy1b-klim-e-2'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_KLIM,
        level: 'E',
        category: 'Standard',
        prompt: `Jordytans medeltemperatur är cirka $${tempK}\\text{ K}$. Använd Wiens förskjutningslag ($\\lambda_{\\max} \\cdot T = 2{,}898 \\cdot 10^{-3}\\text{ m}\\cdot\\text{K}$) för att beräkna vid vilken våglängd (i $\\mu\\text{m}$) jordytan sänder ut mest värmestrålning.`,
        shortAnswer: `$${sv(lambdaUm, 1)}\\;\\mu\\text{m}$ (infraröd strålning)`,
        solution: `Wiens förskjutningslag ger:\n$$\\lambda_{\\max} = \\dfrac{2{,}898 \\cdot 10^{-3}}{${tempK}} \\approx ${sv(lambdaUm, 1)} \\cdot 10^{-6}\\text{ m} = ${sv(lambdaUm, 1)}\\;\\mu\\text{m}.$$\nDetta ligger i det långvågiga infraröda (IR) våglängdsområdet.`,
        grading:
          'E: Tillämpar Wiens förskjutningslag och beräknar våglängden korrekt (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-klim-c-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_KLIM,
    level: 'C',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { planet: 'Venus', rStr: '1{,}08 \\cdot 10^{11}', r: 1.08e11 },
        { planet: 'jorden', rStr: '1{,}50 \\cdot 10^{11}', r: 1.5e11 },
        { planet: 'Mars', rStr: '2{,}28 \\cdot 10^{11}', r: 2.28e11 },
      ]);
      const pSun = 3.83e26;
      const intensity = pSun / (4 * Math.PI * cfg.r * cfg.r);
      return {
        id: uid('fy1b-klim-c-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_KLIM,
        level: 'C',
        category: 'Standard',
        prompt: `Solen utstrålar totalt effekten $P = 3{,}83 \\cdot 10^{26}\\text{ W}$ likformigt i alla riktningar. Beräkna solens strålningsintensitet (solkonstanten) vid ${cfg.planet}, som befinner sig på medelavståndet $r = ${cfg.rStr}\\text{ m}$ från solen.`,
        shortAnswer: `$${sv(intensity, 0)}\\text{ W/m}^2$`,
        solution: `Strålningseffekten fördelas jämnt över en sfär med arean $A = 4\\pi r^2$:\n$$I = \\dfrac{P}{4\\pi r^2} = \\dfrac{3{,}83 \\cdot 10^{26}}{4\\pi \\cdot (${cfg.rStr})^2} \\approx ${sv(intensity, 0)}\\text{ W/m}^2.$$`,
        grading:
          'E: Ställer upp sambandet I = P / (4πr²) (+1 E).\nC: Beräknar strålningsintensiteten med korrekt enhet och avrundning (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy1b-klim-a-1',
    course: COURSE_FY1B,
    part: 'Delprov B',
    topic: T1_KLIM,
    level: 'A',
    category: 'Resonemang',
    generate() {
      const albedo = pick([0.28, 0.3, 0.34]);
      const i0 = 1360;
      const iAbsAvg = (i0 * (1 - albedo)) / 4;
      const tEq = Math.pow(iAbsAvg / 5.67e-8, 0.25);
      return {
        id: uid('fy1b-klim-a-1'),
        course: COURSE_FY1B,
        part: 'Delprov B',
        topic: T1_KLIM,
        level: 'A',
        category: 'Resonemang',
        prompt: `Solkonstanten vid en jordliknande planet är $I_0 = 1360\\text{ W/m}^2$ och planetens medelalbedo är $\\alpha = ${sv(albedo, 2)}$.\na) Beräkna planetens strålningsjämviktstemperatur i kelvin utan atmosfär (använd faktorn $\\tfrac{1}{4}$ för förhållandet mellan tvärsnittsarea och sfärens totala area).\nb) Förklara fysikaliskt varför en planet med atmosfär bestående av växthusgaser får en högre yttemperatur än detta värde.`,
        shortAnswer: `a) $${sv(tEq, 0)}\\text{ K}$  b) Växthusgaser absorberar och återutsänder långvågig värmestrålning mot ytan`,
        solution: `a) Absorberad medelintensitet över hela planetens yta är:\n$$I_{\\text{abs}} = \\dfrac{I_0 (1 - \\alpha)}{4} = \\dfrac{1360 \\cdot (1 - ${sv(albedo, 2)})}{4} = ${sv(iAbsAvg, 1)}\\text{ W/m}^2.$$\nVid strålningsjämvikt gäller $\\sigma T^4 = I_{\\text{abs}}$:\n$$T = \\sqrt[4]{\\dfrac{${sv(iAbsAvg, 1)}}{5{,}67 \\cdot 10^{-8}}} \\approx ${sv(tEq, 0)}\\text{ K}.$$\nb) Solens kortvågiga strålning passerar till stor del genom atmosfären och värmer markytan. Ytan sänder ut långvågig infraröd värmestrålning som absorberas av växthusgaser (t.ex. $\\text{H}_2\\text{O}$ och $\\text{CO}_2$) och återutsänds i alla riktningar – även tillbaka mot ytan – vilket höjer jämviktstemperaturen.`,
        grading:
          'C: Beräknar absorberad medelintensitet och jämviktstemperatur i a) (+2 C).\nA: Redogör fysikaliskt för skillnaden mellan kortvågig solstrålning och långvågig värmestrålning i växthuseffekten (+2 A).',
        points: { e: 0, c: 2, a: 2 },
        source: 'builtin',
      };
    },
  },

  // =========================================================================
  // FYSIK NIVÅ 2 (20 mallar – E, C och A inom samtliga 5 områden)
  // =========================================================================

  // --- 7. Kaströrelse och centralrörelse (4 mallar) ---
  {
    id: 'fy2-kast-e-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_KAST,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([1200, 1400, 1500]);
      const r = pick([50, 75, 100]);
      const v = pick([15, 20]);
      const fcKn = (m * v * v) / r / 1000;
      return {
        id: uid('fy2-kast-e-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_KAST,
        level: 'E',
        category: 'Standard',
        prompt: `En bil med massan $${m}\\text{ kg}$ kör med den konstanta farten $${v}\\text{ m/s}$ genom en horisontell cirkulär kurva med radien $${r}\\text{ m}$. Beräkna centripetalkraften på bilen. Svara i kN.`,
        shortAnswer: `$${sv(fcKn, 2)}\\text{ kN}$`,
        solution: `Centripetalkraften ges av $F_c = \\dfrac{m v^2}{r}$:\n$$F_c = \\dfrac{${m} \\cdot ${v}^2}{${r}} = ${(m * v * v) / r}\\text{ N} = ${sv(fcKn, 2)}\\text{ kN}.$$`,
        grading:
          'E: Tillämpar sambandet för centripetalkraft och anger svaret i kN (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kast-e-2',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_KAST,
    level: 'E',
    category: 'Standard',
    generate() {
      const m1 = pick([12, 18, 24]);
      const m2 = m1 / 2;
      return {
        id: uid('fy2-kast-e-2'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_KAST,
        level: 'E',
        category: 'Standard',
        prompt: `En $3{,}0\\text{ m}$ lång planka vilar på en stödpunkt $1{,}0\\text{ m}$ från vänstra änden. I vänstra änden hänger en vikt med massan $${m1}\\text{ kg}$. Hur stor massa $m_2$ måste placeras i plankans högra ände för att plankan ska vara i jämvikt? (Bortse från plankans egen tyngd.)`,
        shortAnswer: `$${m2}\\text{ kg}$`,
        solution: `Momentjämvikt kring stödpunkten ($M_{\\text{moturs}} = M_{\\text{medurs}}$) ger:\n$$m_1 g \\cdot 1{,}0 = m_2 g \\cdot 2{,}0 \\Rightarrow m_2 = \\dfrac{${m1} \\cdot 1{,}0}{2{,}0} = ${m2}\\text{ kg}.$$`,
        grading:
          'E: Ställer upp momentjämvikt med rätt hävarmar och beräknar massan (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kast-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KAST,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const v0 = pick([18, 22, 25]);
      const deg = pick([30, 35, 40]);
      const rad = (deg * Math.PI) / 180;
      const g = 9.82;
      const v0x = v0 * Math.cos(rad);
      const v0y = v0 * Math.sin(rad);
      const tFlight = (2 * v0y) / g;
      const range = v0x * tFlight;
      return {
        id: uid('fy2-kast-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KAST,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En boll sparkas iväg från marknivå med utgångshastigheten $${v0}\\text{ m/s}$ i vinkeln $${deg}^\\circ$ mot den horisontella marken. Bortse från luftmotståndet och beräkna hur långt bollen når innan den träffar marken igen.`,
        shortAnswer: `$${sv(range, 1)}\\text{ m}$`,
        solution: `Dela upp utgångshastigheten i komposanter:\n$$v_{0x} = ${v0}\\cos(${deg}^\\circ) \\approx ${sv(v0x, 2)}\\text{ m/s}, \\qquad v_{0y} = ${v0}\\sin(${deg}^\\circ) \\approx ${sv(v0y, 2)}\\text{ m/s}.$$\nBollen landar då $y = 0$ ($t > 0$):\n$$v_{0y} t - \\dfrac{g t^2}{2} = 0 \\Rightarrow t = \\dfrac{2 v_{0y}}{g} = \\dfrac{2 \\cdot ${sv(v0y, 2)}}{9{,}82} \\approx ${sv(tFlight, 2)}\\text{ s}.$$\nKastlängden blir:\n$$x = v_{0x} \\cdot t = ${sv(v0x, 2)} \\cdot ${sv(tFlight, 2)} \\approx ${sv(range, 1)}\\text{ m}.$$`,
        grading:
          'E: Komposantuppdelar utgångshastigheten i x- och y-led (+1 E).\nC: Bestämmer flygtiden och beräknar kastlängden korrekt (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kast-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KAST,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const hKm = pick([400, 600, 800]);
      const rEarth = 6.37e6;
      const rOrbit = rEarth + hKm * 1e3;
      const gConst = 6.674e-11;
      const mEarth = 5.97e24;
      const vOrbit = Math.sqrt((gConst * mEarth) / rOrbit);
      const periodMin = (2 * Math.PI * rOrbit) / vOrbit / 60;
      return {
        id: uid('fy2-kast-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KAST,
        level: 'A',
        category: 'Problemlösning',
        prompt: `En satellit kretsar i en cirkulär bana på höjden $${hKm}\\text{ km}$ ovanför jordytan.\na) Härled ett uttryck för satellitens banfart $v$ genom att sätta gravitationskraften lika med centripetalkraften, och beräkna banfarten i $\\text{km/s}$.\nb) Beräkna satellitens omloppstid i minuter. (Jordens radie $R_J = 6{,}37 \\cdot 10^6\\text{ m}$, jordens massa $M_J = 5{,}97 \\cdot 10^{24}\\text{ kg}$, $G = 6{,}674 \\cdot 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$.)`,
        shortAnswer: `a) $v = \\sqrt{\\dfrac{G M_J}{r}} \\approx ${sv(vOrbit / 1000, 2)}\\text{ km/s}$  b) $${sv(periodMin, 0)}$ minuter`,
        solution: `a) Banradien från jordens centrum är $r = R_J + h = 6{,}37 \\cdot 10^6 + ${hKm} \\cdot 10^3 = ${sv(rOrbit / 1e6, 2)} \\cdot 10^6\\text{ m}$.\nGravitationskraften utgör centripetalkraften:\n$$\\dfrac{G M_J m}{r^2} = \\dfrac{m v^2}{r} \\Rightarrow v = \\sqrt{\\dfrac{G M_J}{r}} = \\sqrt{\\dfrac{6{,}674 \\cdot 10^{-11} \\cdot 5{,}97 \\cdot 10^{24}}{${sv(rOrbit / 1e6, 2)} \\cdot 10^6}} \\approx ${sv(vOrbit, 0)}\\text{ m/s} \\approx ${sv(vOrbit / 1000, 2)}\\text{ km/s}.$$\nb) Omloppstiden blir:\n$$T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\pi \\cdot ${sv(rOrbit / 1e6, 2)} \\cdot 10^6}{${sv(vOrbit, 0)}} \\approx ${sv(periodMin * 60, 0)}\\text{ s} \\approx ${sv(periodMin, 0)}\\text{ min}.$$`,
        grading:
          'E: Beräknar banradien r = RJ + h (+1 E).\nC: Härleder banfarten v och beräknar värdet i km/s (+1 C).\nA: Beräknar omloppstiden i minuter med konsekvent precision (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 8. Svängningar och vågor (4 mallar) ---
  {
    id: 'fy2-svang-e-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_SVANG,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { f: 170, lambda: 2.0 },
        { f: 340, lambda: 1.0 },
        { f: 680, lambda: 0.5 },
      ]);
      return {
        id: uid('fy2-svang-e-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_SVANG,
        level: 'E',
        category: 'Standard',
        prompt: `En ljudvåg utbreder sig i luft med farten $v = 340\\text{ m/s}$ och har frekvensen $f = ${cfg.f}\\text{ Hz}$. Beräkna ljudvågens våglängd $\\lambda$.`,
        shortAnswer: `$${sv(cfg.lambda, 2)}\\text{ m}$`,
        solution: `Våghastighetsformeln $v = f \\cdot \\lambda$ ger:\n$$\\lambda = \\dfrac{v}{f} = \\dfrac{340}{${cfg.f}} = ${sv(cfg.lambda, 2)}\\text{ m}.$$`,
        grading:
          'E: Tillämpar sambandet v = f · λ och beräknar våglängden korrekt (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-svang-e-2',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_SVANG,
    level: 'E',
    category: 'Standard',
    generate() {
      const m = pick([0.2, 0.4, 0.5]);
      const k = pick([20, 32, 50]);
      const t = 2 * Math.PI * Math.sqrt(m / k);
      return {
        id: uid('fy2-svang-e-2'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_SVANG,
        level: 'E',
        category: 'Standard',
        prompt: `En vikt med massan $${sv(m, 2)}\\text{ kg}$ hänger i en vertikal spiralfjäder med fjäderkonstanten $k = ${k}\\text{ N/m}$ och sätts i harmonisk svängning. Beräkna svängningstiden $T$.`,
        shortAnswer: `$${sv(t, 2)}\\text{ s}$`,
        solution: `Svängningstiden för en harmonisk fjäderpendel är:\n$$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{${sv(m, 2)}}{${k}}} \\approx ${sv(t, 2)}\\text{ s}.$$`,
        grading:
          'E: Tillämpar formeln för fjäderpendelns svängningstid korrekt (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-svang-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_SVANG,
    level: 'C',
    category: 'Problemlösning',
    generate() {
      const l1 = pick([65, 70, 75]);
      const n = pick([4, 6, 8]);
      const lTot = l1 + 10 * Math.log10(n);
      return {
        id: uid('fy2-svang-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_SVANG,
        level: 'C',
        category: 'Problemlösning',
        prompt: `En enskild fläkt ger ljudnivån $${l1}\\text{ dB}$ på en viss arbetsplats. Hur stor blir den totala ljudnivån på samma plats om $${n}$ likadana fläktar körs samtidigt?`,
        shortAnswer: `$${sv(lTot, 1)}\\text{ dB}$`,
        solution: `När $${n}$ likadana ljudkällor är igång samtidigt blir den totala ljudintensiteten $I_{\\text{tot}} = ${n} \\cdot I_1$.\nLjudnivåökningen blir:\n$$\\Delta L = 10 \\lg(${n}) \\approx ${sv(10 * Math.log10(n), 1)}\\text{ dB}.$$\nDen totala ljudnivån blir därför:\n$$L_{\\text{tot}} = ${l1} + ${sv(10 * Math.log10(n), 1)} \\approx ${sv(lTot, 1)}\\text{ dB}.$$`,
        grading:
          'E: Inser att ljudintensiteten multipliceras med antalet källor (+1 E).\nC: Beräknar den logaritmiska ljudnivåökningen korrekt (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-svang-a-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_SVANG,
    level: 'A',
    category: 'Resonemang',
    generate() {
      const cfg = pick([
        { amp: '0{,}050', k: 4, f: 2.0, t: '0{,}50', vmax: '0{,}20\\pi', amax: '0{,}80\\pi^2' },
        { amp: '0{,}020', k: 10, f: 5.0, t: '0{,}20', vmax: '0{,}20\\pi', amax: '2{,}0\\pi^2' },
      ]);
      return {
        id: uid('fy2-svang-a-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_SVANG,
        level: 'A',
        category: 'Resonemang',
        prompt: `En partikel utför en harmonisk svängningsrörelse enligt $y(t) = ${cfg.amp}\\sin(${cfg.k}\\pi t)$, där elongationen $y$ mäts i meter och tiden $t$ i sekunder.\na) Bestäm svängningens frekvens $f$ och periodtid $T$.\nb) Bestäm partikelns exakta maximala fart $v_{\\max}$ och maximala acceleration $a_{\\max}$, och ange i vilka lägen under svängningen som dessa maxvärden uppnås.`,
        shortAnswer: `a) $f = ${sv(cfg.f, 1)}\\text{ Hz}$, $T = ${cfg.t}\\text{ s}$  b) $v_{\\max} = ${cfg.vmax}\\text{ m/s}$ (jämviktsläget), $a_{\\max} = ${cfg.amax}\\text{ m/s}^2$ (vändlägena)`,
        solution: `a) Vinkelhastigheten är $\\omega = ${cfg.k}\\pi\\text{ rad/s}$. Ur $\\omega = 2\\pi f$ fås frekvensen $f = \\dfrac{${cfg.k}\\pi}{2\\pi} = ${sv(cfg.f, 1)}\\text{ Hz}$ och periodtiden $T = \\dfrac{1}{f} = ${cfg.t}\\text{ s}$.\nb) Genom derivering av $y(t) = A\\sin(\\omega t)$ fås:\n$$v(t) = y'(t) = A\\omega\\cos(\\omega t) \\Rightarrow v_{\\max} = A\\omega = ${cfg.amp} \\cdot ${cfg.k}\\pi = ${cfg.vmax}\\text{ m/s}$$\n$$a(t) = y''(t) = -A\\omega^2\\sin(\\omega t) \\Rightarrow a_{\\max} = A\\omega^2 = ${cfg.amp} \\cdot (${cfg.k}\\pi)^2 = ${cfg.amax}\\text{ m/s}^2.$$\nFarten är störst när partikeln passerar jämviktsläget ($y = 0$), medan accelerationen (och den återförande kraften) är störst i de båda vändlägena ($y = \\pm A$).`,
        grading:
          'E: Bestämmer frekvens och periodtid i a) (+1 E).\nC: Beräknar maximal fart och maximal acceleration exakt (+1 C).\nA: Anger och motiverar i vilka lägen under svängningen som maxvärdena uppnås (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 9. Elektromagnetism (4 mallar) ---
  {
    id: 'fy2-elmag-e-1',
    course: COURSE_FY2,
    part: 'Delprov A',
    topic: T2_ELMAG,
    level: 'E',
    category: 'Standard',
    generate() {
      const b = pick([0.15, 0.2, 0.25]);
      const i = pick([4.0, 6.0, 8.0]);
      const l = pick([0.25, 0.4, 0.5]);
      const f = b * i * l;
      return {
        id: uid('fy2-elmag-e-1'),
        course: COURSE_FY2,
        part: 'Delprov A',
        topic: T2_ELMAG,
        level: 'E',
        category: 'Standard',
        prompt: `En rak ledare med längden $${sv(l, 2)}\\text{ m}$ befinner sig vinkelrätt i ett homogent magnetfält med flödestätheten $B = ${sv(b, 2)}\\text{ T}$. Genom ledaren går strömmen $I = ${sv(i, 1)}\\text{ A}$. Beräkna den magnetiska kraften på ledaren.`,
        shortAnswer: `$${sv(f, 2)}\\text{ N}$`,
        solution: `Eftersom ledaren är vinkelrät mot magnetfältet ($\\sin 90^\\circ = 1$) gäller:\n$$F = B \\cdot I \\cdot l = ${sv(b, 2)} \\cdot ${sv(i, 1)} \\cdot ${sv(l, 2)} = ${sv(f, 2)}\\text{ N}.$$`,
        grading:
          'E: Beräknar den magnetiska kraften F = BIl med korrekt enhet (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-elmag-e-2',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_ELMAG,
    level: 'E',
    category: 'Standard',
    generate() {
      const i = pick([6.0, 10, 12]);
      const rCm = pick([4.0, 5.0, 8.0]);
      const rM = rCm * 1e-2;
      const bUt = ((2e-7 * i) / rM) * 1e6;
      return {
        id: uid('fy2-elmag-e-2'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_ELMAG,
        level: 'E',
        category: 'Standard',
        prompt: `Genom en lång rak kraftledning går strömmen $I = ${sv(i, 1)}\\text{ A}$. Beräkna den magnetiska flödestätheten $B$ på avståndet $${sv(rCm, 1)}\\text{ cm}$ från ledaren. Svara i $\\mu\\text{T}$.`,
        shortAnswer: `$${sv(bUt, 0)}\\;\\mu\\text{T}$`,
        solution: `Flödestätheten kring en rak ledare ges av:\n$$B = \\dfrac{\\mu_0 I}{2\\pi r} = \\dfrac{2{,}00 \\cdot 10^{-7} \\cdot ${sv(i, 1)}}{${sv(rM, 3)}} = ${sv(bUt, 0)} \\cdot 10^{-6}\\text{ T} = ${sv(bUt, 0)}\\;\\mu\\text{T}.$$`,
        grading:
          'E: Tillämpar sambandet för magnetfält kring en rak ledare med rätt enhet (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-elmag-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_ELMAG,
    level: 'C',
    category: 'Standard',
    generate() {
      const n1 = pick([800, 1000, 1200]);
      const n2 = pick([40, 50, 60]);
      const r = pick([5.0, 10]);
      const u1 = 230;
      const u2 = (u1 * n2) / n1;
      const i2 = u2 / r;
      const i1 = (i2 * n2) / n1;
      return {
        id: uid('fy2-elmag-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_ELMAG,
        level: 'C',
        category: 'Standard',
        prompt: `En ideal transformator har $N_1 = ${n1}$ varv i primärspolen och $N_2 = ${n2}$ varv i sekundärspolen. Primärspolen ansluts till växelspänningen $U_1 = 230\\text{ V}$ och sekundärspolen belastas med en resistor på $R = ${sv(r, 1)}\\;\\Omega$. Beräkna sekundärspänningen $U_2$ samt strömmen $I_1$ i primärspolen.`,
        shortAnswer: `$U_2 = ${sv(u2, 2)}\\text{ V}$, $I_1 = ${sv(i1, 3)}\\text{ A}$`,
        solution: `Transformatorformeln $\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2}$ ger:\n$$U_2 = 230 \\cdot \\dfrac{${n2}}{${n1}} = ${sv(u2, 2)}\\text{ V}.$$\nSekundärströmmen är $I_2 = \\dfrac{U_2}{R} = \\dfrac{${sv(u2, 2)}}{${sv(r, 1)}} = ${sv(i2, 2)}\\text{ A}$.\nFör en ideal transformator gäller $U_1 I_1 = U_2 I_2$, vilket ger:\n$$I_1 = I_2 \\cdot \\dfrac{N_2}{N_1} = ${sv(i2, 2)} \\cdot \\dfrac{${n2}}{${n1}} \\approx ${sv(i1, 3)}\\text{ A}.$$`,
        grading:
          'E: Beräknar sekundärspänningen U2 korrekt (+1 E).\nC: Beräknar sekundärströmmen I2 och primärströmmen I1 korrekt (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-elmag-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_ELMAG,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const uAcc = pick([800, 1200, 1600]);
      const bMt = 2.5;
      const bTesla = bMt * 1e-3;
      const eCharge = 1.602e-19;
      const mElec = 9.109e-31;
      const v = Math.sqrt((2 * eCharge * uAcc) / mElec);
      const rCm = ((mElec * v) / (eCharge * bTesla)) * 100;
      return {
        id: uid('fy2-elmag-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_ELMAG,
        level: 'A',
        category: 'Problemlösning',
        prompt: `Elektroner accelereras från vila av spänningen $U = ${uAcc}\\text{ V}$ och kommer därefter in rakt åt höger i ett homogent magnetfält med flödestätheten $B = ${sv(bMt, 1)}\\text{ mT}$, vars fältlinjer är riktade rakt in i pappret.\na) Beräkna elektronernas fart $v$ när de lämnar accelerationsfältet.\nb) Beräkna krökningsradien $r$ (i cm) för elektronernas bana i magnetfältet, och ange om elektronerna avlänkas uppåt eller nedåt i papprets plan.`,
        shortAnswer: `a) $${sv(v / 1e7, 2)} \\cdot 10^7\\text{ m/s}$  b) $r \\approx ${sv(rCm, 1)}\\text{ cm}$; avlänkas nedåt`,
        solution: `a) Energiprincipen $e U = \\dfrac{m_e v^2}{2}$ ger:\n$$v = \\sqrt{\\dfrac{2 e U}{m_e}} = \\sqrt{\\dfrac{2 \\cdot 1{,}602 \\cdot 10^{-19} \\cdot ${uAcc}}{9{,}109 \\cdot 10^{-31}}} \\approx ${sv(v / 1e7, 2)} \\cdot 10^7\\text{ m/s}.$$\nb) Den magnetiska kraften utgör centripetalkraft: $e v B = \\dfrac{m_e v^2}{r}$, vilket ger:\n$$r = \\dfrac{m_e v}{e B} = \\dfrac{9{,}109 \\cdot 10^{-31} \\cdot ${sv(v / 1e7, 2)} \\cdot 10^7}{1{,}602 \\cdot 10^{-19} \\cdot ${sv(bMt, 1)} \\cdot 10^{-3}} \\approx ${sv(rCm / 100, 3)}\\text{ m} \\approx ${sv(rCm, 1)}\\text{ cm}.$$\nEnligt högerhandsregeln skulle en positiv laddning som rör sig åt höger i ett inåtriktat magnetfält påverkas av en kraft uppåt. Eftersom elektronen är negativt laddad blir kraften motriktad, dvs. elektronerna avlänkas nedåt.`,
        grading:
          'E: Beräknar elektronernas fart efter accelerationen i a) (+1 E).\nC: Bestämmer banradien med evB = mv²/r (+1 C).\nA: Anger och motiverar avlänkningsriktningen med hänsyn till elektronens negativa laddning (+2 A).',
        points: { e: 1, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 10. Ljus och optik (4 mallar) ---
  {
    id: 'fy2-optik-e-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_OPTIK,
    level: 'E',
    category: 'Standard',
    generate() {
      const a1 = pick([30, 40, 50]);
      const n2 = 1.52;
      const a2 =
        (Math.asin(Math.sin((a1 * Math.PI) / 180) / n2) * 180) / Math.PI;
      return {
        id: uid('fy2-optik-e-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_OPTIK,
        level: 'E',
        category: 'Standard',
        prompt: `En ljusstråle infaller från luft ($n_1 = 1{,}00$) mot en plan glasplatta ($n_2 = 1{,}52$) med infallsvinkeln $\\alpha_1 = ${a1}^\\circ$. Beräkna brytningsvinkeln $\\alpha_2$ i glaset.`,
        shortAnswer: `$${sv(a2, 1)}^\\circ$`,
        solution: `Brytningslagen $n_1 \\sin\\alpha_1 = n_2 \\sin\\alpha_2$ ger:\n$$\\sin\\alpha_2 = \\dfrac{1{,}00 \\cdot \\sin(${a1}^\\circ)}{1{,}52} \\approx ${sv(Math.sin((a1 * Math.PI) / 180) / n2, 4)} \\Rightarrow \\alpha_2 \\approx ${sv(a2, 1)}^\\circ.$$`,
        grading:
          'E: Ställer upp Snells lag och beräknar brytningsvinkeln korrekt (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-optik-e-2',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_OPTIK,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { medium: 'vatten', n1: 1.33 },
        { medium: 'kronglas', n1: 1.52 },
        { medium: 'diamant', n1: 2.42 },
      ]);
      const critDeg = (Math.asin(1.0 / cfg.n1) * 180) / Math.PI;
      return {
        id: uid('fy2-optik-e-2'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_OPTIK,
        level: 'E',
        category: 'Standard',
        prompt: `Beräkna gränsvinkeln för totalreflektion när en ljusstråle går från ${cfg.medium} ($n_1 = ${sv(cfg.n1, 2)}$) ut i luft ($n_2 = 1{,}00$).`,
        shortAnswer: `$${sv(critDeg, 1)}^\\circ$`,
        solution: `Vid gränsvinkeln $\\alpha_g$ är brytningsvinkeln $\\alpha_2 = 90^\\circ$:\n$$n_1 \\sin\\alpha_g = n_2 \\sin 90^\\circ \\Rightarrow \\sin\\alpha_g = \\dfrac{1{,}00}{${sv(cfg.n1, 2)}} \\Rightarrow \\alpha_g \\approx ${sv(critDeg, 1)}^\\circ.$$`,
        grading:
          'E: Ställer upp villkoret för totalreflektion och beräknar gränsvinkeln (+2 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-optik-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_OPTIK,
    level: 'C',
    category: 'Standard',
    generate() {
      const linesPerMm = pick([400, 500, 600]);
      const lambdaNm = pick([532, 633, 650]);
      const dMeters = 1e-3 / linesPerMm;
      const sinAlpha = (2 * lambdaNm * 1e-9) / dMeters;
      const alphaDeg = Number(((Math.asin(sinAlpha) * 180) / Math.PI).toFixed(1));
      const calcLambdaNm =
        (dMeters * Math.sin((alphaDeg * Math.PI) / 180) * 1e9) / 2;
      return {
        id: uid('fy2-optik-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_OPTIK,
        level: 'C',
        category: 'Standard',
        prompt: `Monokromatiskt laserljus får falla vinkelrätt in mot ett optiskt gitter med $${linesPerMm}$ linjer per millimeter. Avböjningsvinkeln till andra ordningens maximum ($k = 2$) mäts till $${sv(alphaDeg, 1)}^\\circ$. Beräkna laserljusets våglängd i nm.`,
        shortAnswer: `$${sv(calcLambdaNm, 0)}\\text{ nm}$`,
        solution: `Gitterkonstanten är:\n$$d = \\dfrac{1{,}00 \\cdot 10^{-3}\\text{ m}}{${linesPerMm}} = ${sv(dMeters * 1e6, 2)}\\cdot 10^{-6}\\text{ m}.$$\nGitterformeln $d \\sin\\alpha_k = k \\lambda$ med $k = 2$ ger:\n$$\\lambda = \\dfrac{d \\sin(${sv(alphaDeg, 1)}^\\circ)}{2} \\approx ${sv(calcLambdaNm, 0)}\\text{ nm}.$$`,
        grading:
          'E: Beräknar gitterkonstanten d korrekt (+1 E).\nC: Tillämpar gitterformeln för k = 2 och anger våglängden i nm (+2 C).',
        points: { e: 1, c: 2, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-optik-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_OPTIK,
    level: 'A',
    category: 'Resonemang',
    generate() {
      const lambdaNm = pick([532, 633]);
      const dMeters = 2.0e-6;
      const kMaxReal = dMeters / (lambdaNm * 1e-9);
      const kMaxInt = Math.floor(kMaxReal);
      const totalMaxima = 2 * kMaxInt + 1;
      return {
        id: uid('fy2-optik-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_OPTIK,
        level: 'A',
        category: 'Resonemang',
        prompt: `Laserljus med våglängden $\\lambda = ${lambdaNm}\\text{ nm}$ får falla vinkelrätt in mot ett gitter med $500$ linjer per millimeter.\na) Hur många ljusstarka maxima (inklusive centralmaximum) kan totalt uppstå bakom gittret? Motivera med beräkning.\nb) Om hela uppställningen i stället sänks ned i vatten ($n = 1{,}33$), blir avböjningsvinkeln till första ordningens maximum större eller mindre? Motivera fysikaliskt.`,
        shortAnswer: `a) $${totalMaxima}$ maxima ($k_{\\max} = ${kMaxInt}$)  b) Vinkeln blir mindre eftersom våglängden $\\lambda_n = \\lambda / n$ minskar i vatten`,
        solution: `a) Gitterkonstanten är $d = \\dfrac{1{,}00 \\cdot 10^{-3}}{500} = 2{,}00 \\cdot 10^{-6}\\text{ m}$.\nGitterformeln $d \\sin\\alpha_k = k \\lambda$ kräver att $\\sin\\alpha_k < 1$, dvs. $\\alpha_k < 90^\\circ$:\n$$k < \\dfrac{d}{\\lambda} = \\dfrac{2{,}00 \\cdot 10^{-6}}{${lambdaNm} \\cdot 10^{-9}} \\approx ${sv(kMaxReal, 2)}.$$\nHögsta möjliga ordning är alltså $k_{\\max} = ${kMaxInt}$. Eftersom maxima uppstår symmetriskt på båda sidor om centralmaximum ($k = 0$) blir det totala antalet maxima $2 \\cdot ${kMaxInt} + 1 = ${totalMaxima}$.\nb) I vatten minskar ljusets våglängd till $\\lambda_{\\text{vatten}} = \\dfrac{\\lambda}{n}$. Enligt $\\sin\\alpha_1 = \\dfrac{\\lambda_{\\text{vatten}}}{d}$ blir därför $\\sin\\alpha_1$ och därmed avböjningsvinkeln $\\alpha_1$ mindre.`,
        grading:
          'C: Beräknar högsta ordningen k_max via villkoret sin α < 1 (+1 C).\nA: Anger totalt antal maxima (inklusive centralmaximum) och förklarar fysikaliskt hur brytningsindex påverkar våglängd och avböjningsvinkel (+2 A).',
        points: { e: 0, c: 1, a: 2 },
        source: 'builtin',
      };
    },
  },

  // --- 11. Kvant- och atomfysik (4 mallar) ---
  {
    id: 'fy2-kvant-e-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KVANT,
    level: 'E',
    category: 'Standard',
    generate() {
      const lambdaNm = pick([450, 532, 650]);
      const eJoule = (6.626e-34 * 2.998e8) / (lambdaNm * 1e-9);
      const eEv = eJoule / 1.602e-19;
      return {
        id: uid('fy2-kvant-e-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KVANT,
        level: 'E',
        category: 'Standard',
        prompt: `En laser sänder ut ljus med våglängden $\\lambda = ${lambdaNm}\\text{ nm}$. Beräkna energin hos en foton i detta ljus. Svara i elektronvolt (eV).`,
        shortAnswer: `$${sv(eEv, 2)}\\text{ eV}$`,
        solution: `Fotonenergin ges av $E = \\dfrac{h c}{\\lambda}$:\n$$E = \\dfrac{6{,}626 \\cdot 10^{-34} \\cdot 2{,}998 \\cdot 10^8}{${lambdaNm} \\cdot 10^{-9}} \\approx ${sv(eJoule * 1e19, 2)} \\cdot 10^{-19}\\text{ J}.$$\nOmvandling till elektronvolt ($1\\text{ eV} = 1{,}602 \\cdot 10^{-19}\\text{ J}$) ger:\n$$E = \\dfrac{${sv(eJoule * 1e19, 2)} \\cdot 10^{-19}}{1{,}602 \\cdot 10^{-19}} \\approx ${sv(eEv, 2)}\\text{ eV}.$$`,
        grading:
          'E: Beräknar fotonenergin i joule korrekt (+1 E).\nE: Omvandlar energin till elektronvolt (eV) (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kvant-e-2',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KVANT,
    level: 'E',
    category: 'Standard',
    generate() {
      const cfg = pick([
        { nFrom: 3, eFrom: -1.51, nTo: 2, eTo: -3.4 },
        { nFrom: 4, eFrom: -0.85, nTo: 2, eTo: -3.4 },
        { nFrom: 3, eFrom: -1.51, nTo: 1, eTo: -13.6 },
      ]);
      const dEev = cfg.eFrom - cfg.eTo;
      const dEj = dEev * 1.602e-19;
      const lambdaNm = ((6.626e-34 * 2.998e8) / dEj) * 1e9;
      return {
        id: uid('fy2-kvant-e-2'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KVANT,
        level: 'E',
        category: 'Standard',
        prompt: `En elektron i en väteatom övergår från energinivån $E_${cfg.nFrom} = ${sv(cfg.eFrom, 2)}\\text{ eV}$ till den lägre nivån $E_${cfg.nTo} = ${sv(cfg.eTo, 2)}\\text{ eV}$. Beräkna den utsända fotonens våglängd i nm.`,
        shortAnswer: `$${sv(lambdaNm, 0)}\\text{ nm}$`,
        solution: `Fotonens energi motsvarar energiskillnaden:\n$$\\Delta E = E_${cfg.nFrom} - E_${cfg.nTo} = ${sv(cfg.eFrom, 2)} - (${sv(cfg.eTo, 2)}) = ${sv(dEev, 2)}\\text{ eV} = ${sv(dEev, 2)} \\cdot 1{,}602 \\cdot 10^{-19}\\text{ J}.$$\nUr $\\Delta E = \\dfrac{h c}{\\lambda}$ fås våglängden:\n$$\\lambda = \\dfrac{6{,}626 \\cdot 10^{-34} \\cdot 2{,}998 \\cdot 10^8}{${sv(dEj * 1e19, 2)} \\cdot 10^{-19}} \\approx ${sv(lambdaNm, 0)}\\text{ nm}.$$`,
        grading:
          'E: Bestämmer fotonenergin utifrån energinivåerna (+1 E).\nE: Beräknar våglängden i nm med korrekt enhetsomvandling (+1 E).',
        points: { e: 2, c: 0, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kvant-c-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KVANT,
    level: 'C',
    category: 'Standard',
    generate() {
      const beta = pick([0.96, 0.98, 0.99]);
      const t0Us = 2.2;
      const gamma = 1 / Math.sqrt(1 - beta * beta);
      const tEarthUs = gamma * t0Us;
      const distKm = (beta * 2.998e8 * tEarthUs * 1e-6) / 1000;
      return {
        id: uid('fy2-kvant-c-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KVANT,
        level: 'C',
        category: 'Standard',
        prompt: `En myon som bildas högt upp i jordens atmosfär rör sig nedåt med farten $v = ${sv(beta, 2)}c$. Myonens medellivslängd i vila är $\\Delta t_0 = 2{,}2\\;\\mu\\text{s}$. Beräkna myonens livslängd mätt från jorden samt hur lång sträcka myonen hinner färdas i jordens referenssystem innan den sönderfaller.`,
        shortAnswer: `$\\Delta t \\approx ${sv(tEarthUs, 1)}\\;\\mu\\text{s}$, sträcka $s \\approx ${sv(distKm, 1)}\\text{ km}$`,
        solution: `Lorentzfaktorn blir:\n$$\\gamma = \\dfrac{1}{\\sqrt{1 - ${sv(beta, 2)}^2}} \\approx ${sv(gamma, 2)}.$$\nTidsdilatationen ger livslängden i jordens referenssystem:\n$$\\Delta t = \\gamma \\cdot \\Delta t_0 = ${sv(gamma, 2)} \\cdot 2{,}2\\;\\mu\\text{s} \\approx ${sv(tEarthUs, 1)}\\;\\mu\\text{s}.$$\nSträckan myonen färdas är:\n$$s = v \\cdot \\Delta t = ${sv(beta, 2)} \\cdot 2{,}998 \\cdot 10^8 \\cdot ${sv(tEarthUs, 1)} \\cdot 10^{-6} \\approx ${sv(distKm * 1000, 0)}\\text{ m} \\approx ${sv(distKm, 1)}\\text{ km}.$$`,
        grading:
          'E: Beräknar Lorentzfaktorn γ och livslängden i jordens referenssystem (+1 E).\nC: Beräknar den tillryggalagda sträckan i km (+1 C).',
        points: { e: 1, c: 1, a: 0 },
        source: 'builtin',
      };
    },
  },
  {
    id: 'fy2-kvant-a-1',
    course: COURSE_FY2,
    part: 'Delprov B',
    topic: T2_KVANT,
    level: 'A',
    category: 'Problemlösning',
    generate() {
      const euEv = pick([2.1, 2.3, 2.45]);
      const lambdaNm = pick([250, 280, 300]);
      const ePhotonJ = (6.626e-34 * 2.998e8) / (lambdaNm * 1e-9);
      const euJ = euEv * 1.602e-19;
      const ekMaxJ = ePhotonJ - euJ;
      const u0 = ekMaxJ / 1.602e-19;
      const vMax = Math.sqrt((2 * ekMaxJ) / 9.109e-31);
      return {
        id: uid('fy2-kvant-a-1'),
        course: COURSE_FY2,
        part: 'Delprov B',
        topic: T2_KVANT,
        level: 'A',
        category: 'Problemlösning',
        prompt: `En metallyta med utträdesarbetet $E_u = ${sv(euEv, 2)}\\text{ eV}$ belyses med ultraviolett ljus av våglängden $\\lambda = ${lambdaNm}\\text{ nm}$.\na) Beräkna de fotoelektriska elektronernas maximala hastighet $v_{\\max}$.\nb) Vilken motspänning $U_0$ krävs för att bromsa upp samtliga fotoelektroner?`,
        shortAnswer: `a) $${sv(vMax / 1e5, 2)} \\cdot 10^5\\text{ m/s}$  b) $${sv(u0, 2)}\\text{ V}$`,
        solution: `a) Fotonenergin är:\n$$E_{\\text{foton}} = \\dfrac{h c}{\\lambda} = \\dfrac{6{,}626 \\cdot 10^{-34} \\cdot 2{,}998 \\cdot 10^8}{${lambdaNm} \\cdot 10^{-9}} \\approx ${sv(ePhotonJ * 1e19, 2)} \\cdot 10^{-19}\\text{ J}.$$\nUtträdesarbetet i joule är $E_u = ${sv(euEv, 2)} \\cdot 1{,}602 \\cdot 10^{-19} \\approx ${sv(euJ * 1e19, 2)} \\cdot 10^{-19}\\text{ J}$.\nFotoelektriska effekten $E_{\\text{foton}} = E_u + E_{k,\\max}$ ger:\n$$E_{k,\\max} = (${sv(ePhotonJ * 1e19, 2)} - ${sv(euJ * 1e19, 2)}) \\cdot 10^{-19} = ${sv(ekMaxJ * 1e19, 2)} \\cdot 10^{-19}\\text{ J}.$$\nUr $E_{k,\\max} = \\dfrac{m_e v_{\\max}^2}{2}$ fås:\n$$v_{\\max} = \\sqrt{\\dfrac{2 \\cdot ${sv(ekMaxJ * 1e19, 2)} \\cdot 10^{-19}}{9{,}109 \\cdot 10^{-31}}} \\approx ${sv(vMax / 1e5, 2)} \\cdot 10^5\\text{ m/s}.$$\nb) Sambandet $e \\cdot U_0 = E_{k,\\max}$ ger motspänningen $U_0 \\approx ${sv(u0, 2)}\\text{ V}$.`,
        grading:
          'E: Beräknar fotonenergin och omvandlar utträdesarbetet till samma enhet (+1 E).\nC: Bestämmer elektronernas maximala rörelseenergi och motspänning U0 (+1 C).\nA: Beräknar elektronernas maximala hastighet korrekt (+2 A).',
        points: { e: 1, c: 1, a: 2 },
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
              isCalculatorAllowed({ part: t.part } as MathTask) ===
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