import type { CourseName, MathTask } from '../types';

function buildSearchText(
  task: Pick<MathTask, 'prompt' | 'solution' | 'shortAnswer'>
): string {
  return `${task.prompt ?? ''} ${task.solution ?? ''} ${task.shortAnswer ?? ''}`.toLowerCase();
}

const COURSE_TOPIC_SUBTOPICS: Partial<
  Record<CourseName, Record<string, string[]>>
> = {
  'Fysik nivå 1b': {
    'Rörelse och krafter': [
      'Likformig och likformigt föränderlig rörelse',
      'Newtons lagar och krafter',
      'Rörelsemängd och impuls',
      'Vridmoment och jämvikt',
    ],
    'Tryck och Arkimedes princip': [
      'Tryck i fasta ämnen och gaser',
      'Hydrostatiskt tryck och Pascals princip',
      'Arkimedes princip och lyftkraft',
    ],
    'Energi och arbete': [
      'Mekaniskt arbete och effekt',
      'Kinetisk och potentiell energi',
    ],
    Termodynamik: [
      'Värmekapacitet och fasövergångar',
      'Ideala gaslagen',
    ],
    'Ellära och likströmskretsar': [
      'Elektriska fält och laddning',
      'Ohms lag och likströmskretsar',
    ],
    'Kärnfysik och strålning': [
      'Radioaktivt sönderfall och halveringstid',
      'Kärnenergi och strålningsdos',
    ],
    'Klimat och vetenskaplig metod': [
      'Strålningsbalans och klimat',
      'Mätosäkerhet, enheter och prefix',
    ],
  },
  'Fysik nivå 2': {
    'Kaströrelse och centralrörelse': [
      'Kaströrelse',
      'Centralrörelse och gravitation',
    ],
    'Svängningar och vågor': [
      'Harmonisk svängning och pendel',
      'Vågor, ljud och Dopplereffekten',
    ],
    Elektromagnetism: [
      'Magnetfält och magnetisk kraft',
      'Induktion och transformator',
    ],
    'Ljus och optik': [
      'Brytning och totalreflektion',
      'Interferens och gitter',
    ],
    'Kvant- och atomfysik': [
      'Fotoner och fotoelektriska effekten',
      'Atomfysik och spektra',
      'Relativitetsteori',
    ],
  },
};

const GENERIC_TOPIC_SUBTOPICS: Record<string, string[]> = {
  'Rörelse och krafter': [
    'Likformig och likformigt föränderlig rörelse',
    'Newtons lagar och krafter',
    'Rörelsemängd och impuls',
    'Vridmoment och jämvikt',
  ],
  'Tryck och Arkimedes princip': [
    'Tryck i fasta ämnen och gaser',
    'Hydrostatiskt tryck och Pascals princip',
    'Arkimedes princip och lyftkraft',
  ],
  'Energi och arbete': [
    'Mekaniskt arbete och effekt',
    'Kinetisk och potentiell energi',
  ],
  Termodynamik: [
    'Värmekapacitet och fasövergångar',
    'Ideala gaslagen',
  ],
  'Ellära och likströmskretsar': [
    'Elektriska fält och laddning',
    'Ohms lag och likströmskretsar',
  ],
  'Kärnfysik och strålning': [
    'Radioaktivt sönderfall och halveringstid',
    'Kärnenergi och strålningsdos',
  ],
  'Klimat och vetenskaplig metod': [
    'Strålningsbalans och klimat',
    'Mätosäkerhet, enheter och prefix',
  ],
  'Kaströrelse och centralrörelse': [
    'Kaströrelse',
    'Centralrörelse och gravitation',
  ],
  'Svängningar och vågor': [
    'Harmonisk svängning och pendel',
    'Vågor, ljud och Dopplereffekten',
  ],
  Elektromagnetism: [
    'Magnetfält och magnetisk kraft',
    'Induktion och transformator',
  ],
  'Ljus och optik': [
    'Brytning och totalreflektion',
    'Interferens och gitter',
  ],
  'Kvant- och atomfysik': [
    'Fotoner och fotoelektriska effekten',
    'Atomfysik och spektra',
    'Relativitetsteori',
  ],
};

/**
 * Returnerar momenten för ett givet ämnesområde och kurs.
 */
export function getSubtopicsForTopic(
  topic: string,
  course?: CourseName,
  existingTasks?: MathTask[]
): string[] {
  const courseDefined = course
    ? COURSE_TOPIC_SUBTOPICS[course]?.[topic]
    : undefined;

  if (courseDefined) {
    return [...courseDefined];
  }

  const result: string[] = [];
  const seen = new Set<string>();

  const addUnique = (name?: string) => {
    const cleaned = (name ?? '').trim();
    if (!cleaned || seen.has(cleaned)) return;
    seen.add(cleaned);
    result.push(cleaned);
  };

  const baseList = GENERIC_TOPIC_SUBTOPICS[topic] ?? [];
  for (const item of baseList) {
    addUnique(item);
  }

  if (existingTasks && result.length === 0) {
    for (const t of existingTasks) {
      if (t.topic !== topic) continue;
      if (course && t.course && t.course !== course) continue;
      addUnique(getTaskSubtopic(t));
    }
  }

  return result;
}

function classifyTaskText(
  task: Pick<
    MathTask,
    'course' | 'topic' | 'prompt' | 'solution' | 'shortAnswer'
  >,
  allowedSet?: Set<string>
): string {
  const topic = (task.topic ?? '').trim();
  const topicLower = topic.toLowerCase();
  const text = buildSearchText(task);
  const isAllowed = (candidate: string) =>
    !allowedSet || allowedSet.has(candidate);

  // --- RÖRELSE OCH KRAFTER ---
  if (topicLower.includes('rörelse och krafter')) {
    if (
      isAllowed('Vridmoment och jämvikt') &&
      /\b(?:vridmoment|hävarmsprincip|jämvikt|tyngdpunkt|kraftmoment|hävstång)/.test(
        text
      )
    ) {
      return 'Vridmoment och jämvikt';
    }
    if (
      isAllowed('Rörelsemängd och impuls') &&
      /\b(?:rörelsemängd|impuls|stöt|kollision|rekyl)/.test(text)
    ) {
      return 'Rörelsemängd och impuls';
    }
    if (
      isAllowed('Newtons lagar och krafter') &&
      /\b(?:kraft|friktion|normalkraft|tyngdkraft|fjäder|hooke|newton|resultant|lutande plan|spännkraft)/.test(
        text
      )
    ) {
      return 'Newtons lagar och krafter';
    }
    return 'Likformig och likformigt föränderlig rörelse';
  }

  // --- TRYCK OCH ARKIMEDES PRINCIP ---
  if (topicLower.includes('tryck') || topicLower.includes('arkimedes')) {
    if (
      isAllowed('Arkimedes princip och lyftkraft') &&
      /\b(?:arkimedes|lyftkraft|flyter|sjunker|undanträngd|flytkraft|ubåt|isberg|ballong)/.test(
        text
      )
    ) {
      return 'Arkimedes princip och lyftkraft';
    }
    if (
      isAllowed('Hydrostatiskt tryck och Pascals princip') &&
      /\b(?:hydrostatisk|vätskepelare|pascal|hydraul|djup|havsytan|vattenytan|manometer|barometer|kvicksilver)/.test(
        text
      )
    ) {
      return 'Hydrostatiskt tryck och Pascals princip';
    }
    return 'Tryck i fasta ämnen och gaser';
  }

  // --- ENERGI OCH ARBETE ---
  if (topicLower.includes('energi och arbete')) {
    if (
      isAllowed('Mekaniskt arbete och effekt') &&
      /\b(?:arbete|effekt|verkningsgrad|watt|kilowatt|megawatt|kran|motor|hiss)/.test(
        text
      )
    ) {
      return 'Mekaniskt arbete och effekt';
    }
    return 'Kinetisk och potentiell energi';
  }

  // --- TERMODYNAMIK ---
  if (topicLower.includes('termodynamik')) {
    if (
      isAllowed('Ideala gaslagen') &&
      /\b(?:gas|ideala gaslagen|tryck|volym|mol|kelvin|kolv|behållare|inre energi|tillståndsekvation)/.test(
        text
      )
    ) {
      return 'Ideala gaslagen';
    }
    return 'Värmekapacitet och fasövergångar';
  }

  // --- ELLÄRA OCH LIKSTRÖMSKRETSAR ---
  if (topicLower.includes('ellära') || topicLower.includes('likström')) {
    if (
      isAllowed('Elektriska fält och laddning') &&
      /\b(?:laddning|coulomb|elektriskt fält|elektriska fält|fältstyrka|elementarladdning|plattor|kondensator|elektron)/.test(
        text
      )
    ) {
      return 'Elektriska fält och laddning';
    }
    return 'Ohms lag och likströmskretsar';
  }

  // --- KÄRNFYSIK OCH STRÅLNING ---
  if (topicLower.includes('kärnfysik')) {
    if (
      isAllowed('Kärnenergi och strålningsdos') &&
      /\b(?:massdefekt|bindningsenergi|fission|fusion|gray|sievert|absorberad dos|ekvivalent dos|strålningsdos|mev|kärnenergi|kärnreaktion)/.test(
        text
      )
    ) {
      return 'Kärnenergi och strålningsdos';
    }
    return 'Radioaktivt sönderfall och halveringstid';
  }

  // --- KLIMAT OCH VETENSKAPLIG METOD ---
  if (topicLower.includes('klimat') || topicLower.includes('metod')) {
    if (
      isAllowed('Mätosäkerhet, enheter och prefix') &&
      /\b(?:mätosäkerhet|värdesiffr|gällande siffr|prefix|si-enhet|grundpotensform|tiopotens|modell)/.test(
        text
      )
    ) {
      return 'Mätosäkerhet, enheter och prefix';
    }
    return 'Strålningsbalans och klimat';
  }

  // --- KASTRÖRELSE OCH CENTRALRÖRELSE ---
  if (
    topicLower.includes('kaströrelse') ||
    topicLower.includes('centralrörelse')
  ) {
    if (
      isAllowed('Centralrörelse och gravitation') &&
      /\b(?:centralrörelse|centripetal|cirkulär|kurva|satellit|planet|gravitation|omloppstid|banhastighet)/.test(
        text
      )
    ) {
      return 'Centralrörelse och gravitation';
    }
    return 'Kaströrelse';
  }

  // --- SVÄNGNINGAR OCH VÅGOR ---
  if (topicLower.includes('svängningar') || topicLower.includes('vågor')) {
    if (
      isAllowed('Harmonisk svängning och pendel') &&
      /\b(?:pendel|fjäderkonstant|harmonisk|svängningstid|amplitud|svängning|resonans)/.test(
        text
      )
    ) {
      return 'Harmonisk svängning och pendel';
    }
    return 'Vågor, ljud och Dopplereffekten';
  }

  // --- ELEKTROMAGNETISM ---
  if (topicLower.includes('elektromagnetism')) {
    if (
      isAllowed('Induktion och transformator') &&
      /\b(?:induktion|inducera|flöde|lenz|faraday|transformator|generator|växelström|effektivvärde|toppvärde)/.test(
        text
      )
    ) {
      return 'Induktion och transformator';
    }
    return 'Magnetfält och magnetisk kraft';
  }

  // --- LJUS OCH OPTIK ---
  if (topicLower.includes('optik') || topicLower.includes('ljus')) {
    if (
      isAllowed('Interferens och gitter') &&
      /\b(?:interferens|gitter|dubbelspalt|gitterkonstant|maximum|minimum|diffraktion|böjning)/.test(
        text
      )
    ) {
      return 'Interferens och gitter';
    }
    return 'Brytning och totalreflektion';
  }

  // --- KVANT- OCH ATOMFYSIK ---
  if (topicLower.includes('kvant') || topicLower.includes('atom')) {
    if (
      isAllowed('Relativitetsteori') &&
      /\b(?:relativitet|tidsdilatation|längdkontraktion|lorentz|vilomassa|ljushastighet|relativistisk)/.test(
        text
      )
    ) {
      return 'Relativitetsteori';
    }
    if (
      isAllowed('Atomfysik och spektra') &&
      /\b(?:energinivå|spektr|emission|absorption|vätets|bohr|jonisation|de broglie|materievåg)/.test(
        text
      )
    ) {
      return 'Atomfysik och spektra';
    }
    return 'Fotoner och fotoelektriska effekten';
  }

  return topic || 'Allmänt';
}

function normalizeLabel(s: string): string {
  return s
    .toLowerCase()
    .replace(/[-–—&,()/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Försöker mappa ett sparat delmomentnamn
 * till ett av kursens tillåtna sammanslagna momentnamn.
 */
function matchExplicitToAllowed(
  explicit: string,
  courseAllowed: string[],
  topic: string,
  course?: CourseName
): string | undefined {
  if (!explicit) return undefined;

  // 1. Exakt match
  if (courseAllowed.includes(explicit)) return explicit;

  const expNorm = normalizeLabel(explicit);

  // 2. Case-/tecken-okänslig match
  const exactNorm = courseAllowed.find((a) => normalizeLabel(a) === expNorm);
  if (exactNorm) return exactNorm;

  // 3. Klassificera själva subtopic-strängen som om den vore uppgiftstext
  const allowedSet = new Set(courseAllowed);
  const fromText = classifyTaskText(
    {
      course,
      topic,
      prompt: explicit,
      solution: '',
      shortAnswer: '',
    },
    allowedSet
  );
  if (allowedSet.has(fromText)) return fromText;

  // 4. Delsträngsmatch om explicit är ett entydigt delord av ett tillåtet moment
  const expWords = expNorm.split(' ').filter((w) => w.length >= 4);
  if (expWords.length > 0) {
    const partialMatches = courseAllowed.filter((allowed) => {
      const aNorm = normalizeLabel(allowed);
      return expWords.every((w) =>
        aNorm.includes(w.slice(0, Math.max(4, w.length - 2)))
      );
    });
    if (partialMatches.length === 1) {
      return partialMatches[0];
    }
  }

  return undefined;
}

/**
 * Returnerar uppgiftens moment – garanterat inom kursens och
 * ämnesområdets tillåtna momentlista när en sådan finns definierad.
 */
export function getTaskSubtopic(
  task: Pick<
    MathTask,
    'course' | 'topic' | 'subtopic' | 'prompt' | 'solution' | 'shortAnswer'
  >,
  activeCourse?: CourseName
): string {
  const topic = (task.topic ?? '').trim();
  const explicit = (task.subtopic ?? '').trim();
  const effectiveCourse = activeCourse ?? task.course;
  const courseAllowed = effectiveCourse
    ? COURSE_TOPIC_SUBTOPICS[effectiveCourse]?.[topic]
    : undefined;

  if (courseAllowed && courseAllowed.length > 0) {
    const matched = matchExplicitToAllowed(
      explicit,
      courseAllowed,
      topic,
      effectiveCourse
    );
    if (matched) return matched;

    const allowedSet = new Set(courseAllowed);
    const classified = classifyTaskText(task, allowedSet);
    return allowedSet.has(classified) ? classified : courseAllowed[0];
  }

  if (explicit) return explicit;
  return classifyTaskText(task);
}