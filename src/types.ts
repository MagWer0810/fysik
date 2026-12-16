export type CourseName =
  | 'Fysik nivå 1b'
  | 'Fysik nivå 2';

export const DEFAULT_COURSE: CourseName = 'Fysik nivå 1b';

export interface CourseTopicInfo {
  title: string;
  desc: string;
}

export interface CourseDefinition {
  id: CourseName;
  shortTitle: string;
  badge: string;
  hasNationalExam: boolean;
  description: string;
  topics: CourseTopicInfo[];
}

export const COURSE_CATALOG: CourseDefinition[] = [
  {
    id: 'Fysik nivå 1b',
    shortTitle: 'Fysik nivå 1b',
    badge: 'Nivå 1b',
    hasNationalExam: false,
    description:
      'Rörelse och krafter, tryck och Arkimedes princip, energi och arbete, termodynamik, likströmskretsar, kärnfysik, klimat samt vetenskaplig metod.',
    topics: [
      {
        title: 'Rörelse och krafter',
        desc: 'Likformig och likformigt föränderlig rätlinjig rörelse, fritt fall, Newtons lagar, kraftresultant, friktion, tyngdkraft, tryck och Arkimedes princip.',
      },
      {
        title: 'Tryck och Arkimedes princip',
        desc: 'Tryck i fasta ämnen, gastryck och lufttryck, hydrostatiskt tryck, Pascals princip samt Arkimedes princip och lyftkraft.',
      },
      {
        title: 'Energi och arbete',
        desc: 'Mekaniskt arbete, kinetisk och potentiell energi, energiprincipen, effekt samt verkningsgrad.',
      },
      {
        title: 'Termodynamik',
        desc: 'Temperatur, inre energi, specifik värmekapacitet, fasövergångar, ideala gaslagen samt termodynamikens huvudsatser.',
      },
      {
        title: 'Ellära och likströmskretsar',
        desc: 'Elektrisk laddning, fältstyrka, spänning, ström, resistans, Ohms och Kirchhoffs lagar, elektrisk effekt samt serie- och parallellkoppling.',
      },
      {
        title: 'Kärnfysik och strålning',
        desc: 'Atomkärnans uppbyggnad, isotoper, radioaktivt sönderfall, halveringstid, bindningsenergi, fission, fusion och joniserande strålning.',
      },
      {
        title: 'Klimat och vetenskaplig metod',
        desc: 'Energikällor, strålningsbalans och växthuseffekten samt mätosäkerhet, SI-enheter, värdesiffror och modelltänkande.',
      },
    ],
  },
  {
    id: 'Fysik nivå 2',
    shortTitle: 'Fysik nivå 2',
    badge: 'Nivå 2',
    hasNationalExam: false,
    description:
      'Tvådimensionell rörelse, svängningar och vågor, elektromagnetism, optik samt kvant- och atomfysik.',
    topics: [
      {
        title: 'Kaströrelse och centralrörelse',
        desc: 'Tvådimensionell rörelse, kaströrelse i tyngdfält, likformig cirkulär centralrörelse, centripetalkraft, vridmoment och gravitation.',
      },
      {
        title: 'Svängningar och vågor',
        desc: 'Harmonisk svängningsrörelse, fjäder- och matematisk pendel, mekaniska vågor, interferens, diffraktion, stående vågor, ljud och Dopplereffekten.',
      },
      {
        title: 'Elektromagnetism',
        desc: 'Magnetfält kring ledare och spolar, magnetisk kraft på laddning och strömförande ledare, elektromagnetisk induktion, Lenz lag, generatorer och transformatorer.',
      },
      {
        title: 'Ljus och optik',
        desc: 'Reflektion, brytningslagen, totalreflektion, interferens i dubbelspalt och gitter samt det elektromagnetiska spektrumet.',
      },
      {
        title: 'Kvant- och atomfysik',
        desc: 'Fotoelektriska effekten, våg-partikeldualism, de Broglie-våglängd, atomens energinivåer, spektrallinjer samt introduktion till relativitetsteori.',
      },
    ],
  },
];

export type ExamPart = 'Delprov A' | 'Delprov B' | 'Delprov C';

export const EXAM_PARTS: ExamPart[] = ['Delprov A', 'Delprov B'];

export type TopicArea = string;

export type GradeLevel = 'E' | 'C' | 'A';

export type TaskCategory = 'Standard' | 'Problemlösning' | 'Förståelse' | 'Resonemang';

export interface PointsBreakdown {
  e: number;
  c: number;
  a: number;
}

export interface MathTask {
  id: string;
  course?: CourseName;
  part: ExamPart;
  topic: TopicArea;
  subtopic?: string;
  level: GradeLevel;
  category: TaskCategory;
  prompt: string;
  hint?: string;
  shortAnswer: string;
  solution: string;
  grading: string;
  points: PointsBreakdown;
  calculatorAllowed?: boolean;
  isExamOnly?: boolean;
  source?: 'builtin' | 'supabase' | 'local';
  createdAt?: string;
}

export type PhysicsTask = MathTask;

export function getTopicDisplayLabel(
  _course: CourseName | undefined,
  topicTitle: string
): string {
  return topicTitle;
}

export function normalizeExamPart(raw?: string): ExamPart {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (cleaned === 'delprov a' || cleaned === 'del a') {
    return 'Delprov A';
  }
  if (
    cleaned === 'delprov b' ||
    cleaned === 'del b' ||
    cleaned === 'delprov c' ||
    cleaned === 'del c' ||
    cleaned === 'delprov d' ||
    cleaned === 'del d'
  ) {
    return 'Delprov B';
  }
  return 'Delprov A';
}

export function isCalculatorAllowed(
  task: Pick<MathTask, 'part' | 'calculatorAllowed'>
): boolean {
  if (typeof task.calculatorAllowed === 'boolean') {
    return task.calculatorAllowed;
  }
  const normalized = normalizeExamPart(task.part);
  return normalized === 'Delprov B' || normalized === 'Delprov C';
}