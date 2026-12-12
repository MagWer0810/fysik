export type CourseName = 'Fysik 1b' | 'Fysik 2';

export const DEFAULT_COURSE: CourseName = 'Fysik 1b';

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
    id: 'Fysik 1b',
    shortTitle: 'Fysik 1b',
    badge: 'Fysik 1b',
    hasNationalExam: false,
    description:
      'Krafter och rörelse, vridmoment, tryck, allmänna gaslagen, energi och termodynamik, elektricitet, standardmodellen samt kärnfysik.',
    topics: [
      {
        title: 'Rörelse och krafter',
        desc: 'Likformig och likformigt accelererad rätlinjig rörelse, krafter, impuls och rörelsemängd, vridmoment och jämvikt, tryck, Arkimedes princip samt allmänna gaslagen.',
      },
      {
        title: 'Energi och energiresurser',
        desc: 'Mekanisk energi, energiprincipen, arbete, effekt och verkningsgrad samt omvandling, nyttjande, lagring och hållbar energiresursanvändning.',
      },
      {
        title: 'Termodynamik',
        desc: 'Termisk energi, värme, temperatur, specifik värmekapacitet och fasomvandlingar.',
      },
      {
        title: 'Elektricitet',
        desc: 'Elektrisk laddning, homogena elektriska fält, spänning, ström, resistans, elektriska kretsar samt huvuddragen inom det elektromagnetiska spektrumet.',
      },
      {
        title: 'Atom- och kärnfysik',
        desc: 'Huvuddragen i standardmodellen, kärnreaktioner, fusion och fission, bindningsenergi, massaenergiekvivalensen, radioaktivt sönderfall, halveringstid, aktivitet och stråldos.',
      },
      {
        title: 'Fysikens karaktär och arbetsmetoder',
        desc: 'Experiment, regressionsanalys, analys av grafer, storleksuppskattningar, enhetsanalys, mätnoggrannhet, modeller samt fysiken i omvärlden.',
      },
    ],
  },
  {
    id: 'Fysik 2',
    shortTitle: 'Fysik 2',
    badge: 'Fysik 2',
    hasNationalExam: false,
    description:
      'Tvådimensionell rörelse, svängningar och vågor, elektromagnetism och induktion, kvantfysik och relativitet samt astrofysik och strålningsbalans.',
    topics: [
      {
        title: 'Rörelse och krafter i två dimensioner',
        desc: 'Centralrörelse samt tvådimensionell rörelse i gravitationsfält och i elektriska fält.',
      },
      {
        title: 'Svängningar och vågor',
        desc: 'Harmonisk svängning, vågrörelsers utbredning, brytning, diffraktion, interferens, stående vågor, resonans och akustik.',
      },
      {
        title: 'Elektromagnetism och induktion',
        desc: 'Elektriska och magnetiska fält, laddade partiklars rörelse i fält, elektromagnetisk induktion samt växelström i generatorer och transformatorer.',
      },
      {
        title: 'Kvantfysik och relativitet',
        desc: 'Fotoelektrisk effekt, fotoner, våg-partikeldualism, atomers elektronstruktur, absorptions- och emissionsspektra samt speciella relativitetsteorin.',
      },
      {
        title: 'Astrofysik och kosmologi',
        desc: 'Temperaturstrålning och jordens strålningsbalans, elektromagnetisk strålning från stjärnor, stjärnbildning, exoplaneter och universums utveckling.',
      },
      {
        title: 'Fysikens karaktär och arbetsmetoder',
        desc: 'Experiment, regressionsanalys, analys av grafer, storleksuppskattningar, enhetsanalys, mätnoggrannhet, felberäkningar, modeller samt fysiken i omvärlden.',
      },
    ],
  },
];

export type ExamPart = 'Delprov A' | 'Delprov B' | 'Delprov C';

export const EXAM_PARTS: ExamPart[] = ['Delprov A', 'Delprov B'];

export type TopicArea = string;

export type GradeLevel = 'E' | 'C' | 'A';

export type TaskCategory =
  | 'Standard'
  | 'Problemlösning'
  | 'Förståelse'
  | 'Resonemang';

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
  source?: 'builtin' | 'supabase' | 'local';
  createdAt?: string;
}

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
  void task;
  return true;
}