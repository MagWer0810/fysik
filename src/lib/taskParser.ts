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

function resolveCourseByIdOrTitle(pattern: RegExp): CourseName | null {
  const match = COURSE_CATALOG.find(
    (c) => pattern.test(c.id) || pattern.test(c.shortTitle)
  );
  return match ? match.id : null;
}

export function detectCourse(
  raw: string,
  fallback: CourseName = DEFAULT_COURSE
): CourseName {
  const lower = raw.toLowerCase();
  const exactCatalog = COURSE_CATALOG.find(
    (c) =>
      lower.includes(c.id.toLowerCase()) ||
      lower.includes(c.shortTitle.toLowerCase())
  );
  if (exactCatalog) return exactCatalog.id;

  if (/fysik\s*(?:nivå\s*)?2\b|\bfys\s*2\b/i.test(raw)) {
    return (
      resolveCourseByIdOrTitle(/fysik.*2\b/i) ??
      resolveCourseByIdOrTitle(/2\b/) ??
      fallback
    );
  }
  if (/fysik\s*(?:nivå\s*)?1\s*b?\b|\bfys\s*1\s*b?\b/i.test(raw)) {
    return (
      resolveCourseByIdOrTitle(/fysik.*1/i) ??
      resolveCourseByIdOrTitle(/1/) ??
      fallback
    );
  }

  const mathMatch = raw.match(
    /\b(?:matematik|matte|ma)\s*(?:nivå\s*)?([1-5][a-c]?)\b/i
  );
  if (mathMatch) {
    const code = mathMatch[1].toLowerCase();
    return (
      resolveCourseByIdOrTitle(
        new RegExp(`(?:matematik|ma).*${code}\\b`, 'i')
      ) ??
      resolveCourseByIdOrTitle(new RegExp(`${code}\\b`, 'i')) ??
      fallback
    );
  }

  if (/\bnivå\s*2\b/i.test(raw)) {
    return resolveCourseByIdOrTitle(/2\b/) ?? fallback;
  }
  if (/\bnivå\s*1\s*b?\b/i.test(raw)) {
    return resolveCourseByIdOrTitle(/1/) ?? fallback;
  }

  return fallback;
}

function detectPart(raw: string): ExamPart {
  if (/\bdelprov\s*a\b|\bdel\s*a\b|\bdelprov\s*1\b/i.test(raw)) {
    return 'Delprov A';
  }
  if (/\bdelprov\s*[bcd2]\b|\bdel\s*[bcd2]\b/i.test(raw)) {
    return 'Delprov B';
  }

  if (
    /(?:digitala\s*verktyg|miniräknare|hjälpmedel)\s*:\s*(?:ja|digitala\s*verktyg\s*tillåtna|tillåtna|miniräknare\s*tillåten)/i.test(
      raw
    )
  ) {
    return 'Delprov B';
  }
  if (
    /(?:digitala\s*verktyg|miniräknare|hjälpmedel)\s*:\s*(?:nej|inga\s*digitala\s*verktyg|ej\s*tillåtna|ej\s*miniräknare)/i.test(
      raw
    )
  ) {
    return 'Delprov A';
  }

  return 'Delprov A';
}

function matchCatalogTopic(
  course: CourseName,
  candidates: string[]
): TopicArea | null {
  const courseDef = COURSE_CATALOG.find((c) => c.id === course);
  if (!courseDef) return null;

  for (const candidate of candidates) {
    const lower = candidate.toLowerCase();
    const found = courseDef.topics.find((t) =>
      t.title.toLowerCase().includes(lower)
    );
    if (found) return found.title;
  }
  return null;
}

function detectTopic(
  raw: string,
  course: CourseName = DEFAULT_COURSE
): TopicArea {
  const courseDef = COURSE_CATALOG.find((c) => c.id === course);
  if (courseDef) {
    const lowerRaw = raw.toLowerCase();
    const exactMatch = courseDef.topics.find((t) =>
      lowerRaw.includes(t.title.toLowerCase())
    );
    if (exactMatch) return exactMatch.title;
  }

  // Fysik nivå 2-områden
  if (/kast|centralrörelse|cirkulär|gravitation/i.test(raw)) {
    const t = matchCatalogTopic(course, ['kaströrelse', 'centralrörelse']);
    if (t) return t;
  }
  if (/svängning|pendel|harmonisk|våg|ljud|doppler|resonans/i.test(raw)) {
    const t = matchCatalogTopic(course, ['svängningar', 'vågor']);
    if (t) return t;
  }
  if (
    /elektromagnetism|magnet|flöde|induktion|faraday|lenz|transformator|växelström/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['elektromagnetism']);
    if (t) return t;
  }
  if (/optik|brytning|snell|totalreflektion|interferens|gitter|ljus/i.test(raw)) {
    const t = matchCatalogTopic(course, ['ljus', 'optik']);
    if (t) return t;
  }
  if (
    /kvant|foton|fotoelektrisk|utträdesarbete|atom|spektr|de\s*broglie|relativitet/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['kvant', 'atomfysik']);
    if (t) return t;
  }

  // Fysik nivå 1b-områden
  if (
    /klimat|växthus|strålningsbalans|vetenskaplig|mätosäkerhet|prefix/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['klimat', 'vetenskaplig']);
    if (t) return t;
  }
  if (
    /kärnfysik|radioaktiv|sönderfall|halveringstid|aktivitet|strålning|becquerel|gray|sievert|massdefekt/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['kärnfysik', 'strålning']);
    if (t) return t;
  }
  if (
    /ellära|likström|ström|spänning|resistans|ohm|krets|coulomb|laddning|polspänning/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['ellära', 'likströmskretsar']);
    if (t) return t;
  }
  if (
    /termodynamik|värme|temperatur|kelvin|smält|ångbildning|gaslag|entalpi/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['termodynamik']);
    if (t) return t;
  }
  if (/energi|arbete|effekt|verkningsgrad|kinetisk|potentiell/i.test(raw)) {
    const t = matchCatalogTopic(course, ['energi', 'arbete']);
    if (t) return t;
  }
  if (
    /tryck|arkimedes|lyftkraft|hydrostatisk|pascal|barometer|manometer|densitet/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['tryck', 'arkimedes']);
    if (t) return t;
  }
  if (
    /rörelse|kraft|newton|friktion|acceleration|hastighet|rörelsemängd|impuls|vridmoment|jämvikt|hävarmsprincip|hävstång|tyngdpunkt|kraftmoment/i.test(
      raw
    )
  ) {
    const t = matchCatalogTopic(course, ['rörelse', 'krafter']);
    if (t) return t;
  }

  // Matematikområden (Gy11 & Gy25)
  if (/integral|primitiv|rotationsvolym/i.test(raw)) {
    const t = matchCatalogTopic(course, ['integral']);
    if (t) return t;
  }
  if (/derivata|derivering|ändringskvot|extrempunkt/i.test(raw)) {
    const t = matchCatalogTopic(course, ['derivata']);
    if (t) return t;
  }
  if (/trigonometri|enhetscirkel|sinussats|cosinussats|areasats/i.test(raw)) {
    const t = matchCatalogTopic(course, ['trigonometri']);
    if (t) return t;
  }
  if (/geometri|randvinkel|likformig|pythagoras/i.test(raw)) {
    const t = matchCatalogTopic(course, ['geometri']);
    if (t) return t;
  }
  if (/algebra|polynom|ekvation|logaritm|potens/i.test(raw)) {
    const t = matchCatalogTopic(course, ['algebra', 'ekvation']);
    if (t) return t;
  }
  if (/funktion|rät linje|räta linjen|andragrad|exponential/i.test(raw)) {
    const t = matchCatalogTopic(course, ['funktion']);
    if (t) return t;
  }
  if (/sannolikhet|statistik|kombinatorik|normalfördelning/i.test(raw)) {
    const t = matchCatalogTopic(course, ['sannolikhet', 'statistik']);
    if (t) return t;
  }
  if (/tal|procent|talföljd/i.test(raw)) {
    const t = matchCatalogTopic(course, ['tal', 'talföljd']);
    if (t) return t;
  }
  if (/vektor/i.test(raw)) {
    const t = matchCatalogTopic(course, ['vektor']);
    if (t) return t;
  }
  if (/komplex/i.test(raw)) {
    const t = matchCatalogTopic(course, ['komplex']);
    if (t) return t;
  }

  return courseDef?.topics[0]?.title ?? 'Rörelse och krafter';
}

function hasExplicitTopic(
  raw: string,
  course: CourseName = DEFAULT_COURSE
): boolean {
  const courseDef = COURSE_CATALOG.find((c) => c.id === course);
  if (courseDef) {
    const lower = raw.toLowerCase();
    if (courseDef.topics.some((t) => lower.includes(t.title.toLowerCase()))) {
      return true;
    }
  }

  return /rörelse|kraft|tryck|arkimedes|lyftkraft|hydrostatisk|pascal|densitet|energi|arbete|termodynamik|värme|gas|ellära|ström|spänning|resistans|krets|kärnfysik|strålning|radioaktiv|halveringstid|klimat|vetenskaplig|kaströrelse|centralrörelse|gravitation|vridmoment|svängning|pendel|våg|ljud|doppler|elektromagnetism|magnet|induktion|transformator|ljus|optik|brytning|interferens|gitter|kvant|atom|foton|relativitet|integral|primitiv|derivata|trigonometri|enhetscirkel|geometri|algebra|polynom|ekvation|logaritm|funktion|sannolikhet|statistik|vektor|komplex/i.test(
    raw
  );
}

function detectLevel(raw: string): GradeLevel {
  const withoutPart = raw.replace(/\b(?:delprov\s*[a-d]|del\s*[a-d])\b/gi, '');
  if (/\bA\b/.test(withoutPart) || /nivå\s*A\b/i.test(withoutPart)) return 'A';
  if (/\bC\b/.test(withoutPart) || /nivå\s*C\b/i.test(withoutPart)) return 'C';
  return 'E';
}

function detectCategory(raw: string): TaskCategory {
  if (/problemlösning/i.test(raw)) return 'Problemlösning';
  if (/förståelse|begrepp/i.test(raw)) return 'Förståelse';
  if (/resonemang/i.test(raw)) return 'Resonemang';
  return 'Standard';
}

function sumRegexCaptures(text: string, regex: RegExp): number {
  let total = 0;
  for (const m of text.matchAll(regex)) {
    total += Number(m[1]);
  }
  return total;
}

function tryParseExplicitPoints(
  raw: string
): { e: number; c: number; a: number } | null {
  if (!raw) return null;

  // 1. Snedstrecksformat: 1/2/0
  const slashMatch = raw.match(/(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)/);
  if (slashMatch) {
    return {
      e: Number(slashMatch[1]),
      c: Number(slashMatch[2]),
      a: Number(slashMatch[3]),
    };
  }

  // Ta bort kurskoder som "Fysik nivå 1b", "Fysik 2", "1c" så de aldrig tolkas som poäng
  const cleaned = raw
    .replace(
      /\b(?:matematik|matte|ma|fysik|fys)\s*(?:[–-]\s*)?(?:fortsättning\s*)?(?:nivå\s*)?[1-5][a-c]?\b/gi,
      ''
    )
    .replace(/\bnivå\s*[1-5][a-c]?\b/gi, '')
    .replace(/\b[1-5][bc]\b/g, '');

  // 2. Explicit kolon/likhetstecken: "E: 2, C: 1, A: 0"
  const eCol = cleaned.match(/\bE\s*[:=]\s*(\d+)/i);
  const cCol = cleaned.match(/\bC\s*[:=]\s*(\d+)/i);
  const aCol = cleaned.match(/\bA\s*[:=]\s*(\d+)/i);
  if (eCol || cCol || aCol) {
    return {
      e: eCol ? Number(eCol[1]) : 0,
      c: cCol ? Number(cCol[1]) : 0,
      a: aCol ? Number(aCol[1]) : 0,
    };
  }

  // Jämför om texten använder "E 1 · C 2" (bokstav först) eller "1 E, 2 C" (siffra först)
  const lbdE = cleaned.match(/(?:^|[\s(,;·•/])E\s+(\d+)(?=$|[\s),;·•/])/i);
  const lbdC = cleaned.match(/(?:^|[\s(,;·•/])C\s+(\d+)(?=$|[\s),;·•/])/i);
  const lbdA = cleaned.match(/(?:^|[\s(,;·•/])A\s+(\d+)(?=$|[\s),;·•/])/i);

  const dblE = sumRegexCaptures(
    cleaned,
    /(?:^|[\s(,;+·•/])(\d+)\s*E(?=[^A-Za-zåäöÅÄÖ]|$)/g
  );
  const dblC = sumRegexCaptures(
    cleaned,
    /(?:^|[\s(,;+·•/])(\d+)\s*C(?=[^A-Za-zåäöÅÄÖ]|$)/g
  );
  const dblA = sumRegexCaptures(
    cleaned,
    /(?:^|[\s(,;+·•/])(\d+)\s*A(?=[^A-Za-zåäöÅÄÖ]|$)/g
  );

  const firstLbd = cleaned.match(
    /(?:^|[\s(,;·•/])[ECA]\s+\d+(?=$|[\s),;·•/])/i
  );
  const firstDbl = cleaned.match(
    /(?:^|[\s(,;+·•/])\d+\s*[ECA](?=[^A-Za-zåäöÅÄÖ]|$)/
  );

  if (
    firstLbd &&
    (!firstDbl || (firstLbd.index ?? 0) < (firstDbl.index ?? 0))
  ) {
    return {
      e: lbdE ? Number(lbdE[1]) : 0,
      c: lbdC ? Number(lbdC[1]) : 0,
      a: lbdA ? Number(lbdA[1]) : 0,
    };
  }

  if (dblE + dblC + dblA > 0) {
    return { e: dblE, c: dblC, a: dblA };
  }

  if (lbdE || lbdC || lbdA) {
    return {
      e: lbdE ? Number(lbdE[1]) : 0,
      c: lbdC ? Number(lbdC[1]) : 0,
      a: lbdA ? Number(lbdA[1]) : 0,
    };
  }

  return null;
}

function tryParseHeaderPoints(
  headerLine: string
): { e: number; c: number; a: number } | null {
  if (!headerLine) return null;

  // Kolla först parenteser i rubriken, t.ex. "Nivå C (1 E, 1 C)" eller "(1 E, 1 C, 1 A)"
  for (const m of headerLine.matchAll(/\(([^)]+)\)/g)) {
    const pts = tryParseExplicitPoints(m[1]);
    if (pts && pts.e + pts.c + pts.a > 0) return pts;
  }

  // Annars kolla |-separerade segment bakifrån (hoppa över "### Uppgift N")
  const parts = headerLine.split('|');
  for (let i = parts.length - 1; i >= 1; i--) {
    const pts = tryParseExplicitPoints(parts[i]);
    if (pts && pts.e + pts.c + pts.a > 0) return pts;
  }

  return null;
}

function tryParseGradingPoints(
  grading: string
): { e: number; c: number; a: number } | null {
  if (!grading) return null;

  const sumForLevel = (letter: 'E' | 'C' | 'A'): number =>
    sumRegexCaptures(
      grading,
      new RegExp(
        `\\+\\s*(\\d+)\\s*(?:\\\\text\\{\\s*|\\\\[,;:~]\\s*|\\$\\s*)?${letter}(?:_|\\}|[^A-Za-zåäöÅÄÖ]|$)`,
        'g'
      )
    );

  const e = sumForLevel('E');
  const c = sumForLevel('C');
  const a = sumForLevel('A');
  if (e + c + a > 0) {
    return { e, c, a };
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

export function normalizeLatexDelimiters(text: string): string {
  if (!text) return text;

  let result = text;

  if (result.includes('\\(') || result.includes('\\[')) {
    result = result
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, inner: string) => `$$${inner.trim()}$$`)
      .replace(/\\\(([\s\S]*?)\\\)/g, (_, inner: string) => `$${inner.trim()}$`);
  }

  // Städa bort vanliga matte-kommandon som AI:n råkat lägga inuti \text{...}
  result = result
    .replace(/\\text\{([^{}]*)\\mu([^{}]*)\}/g, '\\text{$1μ$2}')
    .replace(/\\text\{([^{}]*)\\Omega([^{}]*)\}/g, '\\text{$1Ω$2}')
    .replace(/\\text\{([^{}]*)\\circ([^{}]*)\}/g, '\\text{$1°$2}');

  return result;
}

function cleanRichText(text: string): string {
  if (!text) return text;

  const figures: string[] = [];
  const masked = text.replace(FIGURE_BLOCK_REGEX, (match) => {
    const token = `__FIGURE_BLOCK_${figures.length}__`;
    figures.push(match);
    return token;
  });

  const withDollarMath = normalizeLatexDelimiters(cleanSvgBlocks(masked));
  const cleaned = cleanMathBlankLines(
    cleanBulletMathAndLists(withDollarMath)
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
    /^(Uppgift(?:stext)?|Kortfacit|Facit|Svar|Ledtråd|Hint|Tips|Steg-för-steg[-\s]?lösning|Lösningsförslag|Utförlig\s+lösning|Fullständig\s+lösning|Lösning|Bedömningsanvisning(?:ar)?|Bedömning(?:\s+E\/C\/A)?|Poäng(?:\s+och\s+nivå)?)\s*(?::\s*(.*))?$/i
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
  if (rawLabel === 'ledtråd' || rawLabel === 'hint' || rawLabel === 'tips') {
    return { kind: 'hint', rest };
  }
  if (rawLabel.includes('lösning')) return { kind: 'solution', rest };
  if (rawLabel.startsWith('bedömning')) return { kind: 'grading', rest };
  if (rawLabel.startsWith('poäng')) return { kind: 'points', rest };

  return null;
}

const TOP_META_REGEX =
  /^(?:Kurs|Delprov|Del|Provdel|Område|Moment|Delmoment|Nivå|Kategori|Poäng(?:\s+och\s+nivå)?|Metadata|Källa|Digitala\s+verktyg|Hjälpmedel)\s*:/i;

const BULLET_META_REGEX =
  /^\s*[-*•]\s*(?:\*\*)?(?:Kurs|Källa|Poäng(?:\s+och\s+nivå)?|Digitala\s+verktyg|Hjälpmedel|Delprov|Del|Provdel|Område|Moment|Delmoment|Nivå|Kategori)\s*:(?:\*\*)?/i;

interface ExtractedFields {
  prompt: string;
  shortAnswer: string;
  hint: string;
  solution: string;
  grading: string;
  subtopic: string;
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
  let subtopic = '';

  for (const line of lines) {
    const trimmed = line.trim();

    if (/^---+$/.test(trimmed)) {
      continue;
    }

    const cleanedMetaCandidate = trimmed
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-*•]\s+/, '')
      .replace(/\*\*/g, '');

    // Enrads-metadata som kan stå både före och efter uppgiftstexten
    const subtopicMatch = cleanedMetaCandidate.match(
      /^(?:Moment|Delmoment)\s*:\s*(.+)$/i
    );
    if (subtopicMatch && currentSection === 'prompt') {
      if (!subtopic) subtopic = subtopicMatch[1].trim();
      metaLines.push(cleanedMetaCandidate);
      continue;
    }

    const helperMatch = cleanedMetaCandidate.match(/^Hjälpmedel\s*:\s*(.+)$/i);
    if (helperMatch && currentSection === 'prompt') {
      metaLines.push(`Hjälpmedel: ${helperMatch[1].trim()}`);
      continue;
    }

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
    subtopic,
    metaLines,
    pointsRaw: buckets.points.join('\n').trim(),
  };
}

function hasEmbeddedSections(text: string): boolean {
  return text.split(/\r?\n/).some((line) => matchSectionHeader(line) !== null);
}

function resolveGy25PartAndCalculator(
  task: Pick<MathTask, 'part' | 'calculatorAllowed'>
): {
  part: ExamPart;
  calculatorAllowed: boolean;
} {
  const hasExplicitCalc = typeof task.calculatorAllowed === 'boolean';
  const normalizedPart = normalizeExamPart(task.part);

  if (!hasExplicitCalc) {
    return {
      part: normalizedPart,
      calculatorAllowed: normalizedPart === 'Delprov B',
    };
  }

  return {
    part: normalizedPart,
    calculatorAllowed: Boolean(task.calculatorAllowed),
  };
}

export function normalizeTask(task: MathTask): MathTask {
  const resolvedCourse: CourseName = task.course || DEFAULT_COURSE;
  const { part: normalizedPart, calculatorAllowed: resolvedCalc } =
    resolveGy25PartAndCalculator(task);
  const cleanedPrompt = cleanRichText(task.prompt);
  const inlineFromPrompt = extractInlineSlashPoints(cleanedPrompt);
  const workingPrompt = inlineFromPrompt.cleanedText;
  const cleanedShortAnswer = cleanRichText(task.shortAnswer);
  const cleanedSolution = cleanRichText(task.solution);
  const cleanedGrading = cleanRichText(task.grading);
  const cleanedHint = task.hint ? cleanRichText(task.hint) : undefined;

  const hasTopOrBulletMeta =
    /^(?:#{1,6}\s+|[-*•]\s+)?(?:\*\*)?(?:Kurs|Nivå|Område|Moment|Delmoment|Poäng(?:\s+och\s+nivå)?|Kategori|Delprov|Del|Provdel|Metadata|Källa|Digitala\s+verktyg|Hjälpmedel)(?:\*\*)?\s*:/im.test(
      workingPrompt
    ) || /^Samtliga\s+\d+\s+uppgifter\b|^##\s+Kategori\b/im.test(workingPrompt);

  if (
    !hasTopOrBulletMeta &&
    !hasEmbeddedSections(workingPrompt) &&
    !hasEmbeddedSections(cleanedShortAnswer) &&
    !hasEmbeddedSections(cleanedSolution)
  ) {
    const resolvedPoints = inlineFromPrompt.points ?? task.points;
    const resolvedLevel = deriveLevelFromPoints(resolvedPoints, task.level);

    if (
      task.course === resolvedCourse &&
      task.part === normalizedPart &&
      task.calculatorAllowed === resolvedCalc &&
      workingPrompt === task.prompt &&
      cleanedShortAnswer === task.shortAnswer &&
      cleanedSolution === task.solution &&
      cleanedGrading === task.grading &&
      cleanedHint === task.hint &&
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
      level: resolvedLevel,
      points: resolvedPoints,
      prompt: workingPrompt,
      shortAnswer: cleanedShortAnswer,
      ...(cleanedHint ? { hint: cleanedHint } : {}),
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
  const topic = /(?:område|kategori)\s*:/i.test(metaJoined)
    ? detectTopic(metaJoined, course)
    : task.topic;
  const subtopic = extracted.subtopic || task.subtopic;
  const part = /(?:delprov|del|provdel|källa|digitala\s*verktyg|hjälpmedel)\s*:/i.test(
    metaJoined
  )
    ? detectPart(metaJoined)
    : normalizedPart;
  const calculatorAllowed =
    typeof task.calculatorAllowed === 'boolean'
      ? task.calculatorAllowed
      : part === 'Delprov B';
  const category = /kategori\s*:/i.test(metaJoined)
    ? detectCategory(metaJoined)
    : task.category;

  let shortAnswer = extracted.shortAnswer || cleanedShortAnswer;
  let hint = extracted.hint || cleanedHint;
  let solution = extracted.solution || cleanedSolution;
  let grading = extracted.grading || cleanedGrading;

  if (hasEmbeddedSections(shortAnswer)) {
    const sub = extractSections(`Facit: ${shortAnswer}`);
    shortAnswer = sub.shortAnswer || shortAnswer;
    if (sub.hint && !hint) hint = sub.hint;
    if (sub.solution && !extracted.solution) solution = sub.solution;
    if (sub.grading && !extracted.grading) grading = sub.grading;
  }

  if (hasEmbeddedSections(solution)) {
    const subSol = extractSections(`Lösning:\n${solution}`);
    solution = subSol.solution || solution;
    if (subSol.grading && !extracted.grading) grading = subSol.grading;
  }

  const metaPointsLine = extracted.metaLines.find((l) => /^poäng/i.test(l));
  const rawPts = extracted.pointsRaw || metaPointsLine || '';
  const explicitPts =
    (rawPts ? tryParseExplicitPoints(rawPts) : null) ??
    inlineAfterExtract.points ??
    inlineFromPrompt.points ??
    tryParseGradingPoints(grading);
  const points = explicitPts
    ? explicitPts
    : rawPts
      ? parsePoints(rawPts, fallbackLevel)
      : task.points;
  const level = deriveLevelFromPoints(points, fallbackLevel);

  return {
    ...task,
    course,
    part,
    calculatorAllowed,
    topic,
    ...(subtopic ? { subtopic } : {}),
    level,
    category,
    points,
    prompt: inlineAfterExtract.cleanedText || workingPrompt,
    shortAnswer: shortAnswer || 'Se lösningsförslag.',
    ...(hint ? { hint } : {}),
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
    const fallbackLevel = detectLevel(
      `${headerLine} ${extracted.metaLines.join(' ')}`
    );

    const metaPointsLine = extracted.metaLines.find((l) => /^poäng/i.test(l));
    const ptsRaw = extracted.pointsRaw || metaPointsLine || '';

    // Prioritetsordning: 1. Explicit Poäng-rad, 2. Rubrikparentes (1 E, 1 C),
    // 3. Inline-taggar (1/1/0), 4. Summering av +N E/C/A i Bedömning, 5. Fallback
    const explicitPts =
      tryParseExplicitPoints(ptsRaw) ??
      tryParseHeaderPoints(headerLine) ??
      inlinePromptPts.points ??
      tryParseGradingPoints(extracted.grading);
    const points = explicitPts ?? parsePoints(ptsRaw, fallbackLevel);
    const level = deriveLevelFromPoints(points, fallbackLevel);

    const headerAndMeta = `${headerLine} ${pipeMetaMatch ? pipeMetaMatch[0] : ''} ${extracted.metaLines.join(' ')}`;
    const topic = hasExplicitTopic(headerAndMeta, course)
      ? detectTopic(headerAndMeta, course)
      : detectTopic(sectionContext || headerAndMeta, course);

    const part = detectPart(metaSource);
    const shortAnswer = extracted.shortAnswer || 'Se lösningsförslag.';
    const solution = extracted.solution || shortAnswer;
    const grading =
      extracted.grading ||
      'E: Korrekt fysikalisk ansats och godtagbar metod.\nC: Korrekt genomförd beräkning med rätt enhet och värdesiffror.\nA: Fullständig och välmotiverad fysikalisk lösning.';

    tasks.push({
      id: `imp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      course,
      part,
      calculatorAllowed: part === 'Delprov B',
      topic,
      ...(extracted.subtopic ? { subtopic: extracted.subtopic } : {}),
      level,
      category: detectCategory(headerAndMeta),
      prompt: inlinePromptPts.cleanedText,
      shortAnswer,
      ...(extracted.hint ? { hint: extracted.hint } : {}),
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
  const sampleTopic = courseDef?.topics[0]?.title ?? 'Rörelse och krafter';
  const availableTopicsList =
    courseDef?.topics.map((t) => `"${t.title}"`).join(', ') ??
    '"Rörelse och krafter"';

  return `Skapa 5 fysikuppgifter för kursen ${courseDef?.id ?? course} (Skolverket Gy25).
Använd indelningen: Delprov A (utan digitala verktyg / miniräknare) och Delprov B (med digitala verktyg / miniräknare).
Använd endast godkända ämnesområden för kursen: ${availableTopicsList}.
Använd exakt detta Markdown-format för varje uppgift (och använd $...$ eller $$...$$ runt all matematik och SI-enheter, t.ex. $v = 12\\text{ m/s}$ och $9{,}82\\text{ m/s}^2$).

VIKTIGT OM FIGURER (RÖRELSEGRAFER, KRAFTDIAGRAM & FASVINKLAR):
När en uppgift kräver en rörelsegraf ($s$-$t$, $v$-$t$, $F$-$s$), en rätvinklig eller snedvinklig kraft-/geometritriangel eller en fas-/enhetscirkel, skriv ALDRIG rå SVG eller ASCII-konst. Använd i stället ett \`\`\`figur-kodblock i giltig JSON (utan trailing commas) direkt i uppgiftstexten enligt dessa exempel:

1. Rörelsegraf (t.ex. hastighet som funktion av tiden där skuggad area motsvarar sträckan):
\`\`\`figur
{
  "type": "graph",
  "xMin": 0,
  "xMax": 6,
  "yMin": 0,
  "yMax": 20,
  "functions": [
    { "fn": "2*x + 4", "label": "v(t) (m/s)" }
  ],
  "shaded": [
    { "upper": "2*x + 4", "lower": "0", "from": 0, "to": 5, "label": "s" }
  ],
  "points": [
    { "x": 5, "y": 14, "label": "(5; 14)" }
  ]
}
\`\`\`

2. Triangel / sluttande plan (använd "right": true vid rät vinkel):
VIKTIGT: Använd endast "type": "triangle" för att rita själva LUTNINGSPLANET (med vinkeln mot horisontalplanet, t.ex. "25°", och "right": true). Skriv ALDRIG kraftbeteckningar (F_g, F_N, F_p, F_1, F_2) som sidonamn på triangeln – låt eleven själv rita kraftuppdelningen.
\`\`\`figur
{
  "type": "triangle",
  "sas": { "b": 7, "c": 9, "angleA": 25 },
  "sideLabels": { "b": "", "c": "", "a": "" },
  "angles": [
    { "vertex": "A", "label": "25°" },
    { "vertex": "C", "right": true }
  ]
}
\`\`\`

3. Fasvinkel / cirkulär rörelse:
\`\`\`figur
{
  "type": "unit-circle",
  "angleDeg": 60,
  "angleLabel": "φ",
  "pointLabel": "P"
}
\`\`\`

Uppgiftsmall:
### Uppgift 1 | Delprov B | ${sampleTopic} | Nivå C (1 E, 1 C)
Kurs: ${courseDef?.id ?? course}
Moment: Specifikt fysikmoment
Skriv uppgiftstexten här med tydliga mätvärden och SI-enheter...

**Kortfacit:** Svaret med korrekt enhet och antal värdesiffror...
**Ledtråd:** En kort fysikalisk puff utan att avslöja svaret...
**Lösning:**
Steg-för-steg-lösning med storhetsberäkningar och KaTeX...
**Bedömning:**
- +1 E för godtagbar fysikalisk ansats och val av samband.
- +1 C för korrekt genomförd beräkning med rätt enhet och värdesiffror.`;
}

export const AI_PROMPT_TEMPLATE = buildAiPromptTemplate(DEFAULT_COURSE);