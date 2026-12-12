import {
  COURSE_CATALOG,
  DEFAULT_COURSE,
  normalizeExamPart,
  type CourseName,
  type ExamPart,
  type GradeLevel,
  type MathTask,
  type TaskCategory,
  type TopicArea,
} from '../types';

const FIGURE_BLOCK_REGEX =
  /(^[ \t]*```(?:figur(?:e)?|json)?[ \t]*\r?\n[\s\S]*?"type"\s*:\s*"(?:graph|triangle|unit-circle)"[\s\S]*?```[ \t]*$|^[ \t]*```figur(?:e)?[ \t]*\r?\n[\s\S]*?```[ \t]*$)/gim;

export function detectCourse(
  raw: string,
  fallback: CourseName = DEFAULT_COURSE
): CourseName {
  if (/\bfysik\s*(?:nivå\s*)?2\b|\bfy\s*2\b/i.test(raw)) return 'Fysik 2';
  if (/\bfysik\s*(?:nivå\s*)?1\s*b?\b|\bfy\s*1\s*b?\b/i.test(raw)) {
    return 'Fysik 1b';
  }
  return fallback;
}

function detectPart(raw: string): ExamPart {
  if (/\bdelprov\s*a\b|\bdel\s*a\b/i.test(raw)) return 'Delprov A';
  if (/\bdelprov\s*[bcd]\b|\bdel\s*[bcd]\b/i.test(raw)) return 'Delprov B';

  if (/(?:digitala\s*verktyg|miniräknare|hjälpmedel)\s*:\s*ja/i.test(raw)) {
    return 'Delprov B';
  }
  if (/(?:digitala\s*verktyg|miniräknare|hjälpmedel)\s*:\s*nej/i.test(raw)) {
    return 'Delprov A';
  }

  return 'Delprov A';
}

function detectTopic(
  raw: string,
  course: CourseName = DEFAULT_COURSE
): TopicArea {
  const courseDef =
    COURSE_CATALOG.find((c) => c.id === course) ?? COURSE_CATALOG[0];
  const lowerRaw = raw.toLowerCase();

  // 1. Exakt träff på ämnesområdets titel i vald kurs
  const exactMatch = courseDef.topics.find((t) =>
    lowerRaw.includes(t.title.toLowerCase())
  );
  if (exactMatch) return exactMatch.title;

  // 2. Nyckelordsmatchning för Fysik 2 (Gy25)
  if (course === 'Fysik 2') {
    if (
      /fysikens\s*karaktär|arbetsmetod|mätosäkerhet|mätnoggrannhet|felberäkning|regressionsanalys|gällande\s*siffror|enhetsanalys|felkälla/i.test(
        raw
      )
    ) {
      return 'Fysikens karaktär och arbetsmetoder';
    }
    if (
      /astrofysik|kosmologi|stjärn|strålningsbalans|temperaturstrålning|exoplanet|hr-diagram|wien|stefan-boltzmann|rödförskjutning|hubble|big\s*bang|universum|galax|supernova|vit\s*dvärg|svart\s*hål|parsec|ljusår/i.test(
        raw
      )
    ) {
      return 'Astrofysik och kosmologi';
    }
    if (
      /kvant|relativitet|fotoelektrisk|foton|planck|utträdesarbete|tröskelfrekvens|de\s*broglie|dualism|dualitet|elektronstruktur|spektra|spektrum|bohr|compton|tidsdilatation|längdkontraktion|relativistisk/i.test(
        raw
      )
    ) {
      return 'Kvantfysik och relativitet';
    }
    if (
      /elektromagnetism|induktion|magnet|magnetiskt\s*flöde|flödestäthet|lenz|faraday|transformator|växelström|växelspänning|lorentzkraft|generator|magnetfält/i.test(
        raw
      )
    ) {
      return 'Elektromagnetism och induktion';
    }
    if (
      /svängning|våg|harmonisk|pendel|amplitud|frekvens|periodtid|våglängd|interferens|diffraktion|gitter|stående\s*våg|resonans|ljud|akustik|decibel|doppler|brytning|totalreflektion|snell/i.test(
        raw
      )
    ) {
      return 'Svängningar och vågor';
    }
    return 'Rörelse och krafter i två dimensioner';
  }

  // 3. Nyckelordsmatchning för Fysik 1b (Gy25)
  if (
    /fysikens\s*karaktär|arbetsmetod|mätosäkerhet|mätnoggrannhet|regressionsanalys|gällande\s*siffror|värdesiffror|enhetsanalys|si-enhet|felkälla/i.test(
      raw
    )
  ) {
    return 'Fysikens karaktär och arbetsmetoder';
  }
  if (
    /atom|kärnfysik|standardmodell|kvark|lepton|boson|radioaktiv|sönderfall|halveringstid|joniserande|strålning|stråldos|bindningsenergi|massaenergiekvivalens|fission|fusion|isotop|becquerel|sievert|gray/i.test(
      raw
    )
  ) {
    return 'Atom- och kärnfysik';
  }
  if (
    /termodynamik|temperatur|värme|fasomvandling|fasövergång|termisk\s*energi|värmekapacitet|smältentalpi|ångbildningsentalpi|kalorimet|celsius/i.test(
      raw
    )
  ) {
    return 'Termodynamik';
  }
  if (
    /elektricitet|elektrisk|laddning|spänning|ström|resistans|ohm|seriekoppl|parallellkoppl|krets|polspänning|coulomb|elektromagnetiska\s*spektrumet/i.test(
      raw
    )
  ) {
    return 'Elektricitet';
  }
  if (
    /energi|arbete|kinetisk|lägesenergi|rörelseenergi|potentiell|verkningsgrad|energiprincip|energiresurs|energilagring|kraftverk|kärnkraft|vattenkraft|vindkraft|solcell/i.test(
      raw
    )
  ) {
    return 'Energi och energiresurser';
  }

  return courseDef.topics[0]?.title ?? 'Rörelse och krafter';
}

function hasExplicitTopic(raw: string): boolean {
  const lowerRaw = raw.toLowerCase();
  const matchesCatalogTitle = COURSE_CATALOG.some((c) =>
    c.topics.some((t) => lowerRaw.includes(t.title.toLowerCase()))
  );
  if (matchesCatalogTitle) return true;

  return /rörelse|kraft|mekanik|hastighet|acceleration|friktion|newton|rörelsemängd|impuls|vridmoment|tryck|arkimedes|gaslagen|energi|arbete|verkningsgrad|termodynamik|temperatur|värme|fasomvandling|elektricitet|spänning|ström|resistans|ohm|spektrumet|atom|kärnfysik|standardmodell|radioaktiv|sönderfall|halveringstid|strålning|mätosäkerhet|gällande\s*siffror|kaströrelse|centralrörelse|centripetal|gravitation|svängning|våg|pendel|interferens|diffraktion|induktion|magnet|transformator|kvant|relativitet|fotoelektrisk|foton|astrofysik|kosmologi|stjärn|strålningsbalans|rödförskjutning/i.test(
    raw
  );
}

function ensureCourseTopic(
  topic: TopicArea,
  course: CourseName,
  contextText: string
): TopicArea {
  const courseDef =
    COURSE_CATALOG.find((c) => c.id === course) ?? COURSE_CATALOG[0];
  if (courseDef.topics.some((t) => t.title === topic)) {
    return topic;
  }
  return detectTopic(`${topic} ${contextText}`, course);
}

function detectLevel(raw: string): GradeLevel {
  const withoutPart = raw.replace(/\b(?:delprov\s*[a-d]|del\s*[a-d])\b/gi, '');
  if (/\bA\b/.test(withoutPart) || /nivå\s*A\b/i.test(withoutPart)) return 'A';
  if (/\bC\b/.test(withoutPart) || /nivå\s*C\b/i.test(withoutPart)) return 'C';
  return 'E';
}

function detectCategory(raw: string): TaskCategory {
  if (/problemlösning/i.test(raw)) return 'Problemlösning';
  if (/förståelse/i.test(raw)) return 'Förståelse';
  if (/resonemang/i.test(raw)) return 'Resonemang';
  return 'Standard';
}

function tryParseExplicitPoints(
  raw: string
): { e: number; c: number; a: number } | null {
  const slashMatch = raw.match(/(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)/);
  if (slashMatch) {
    return {
      e: Number(slashMatch[1]),
      c: Number(slashMatch[2]),
      a: Number(slashMatch[3]),
    };
  }

  const eMatch = raw.match(/\bE\s*[:=]?\s*(\d+)/i);
  const cMatch = raw.match(/\bC\s*[:=]?\s*(\d+)/i);
  const aMatch = raw.match(/\bA\s*[:=]?\s*(\d+)/i);
  if (eMatch || cMatch || aMatch) {
    return {
      e: eMatch ? Number(eMatch[1]) : 0,
      c: cMatch ? Number(cMatch[1]) : 0,
      a: aMatch ? Number(aMatch[1]) : 0,
    };
  }

  return null;
}

function extractInlineSlashPoints(text: string): {
  cleanedText: string;
  points: { e: number; c: number; a: number } | null;
} {
  if (!text) return { cleanedText: text, points: null };

  const mathBlocks: string[] = [];
  const masked = text.replace(
    /(^[ \t]*```(?:figur(?:e)?|json)?[ \t]*\r?\n[\s\S]*?"type"\s*:\s*"(?:graph|triangle|unit-circle)"[\s\S]*?```[ \t]*$|^[ \t]*```figur(?:e)?[ \t]*\r?\n[\s\S]*?```[ \t]*$\vert{}\$\$[\s\S]*?\$\$\vert{}\$[^$\n]+?\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/gim,
    (match) => {
      const token = `__MATH_PROTECT_${mathBlocks.length}__`;
      mathBlocks.push(match);
      return token;
    }
  );

  const inlinePtsRegex =
    /(?:[ \t]*)(?:\*{1,2}|_)?\(\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*(?:p\vert{}poäng))?\s*\)(?:\*{1,2}|_)?(?=[ \t]*$)/gim;

  let totalE = 0;
  let totalC = 0;
  let totalA = 0;
  let matchCount = 0;

  const withoutTags = masked.replace(
    inlinePtsRegex,
    (_full, eStr: string, cStr: string, aStr: string) => {
      totalE += Number(eStr);
      totalC += Number(cStr);
      totalA += Number(aStr);
      matchCount++;
      return '';
    }
  );

  if (matchCount === 0) {
    return { cleanedText: text, points: null };
  }

  const restored = withoutTags
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .replace(
      /__MATH_PROTECT_(\d+)__/g,
      (_, idx) => mathBlocks[Number(idx)] ?? ''
    );

  return {
    cleanedText: restored,
    points: { e: totalE, c: totalC, a: totalA },
  };
}

function parsePoints(
  raw: string,
  fallbackLevel: GradeLevel
): { e: number; c: number; a: number } {
  const explicit = tryParseExplicitPoints(raw);
  if (explicit) return explicit;

  if (fallbackLevel === 'A') return { e: 1, c: 1, a: 2 };
  if (fallbackLevel === 'C') return { e: 1, c: 2, a: 0 };
  return { e: 2, c: 0, a: 0 };
}

function deriveLevelFromPoints(
  points: { e: number; c: number; a: number },
  fallback: GradeLevel
): GradeLevel {
  if (points.a > 0) return 'A';
  if (points.c > 0) return 'C';
  if (points.e > 0) return 'E';
  return fallback;
}

export function cleanSvgBlocks(text: string): string {
  if (!text || !/<svg/i.test(text)) return text;

  const unwrapped = text.replace(
    /```[a-z]*\s*\r?\n?\s*(<svg[\s\S]*?<\/svg>)\s*\r?\n?```/gi,
    '$1'
  );

  return unwrapped.replace(/<svg[\s\S]*?<\/svg>/gi, (svg) =>
    svg.replace(/\r?\n\s*\r?\n+/g, '\n')
  );
}

export function cleanBulletMathAndLists(text: string): string {
  if (!text) return text;

  let cleaned = text;

  cleaned = cleaned.replace(
    /^\s*(\$\$?)\s*[-*•]?\s*\[([ xX]?)\]\s*([^\n$]+?)\s*\1\s*$/gm,
    (_, _delim, check, math) => {
      const box = /x/i.test(check) ? '☑' : '☐';
      return `- ${box} $${math.trim()}$`;
    }
  );

  cleaned = cleaned.replace(
    /^\s*[-*•]\s*\[([ xX]?)\]\s*/gm,
    (_, check) => `- ${/x/i.test(check) ? '☑' : '☐'} `
  );

  cleaned = cleaned.replace(
    /^(\s*)[-*•]\s*\r?\n+\s*\$\$([^\n$]+?)\$\$\s*\*?\s*$/gm,
    (_, indent, math) => `${indent}- $${math.trim()}$`
  );

  cleaned = cleaned.replace(
    /^(\s*)[-*•]\s*(.*?)\$\$([^\n$]+?)\$\$(.*?)\s*\*?\s*$/gm,
    (_, indent, before, math, after) =>
      `${indent}- ${before.trim() ? `${before.trim()} ` : ''}$${math.trim()}$${after.replace(/\*+$/, '')}`
  );

  cleaned = cleaned.replace(/\*+(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)\*+/g, '$1');
  cleaned = cleaned.replace(/^\s*[-*•]\s*$/gm, '');

  return cleaned.replace(/\n{3,}/g, '\n\n');
}

export function cleanMathBlankLines(text: string): string {
  if (!text) return text;

  const cleaned = text.replace(
    /(\$\$[\s\S]*?\$\$|\$[^$]+?\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g,
    (mathBlock) =>
      mathBlock.replace(
        /(?:\{\s*(?:\\_|\\llcorner|⌞)\s*\}|\\_|\\llcorner|⌞)(?:[\s\\,;~{}]|\\(?:quad|qquad|enspace|thinspace|text|mathrm|mbox|mathbf|textbf))*(?:\{\s*(?:\\_|\\llcorner|⌞)\s*\}|\\_|\\llcorner|⌞)(?:[\s\\,;~{}]|\\(?:quad|qquad|enspace|thinspace|text|mathrm|mbox|mathbf|textbf)|\{\s*(?:\\_|\\llcorner|⌞)\s*\}|\\_|\\llcorner|⌞)*/g,
        '\\;\\underline{\\hspace{1.4cm}}'
      )
  );

  return cleaned.replace(/⌞{2,}/g, '________');
}

function cleanRichText(text: string): string {
  if (!text) return text;

  const figures: string[] = [];
  const masked = text.replace(FIGURE_BLOCK_REGEX, (match) => {
    const token = `__FIGURE_BLOCK_${figures.length}__`;
    figures.push(match);
    return token;
  });

  const cleaned = cleanMathBlankLines(
    cleanBulletMathAndLists(cleanSvgBlocks(masked))
  );

  return cleaned.replace(
    /__FIGURE_BLOCK_(\d+)__/g,
    (_, i) => figures[Number(i)] || ''
  );
}

type SectionKind =
  | 'prompt'
  | 'shortAnswer'
  | 'hint'
  | 'solution'
  | 'grading'
  | 'points';

function matchSectionHeader(
  line: string
): { kind: SectionKind; rest: string } | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  let working = trimmed;
  let isMdHeading = false;
  let isBold = false;

  if (/^#{1,6}\s+/.test(working)) {
    isMdHeading = true;
    working = working.replace(/^#{1,6}\s+/, '').trim();
  } else if (/^[-*•]\s+/.test(working)) {
    working = working.replace(/^[-*•]\s+/, '').trim();
  }

  if (/^\*\*[^*]+\*\*:?$/.test(working)) {
    isBold = true;
    working = working.replace(/^\*\*|\*\*:?$/g, '').trim();
    if (trimmed.endsWith(':')) {
      working += ':';
    }
  } else if (/^\*\*([^*]+):\*\*\s*(.*)$/.test(working)) {
    const m = working.match(/^\*\*([^*]+):\*\*\s*(.*)$/);
    if (m) {
      working = `${m[1].trim()}: ${m[2]}`;
    }
  }

  const headerMatch = working.match(
    /^(Uppgift(?:stext)?|Kortfacit|Facit|Svar|Ledtråd|Steg-för-steg[-\s]?lösning|Lösningsförslag|Utförlig\s+lösning|Fullständig\s+lösning|Lösning|Bedömningsanvisning(?:ar)?|Bedömning(?:\s+E\/C\/A)?|Poäng(?:\s+och\s+nivå)?)\s*(?::\s*(.*))?$/i
  );

  if (!headerMatch) return null;

  const rawLabel = headerMatch[1].toLowerCase();
  const hasColon = working.includes(':');
  const rest = (headerMatch[2] || '').trim();

  if (!hasColon && !isMdHeading && !(isBold && !rest)) {
    return null;
  }

  if (rawLabel.startsWith('uppgift')) return { kind: 'prompt', rest };
  if (rawLabel === 'kortfacit' || rawLabel === 'facit' || rawLabel === 'svar') {
    return { kind: 'shortAnswer', rest };
  }
  if (rawLabel === 'ledtråd') return { kind: 'hint', rest };
  if (rawLabel.includes('lösning')) return { kind: 'solution', rest };
  if (rawLabel.startsWith('bedömning')) return { kind: 'grading', rest };
  if (rawLabel.startsWith('poäng')) return { kind: 'points', rest };

  return null;
}

const TOP_META_REGEX =
  /^(?:Kurs|Delprov|Del|Provdel|Område|Moment|Nivå|Kategori|Poäng(?:\s+och\s+nivå)?|Metadata|Källa|Digitala\s+verktyg)\s*:/i;

const BULLET_META_REGEX =
  /^\s*[-*•]\s*(?:\*\*)?(?:Kurs|Källa|Poäng(?:\s+och\s+nivå)?|Digitala\s+verktyg|Delprov|Del|Provdel|Område|Moment|Nivå|Kategori)\s*:(?:\*\*)?/i;

interface ExtractedFields {
  prompt: string;
  shortAnswer: string;
  hint: string;
  solution: string;
  grading: string;
  metaLines: string[];
  pointsRaw: string;
}

function extractSections(rawBody: string): ExtractedFields {
  const cleanedBody = cleanRichText(rawBody);
  const svgPlaceholders: string[] = [];
  const masked = cleanedBody.replace(
    /(^[ \t]*```(?:figur(?:e)?|json)?[ \t]*\r?\n[\s\S]*?"type"\s*:\s*"(?:graph|triangle|unit-circle)"[\s\S]*?```[ \t]*$|^[ \t]*```figur(?:e)?[ \t]*\r?\n[\s\S]*?```[ \t]*$|<svg[\s\S]*?<\/svg>)/gim,
    (match) => {
      const token = `__SVG_BLOCK_${svgPlaceholders.length}__`;
      svgPlaceholders.push(match);
      return token;
    }
  );

  const restoreSvgs = (text: string) =>
    text.replace(
      /__SVG_BLOCK_(\d+)__/g,
      (_, i) => svgPlaceholders[Number(i)] || ''
    );

  const lines = masked.split(/\r?\n/);
  const metaLines: string[] = [];
  const buckets: Record<SectionKind, string[]> = {
    prompt: [],
    shortAnswer: [],
    hint: [],
    solution: [],
    grading: [],
    points: [],
  };

  let currentSection: SectionKind = 'prompt';
  let inHeaderMeta = true;

  for (const line of lines) {
    const trimmed = line.trim();

    if (/^---+$/.test(trimmed)) {
      continue;
    }

    const cleanedMetaCandidate = trimmed
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-*•]\s+/, '')
      .replace(/\*\*/g, '');

    if (
      currentSection === 'prompt' &&
      ((inHeaderMeta && TOP_META_REGEX.test(cleanedMetaCandidate)) ||
        BULLET_META_REGEX.test(trimmed))
    ) {
      metaLines.push(cleanedMetaCandidate);
      continue;
    }

    if (
      currentSection === 'prompt' &&
      buckets.prompt.length === 0 &&
      (/^Samtliga\s+\d+\s+uppgifter\b/i.test(trimmed) ||
        /^##\s+Kategori\b/i.test(trimmed) ||
        (/^###\s+/.test(trimmed) && matchSectionHeader(trimmed) === null))
    ) {
      continue;
    }

    if (trimmed !== '') {
      inHeaderMeta = false;
    }

    const header = matchSectionHeader(line);
    if (header) {
      if (
        header.kind === 'shortAnswer' &&
        currentSection === 'solution' &&
        buckets.shortAnswer.join('').trim() !== ''
      ) {
        buckets.solution.push(line);
        continue;
      }

      currentSection = header.kind;
      if (header.rest) {
        buckets[currentSection].push(header.rest);
      }
      continue;
    }

    buckets[currentSection].push(line);
  }

  return {
    prompt: restoreSvgs(buckets.prompt.join('\n')).trim(),
    shortAnswer: restoreSvgs(buckets.shortAnswer.join('\n')).trim(),
    hint: restoreSvgs(buckets.hint.join('\n')).trim(),
    solution: restoreSvgs(buckets.solution.join('\n')).trim(),
    grading: restoreSvgs(buckets.grading.join('\n')).trim(),
    metaLines,
    pointsRaw: buckets.points.join('\n').trim(),
  };
}

function hasEmbeddedSections(text: string): boolean {
  return text.split(/\r?\n/).some((line) => matchSectionHeader(line) !== null);
}

function resolvePhysicsPartAndCalculator(
  task: Pick<MathTask, 'part' | 'calculatorAllowed' | 'course'>
): {
  part: ExamPart;
  calculatorAllowed: boolean;
} {
  const courseDef = COURSE_CATALOG.find(
    (c) => c.id === (task.course || DEFAULT_COURSE)
  );
  const normalizedPart = normalizeExamPart(task.part);
  const hasExplicitCalc = typeof task.calculatorAllowed === 'boolean';

  if (courseDef && !courseDef.hasNationalExam) {
    return {
      part: normalizedPart,
      calculatorAllowed: hasExplicitCalc ? Boolean(task.calculatorAllowed) : true,
    };
  }

  return {
    part: normalizedPart,
    calculatorAllowed: hasExplicitCalc
      ? Boolean(task.calculatorAllowed)
      : normalizedPart === 'Delprov B',
  };
}

export function normalizeTask(task: MathTask): MathTask {
  const resolvedCourse: CourseName = task.course || DEFAULT_COURSE;
  const { part: normalizedPart, calculatorAllowed: resolvedCalc } =
    resolvePhysicsPartAndCalculator({ ...task, course: resolvedCourse });
  const cleanedPrompt = cleanRichText(task.prompt);
  const inlineFromPrompt = extractInlineSlashPoints(cleanedPrompt);
  const workingPrompt = inlineFromPrompt.cleanedText;
  const cleanedShortAnswer = cleanRichText(task.shortAnswer);
  const cleanedSolution = cleanRichText(task.solution);
  const cleanedGrading = cleanRichText(task.grading);

  const hasTopOrBulletMeta =
    /^(?:#{1,6}\s+|[-*•]\s+)?(?:\*\*)?(?:Kurs|Nivå|Område|Moment|Poäng(?:\s+och\s+nivå)?|Kategori|Delprov|Del|Provdel|Metadata|Källa|Digitala\s+verktyg)(?:\*\*)?\s*:/im.test(
      workingPrompt
    ) || /^Samtliga\s+\d+\s+uppgifter\b|^##\s+Kategori\b/im.test(workingPrompt);

  if (
    !hasTopOrBulletMeta &&
    !hasEmbeddedSections(workingPrompt) &&
    !hasEmbeddedSections(cleanedShortAnswer) &&
    !hasEmbeddedSections(cleanedSolution)
  ) {
    const resolvedPoints = inlineFromPrompt.points ?? task.points;
    const resolvedLevel = inlineFromPrompt.points
      ? deriveLevelFromPoints(inlineFromPrompt.points, task.level)
      : task.level;
    const resolvedTopic = ensureCourseTopic(
      task.topic,
      resolvedCourse,
      `${task.subtopic ?? ''} ${workingPrompt}`
    );

    if (
      task.course === resolvedCourse &&
      task.part === normalizedPart &&
      task.calculatorAllowed === resolvedCalc &&
      task.topic === resolvedTopic &&
      workingPrompt === task.prompt &&
      cleanedShortAnswer === task.shortAnswer &&
      cleanedSolution === task.solution &&
      cleanedGrading === task.grading &&
      resolvedLevel === task.level &&
      resolvedPoints.e === task.points.e &&
      resolvedPoints.c === task.points.c &&
      resolvedPoints.a === task.points.a
    ) {
      return task;
    }

    return {
      ...task,
      course: resolvedCourse,
      part: normalizedPart,
      calculatorAllowed: resolvedCalc,
      topic: resolvedTopic,
      level: resolvedLevel,
      points: resolvedPoints,
      prompt: workingPrompt,
      shortAnswer: cleanedShortAnswer,
      solution: cleanedSolution,
      grading: cleanedGrading,
    };
  }

  const extracted = extractSections(workingPrompt);
  const inlineAfterExtract = extractInlineSlashPoints(extracted.prompt);
  const metaJoined = extracted.metaLines.join(' ');

  const course = /kurs\s*:/i.test(metaJoined)
    ? detectCourse(metaJoined, resolvedCourse)
    : resolvedCourse;
  const fallbackLevel = /nivå\s*:/i.test(metaJoined)
    ? detectLevel(metaJoined)
    : task.level;

  const momentLine = extracted.metaLines.find((l) => /^moment\s*:/i.test(l));
  const extractedSubtopic = momentLine
    ? momentLine.replace(/^moment\s*:\s*/i, '').trim()
    : undefined;
  const subtopic = extractedSubtopic || task.subtopic;

  const rawTopic = /(?:område|kategori)\s*:/i.test(metaJoined)
    ? detectTopic(`${metaJoined} ${subtopic ?? ''}`, course)
    : task.topic;
  const topic = ensureCourseTopic(
    rawTopic,
    course,
    `${metaJoined} ${subtopic ?? ''} ${inlineAfterExtract.cleanedText}`
  );

  const part = /(?:delprov|del|provdel|källa|digitala\s*verktyg)\s*:/i.test(
    metaJoined
  )
    ? detectPart(metaJoined)
    : normalizedPart;

  const courseDef = COURSE_CATALOG.find((c) => c.id === course);
  const calculatorAllowed =
    typeof task.calculatorAllowed === 'boolean'
      ? task.calculatorAllowed
      : courseDef && !courseDef.hasNationalExam
        ? true
        : part === 'Delprov B';

  const category = /kategori\s*:/i.test(metaJoined)
    ? detectCategory(metaJoined)
    : task.category;

  const metaPointsLine = extracted.metaLines.find((l) => /^poäng/i.test(l));
  const rawPts = extracted.pointsRaw || metaPointsLine || '';
  const explicitPts =
    (rawPts ? tryParseExplicitPoints(rawPts) : null) ??
    inlineAfterExtract.points ??
    inlineFromPrompt.points;
  const points = explicitPts
    ? explicitPts
    : rawPts
      ? parsePoints(rawPts, fallbackLevel)
      : task.points;
  const level = explicitPts
    ? deriveLevelFromPoints(explicitPts, fallbackLevel)
    : fallbackLevel;

  let shortAnswer = extracted.shortAnswer || cleanedShortAnswer;
  let solution = extracted.solution || cleanedSolution;
  let grading = extracted.grading || cleanedGrading;
  const hint = extracted.hint || task.hint;

  if (hasEmbeddedSections(shortAnswer)) {
    const sub = extractSections(`Facit: ${shortAnswer}`);
    shortAnswer = sub.shortAnswer || shortAnswer;
    if (sub.solution && !extracted.solution) solution = sub.solution;
    if (sub.grading && !extracted.grading) grading = sub.grading;
  }

  if (hasEmbeddedSections(solution)) {
    const subSol = extractSections(`Lösning:\n${solution}`);
    solution = subSol.solution || solution;
    if (subSol.grading && !extracted.grading) grading = subSol.grading;
  }

  return {
    ...task,
    course,
    part,
    calculatorAllowed,
    topic,
    ...(subtopic ? { subtopic } : {}),
    ...(hint ? { hint } : {}),
    level,
    category,
    points,
    prompt: inlineAfterExtract.cleanedText || workingPrompt,
    shortAnswer: shortAnswer || 'Se lösningsförslag.',
    solution: solution || shortAnswer,
    grading,
  };
}

interface RawTaskChunk {
  headerLine: string;
  sectionContext: string;
  docContext: string;
  body: string;
}

function splitMarkdownIntoTaskChunks(markdown: string): RawTaskChunk[] {
  const lines = markdown.split(/\r?\n/);
  const chunks: RawTaskChunk[] = [];

  let docContext = '';
  let currentSectionContext = '';
  let currentHeaderLine = '';
  let currentBodyLines: string[] = [];
  let inCodeFence = false;

  const flush = () => {
    if (!currentHeaderLine) return;
    chunks.push({
      headerLine: currentHeaderLine,
      sectionContext: currentSectionContext,
      docContext,
      body: currentBodyLines.join('\n').trim(),
    });
    currentHeaderLine = '';
    currentBodyLines = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      inCodeFence = !inCodeFence;
      if (currentHeaderLine) {
        currentBodyLines.push(line);
      }
      continue;
    }

    if (!inCodeFence) {
      if (/^#\s+/.test(trimmed) && !/^##/.test(trimmed)) {
        docContext = trimmed.replace(/^#\s+/, '').trim();
        continue;
      }

      if (/^##\s+/.test(trimmed) && !/^###/.test(trimmed)) {
        if (matchSectionHeader(trimmed) === null) {
          flush();
          currentSectionContext = trimmed.replace(/^##\s+/, '').trim();
          continue;
        }
      }

      if (/^###\s+/.test(trimmed) && !/^####/.test(trimmed)) {
        if (matchSectionHeader(trimmed) === null) {
          flush();
          currentHeaderLine = trimmed;
          continue;
        }
      }
    }

    if (currentHeaderLine) {
      currentBodyLines.push(line);
    }
  }

  flush();
  return chunks;
}

export function parseMarkdownTasks(
  markdown: string,
  defaultCourse: CourseName = DEFAULT_COURSE
): MathTask[] {
  const cleaned = markdown.trim();
  if (!cleaned) return [];

  const chunks = splitMarkdownIntoTaskChunks(cleaned);
  const tasks: MathTask[] = [];

  chunks.forEach((chunk, idx) => {
    const { headerLine, sectionContext, docContext, body } = chunk;

    const pipeMetaMatch = body.match(
      /^(?:\*\*?Metadata\*\*?:?|(?:Kurs|Delprov|Del|Provdel)[^\n|]+\|[^\n]+)\n/i
    );
    const bodyWithoutPipeMeta = pipeMetaMatch
      ? body.slice(pipeMetaMatch[0].length).trim()
      : body;

    const extracted = extractSections(bodyWithoutPipeMeta);
    const inlinePromptPts = extractInlineSlashPoints(extracted.prompt);
    if (
      !inlinePromptPts.cleanedText ||
      (!extracted.shortAnswer && !extracted.solution)
    ) {
      return;
    }

    const metaSource = `${headerLine} ${pipeMetaMatch ? pipeMetaMatch[0] : ''} ${extracted.metaLines.join(' ')} ${sectionContext} ${docContext}`;
    const course = detectCourse(metaSource, defaultCourse);
    const fallbackLevel = detectLevel(metaSource);

    const metaPointsLine = extracted.metaLines.find((l) => /^poäng/i.test(l));
    const ptsRaw = extracted.pointsRaw || metaPointsLine || '';
    const explicitPts =
      tryParseExplicitPoints(ptsRaw) ?? inlinePromptPts.points;
    const points = explicitPts ?? parsePoints(ptsRaw, fallbackLevel);
    const level = explicitPts
      ? deriveLevelFromPoints(explicitPts, fallbackLevel)
      : fallbackLevel;

    const momentLine = extracted.metaLines.find((l) => /^moment\s*:/i.test(l));
    const subtopic = momentLine
      ? momentLine.replace(/^moment\s*:\s*/i, '').trim()
      : undefined;

    const headerAndMeta = `${headerLine} ${pipeMetaMatch ? pipeMetaMatch[0] : ''} ${extracted.metaLines.join(' ')}`;
    const topic = hasExplicitTopic(headerAndMeta)
      ? detectTopic(headerAndMeta, course)
      : detectTopic(
          `${sectionContext} ${headerAndMeta} ${inlinePromptPts.cleanedText}`,
          course
        );

    const part = detectPart(metaSource);
    const courseDef = COURSE_CATALOG.find((c) => c.id === course);
    const calculatorAllowed =
      courseDef && !courseDef.hasNationalExam ? true : part === 'Delprov B';

    const shortAnswer = extracted.shortAnswer || 'Se lösningsförslag.';
    const solution = extracted.solution || shortAnswer;
    const grading =
      extracted.grading ||
      'E: Korrekt metod och godtagbar ansats.\nC: Korrekt genomförd beräkning.\nA: Fullständig och välmotiverad lösning.';

    tasks.push({
      id: `imp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      course,
      part,
      calculatorAllowed,
      topic,
      ...(subtopic ? { subtopic } : {}),
      ...(extracted.hint ? { hint: extracted.hint } : {}),
      level,
      category: detectCategory(headerAndMeta),
      prompt: inlinePromptPts.cleanedText,
      shortAnswer,
      solution,
      grading,
      points,
      source: 'supabase',
    });
  });

  return tasks;
}

export function buildAiPromptTemplate(
  course: CourseName = DEFAULT_COURSE
): string {
  const courseDef =
    COURSE_CATALOG.find((c) => c.id === course) ?? COURSE_CATALOG[0];
  const sampleTopic = courseDef.topics[0]?.title ?? 'Rörelse och krafter';
  const allowedTopicsList = courseDef.topics
    .map((t) => `"${t.title}"`)
    .join(', ');

  return `Skapa 5 fullständiga fysikuppgifter för kursen ${courseDef.id} (Skolverket Gy25).
Använd provindelningen: Delprov A (kortsvar – begrepp, förståelse och kortare beräkningar) och Delprov B (utförlig lösning – större beräknings-, problemlösnings- och resonemangsuppgifter). Miniräknare och formelsamling är tillåtna på båda delarna.
Använd ENDAST något av följande exakta ämnesområden i rubriken: ${allowedTopicsList}.
Använd exakt detta Markdown-format för varje uppgift (och använd $...$ eller $$...$$ runt all matematik och SI-enheter).

VIKTIGT OM FIGURER (GRAFER/DIAGRAM & TRIANGLAR):
När en uppgift kräver en graf (t.ex. s-t-, v-t- eller F-s-diagram) eller en geometrisk triangel/krafttriangel, skriv ALDRIG rå SVG eller ASCII-konst. Använd i stället ett \`\`\`figur-kodblock i giltig JSON (utan trailing commas) direkt i uppgiftstexten enligt dessa exempel:

1. Graf med markerad punkt eller skuggad yta:
\`\`\`figur
{
  "type": "graph",
  "xMin": 0,
  "xMax": 6,
  "yMin": 0,
  "yMax": 20,
  "functions": [
    { "fn": "2.5*x", "label": "v(t) = 2,5t" }
  ],
  "shaded": [
    { "upper": "2.5*x", "lower": "0", "from": 0, "to": 4, "label": "s" }
  ],
  "points": [
    { "x": 4, "y": 10, "label": "(4; 10)" }
  ]
}
\`\`\`

2. Triangel med sidor och vinklar:
\`\`\`figur
{
  "type": "triangle",
  "sas": { "b": 7, "c": 9, "angleA": 42 },
  "sideLabels": { "b": "7,0 m", "c": "9,0 m", "a": "x" },
  "angles": [
    { "vertex": "A", "label": "42°" },
    { "vertex": "B", "label": "v" }
  ]
}
\`\`\`

Uppgiftsmall:
### Uppgift 1 | Delprov B | ${sampleTopic} | C | Standard
Kurs: ${courseDef.id}
Moment: Specifikt centralt innehåll i kursen
Skriv uppgiftstexten här...

Kortfacit: Svaret med rätt enhet och gällande siffror...
Ledtråd: En kort puff i rätt riktning...
Lösning: Steg-för-steg-lösning här...
Bedömning E/C/A:
E: Godtagbar ansats (+1 E).
C: Korrekt genomförd beräkning och svar med enhet (+1 C).
Poäng: E 1 · C 1 · A 0`;
}

export const AI_PROMPT_TEMPLATE = buildAiPromptTemplate(DEFAULT_COURSE);