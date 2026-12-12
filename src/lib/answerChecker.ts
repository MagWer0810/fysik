import { normalizeExamPart, type MathTask } from '../types';

export interface AnswerCheckResult {
  isCorrect: boolean;
  normalizedExpected: string;
}

export interface AnswerFormatHint {
  type: 'EXACT' | 'ROUNDED' | 'MULTI';
  label: string;
  detail: string;
}

interface ParsedUnit {
  dim: string;
  factor: number;
}

const SI_PREFIXES: Record<string, number> = {
  p: 1e-12,
  n: 1e-9,
  u: 1e-6,
  µ: 1e-6,
  μ: 1e-6,
  m: 1e-3,
  c: 1e-2,
  d: 1e-1,
  k: 1e3,
  M: 1e6,
  G: 1e9,
  T: 1e12,
};

const PREFIXABLE_UNITS: Record<string, ParsedUnit> = {
  m: { dim: 'm', factor: 1 },
  g: { dim: 'kg', factor: 1e-3 },
  s: { dim: 's', factor: 1 },
  N: { dim: 'N', factor: 1 },
  J: { dim: 'J', factor: 1 },
  eV: { dim: 'J', factor: 1.602176634e-19 },
  Wh: { dim: 'J', factor: 3600 },
  W: { dim: 'W', factor: 1 },
  V: { dim: 'V', factor: 1 },
  A: { dim: 'A', factor: 1 },
  Ω: { dim: 'ohm', factor: 1 },
  ohm: { dim: 'ohm', factor: 1 },
  Hz: { dim: 'Hz', factor: 1 },
  Pa: { dim: 'Pa', factor: 1 },
  bar: { dim: 'Pa', factor: 1e5 },
  C: { dim: 'C', factor: 1 },
  T: { dim: 'T', factor: 1 },
  Wb: { dim: 'Wb', factor: 1 },
  F: { dim: 'F', factor: 1 },
  H: { dim: 'H', factor: 1 },
  Gy: { dim: 'Gy', factor: 1 },
  Sv: { dim: 'Sv', factor: 1 },
  Bq: { dim: 'Bq', factor: 1 },
  mol: { dim: 'mol', factor: 1 },
  l: { dim: 'm^3', factor: 1e-3 },
  L: { dim: 'm^3', factor: 1e-3 },
};

const EXACT_UNITS: Record<string, ParsedUnit> = {
  // Tid
  min: { dim: 's', factor: 60 },
  minut: { dim: 's', factor: 60 },
  minuter: { dim: 's', factor: 60 },
  h: { dim: 's', factor: 3600 },
  tim: { dim: 's', factor: 3600 },
  timme: { dim: 's', factor: 3600 },
  timmar: { dim: 's', factor: 3600 },
  d: { dim: 's', factor: 86400 },
  dygn: { dim: 's', factor: 86400 },
  år: { dim: 's', factor: 31557600 },
  sek: { dim: 's', factor: 1 },
  sekund: { dim: 's', factor: 1 },
  sekunder: { dim: 's', factor: 1 },

  // Massa & atommassa
  ton: { dim: 'kg', factor: 1000 },
  t: { dim: 'kg', factor: 1000 },
  u: { dim: 'kg', factor: 1.6605390666e-27 },

  // Tryck
  atm: { dim: 'Pa', factor: 101325 },

  // Temperatur, vinkel & nivå
  K: { dim: 'K', factor: 1 },
  '°C': { dim: 'degC', factor: 1 },
  '°': { dim: 'deg', factor: 1 },
  grad: { dim: 'deg', factor: 1 },
  grader: { dim: 'deg', factor: 1 },
  rad: { dim: 'rad', factor: 1 },
  dB: { dim: 'dB', factor: 1 },
  '%': { dim: '%', factor: 1 },
  procent: { dim: '%', factor: 1 },

  // Hastighet
  'm/s': { dim: 'm/s', factor: 1 },
  'm*s^-1': { dim: 'm/s', factor: 1 },
  'km/h': { dim: 'm/s', factor: 1 / 3.6 },
  'km/tim': { dim: 'm/s', factor: 1 / 3.6 },
  'cm/s': { dim: 'm/s', factor: 0.01 },
  'km/s': { dim: 'm/s', factor: 1000 },

  // Acceleration
  'm/s^2': { dim: 'm/s^2', factor: 1 },
  'm/s2': { dim: 'm/s^2', factor: 1 },
  'm*s^-2': { dim: 'm/s^2', factor: 1 },
  'cm/s^2': { dim: 'm/s^2', factor: 0.01 },

  // Area & volym
  'm^2': { dim: 'm^2', factor: 1 },
  m2: { dim: 'm^2', factor: 1 },
  'dm^2': { dim: 'm^2', factor: 1e-2 },
  dm2: { dim: 'm^2', factor: 1e-2 },
  'cm^2': { dim: 'm^2', factor: 1e-4 },
  cm2: { dim: 'm^2', factor: 1e-4 },
  'mm^2': { dim: 'm^2', factor: 1e-6 },
  mm2: { dim: 'm^2', factor: 1e-6 },
  'km^2': { dim: 'm^2', factor: 1e6 },
  km2: { dim: 'm^2', factor: 1e6 },
  'm^3': { dim: 'm^3', factor: 1 },
  m3: { dim: 'm^3', factor: 1 },
  'dm^3': { dim: 'm^3', factor: 1e-3 },
  dm3: { dim: 'm^3', factor: 1e-3 },
  'cm^3': { dim: 'm^3', factor: 1e-6 },
  cm3: { dim: 'm^3', factor: 1e-6 },
  'mm^3': { dim: 'm^3', factor: 1e-9 },
  mm3: { dim: 'm^3', factor: 1e-9 },

  // Densitet
  'kg/m^3': { dim: 'kg/m^3', factor: 1 },
  'kg/m3': { dim: 'kg/m^3', factor: 1 },
  'kg*m^-3': { dim: 'kg/m^3', factor: 1 },
  'g/cm^3': { dim: 'kg/m^3', factor: 1000 },
  'g/cm3': { dim: 'kg/m^3', factor: 1000 },
  'kg/dm^3': { dim: 'kg/m^3', factor: 1000 },
  'g/ml': { dim: 'kg/m^3', factor: 1000 },
  'g/l': { dim: 'kg/m^3', factor: 1 },

  // Vridmoment, elektriskt fält, intensitet, fjäderkonstant, rörelsemängd
  Nm: { dim: 'Nm', factor: 1 },
  'N*m': { dim: 'Nm', factor: 1 },
  kNm: { dim: 'Nm', factor: 1000 },
  'kN*m': { dim: 'Nm', factor: 1000 },
  'V/m': { dim: 'V/m', factor: 1 },
  'N/C': { dim: 'V/m', factor: 1 },
  'kV/m': { dim: 'V/m', factor: 1000 },
  'kV/cm': { dim: 'V/m', factor: 1e5 },
  'W/m^2': { dim: 'W/m^2', factor: 1 },
  'W/m2': { dim: 'W/m^2', factor: 1 },
  'kW/m^2': { dim: 'W/m^2', factor: 1000 },
  'mW/m^2': { dim: 'W/m^2', factor: 1e-3 },
  'N/m': { dim: 'N/m', factor: 1 },
  'kN/m': { dim: 'N/m', factor: 1000 },
  'N/cm': { dim: 'N/m', factor: 100 },
  'kg*m/s': { dim: 'kg*m/s', factor: 1 },
  Ns: { dim: 'kg*m/s', factor: 1 },
  'N*s': { dim: 'kg*m/s', factor: 1 },

  // Specifik värmekapacitet & entalpi
  'J/(kg*K)': { dim: 'J/(kg*K)', factor: 1 },
  'J/kgK': { dim: 'J/(kg*K)', factor: 1 },
  'J/(kg*°C)': { dim: 'J/(kg*K)', factor: 1 },
  'kJ/(kg*K)': { dim: 'J/(kg*K)', factor: 1000 },
  'kJ/kgK': { dim: 'J/(kg*K)', factor: 1000 },
  'kJ/(kg*°C)': { dim: 'J/(kg*K)', factor: 1000 },
  'J/kg': { dim: 'J/kg', factor: 1 },
  'kJ/kg': { dim: 'J/kg', factor: 1000 },
  'MJ/kg': { dim: 'J/kg', factor: 1e6 },
};

function parseUnitString(rawUnit: string): ParsedUnit | null {
  const u = rawUnit
    .trim()
    .replace(/\s+/g, '')
    .replace(/\^\{\s*([^{}]+)\s*\}/g, '^$1');
  if (!u) return null;

  if (EXACT_UNITS[u]) {
    return EXACT_UNITS[u];
  }

  if (PREFIXABLE_UNITS[u]) {
    return PREFIXABLE_UNITS[u];
  }

  // Kontrollera SI-prefix + enhet (t.ex. kN, mA, µA, MeV, kWh, MΩ)
  if (u.length >= 2) {
    const prefixChar = u[0];
    const basePart = u.slice(1);
    if (prefixChar in SI_PREFIXES && PREFIXABLE_UNITS[basePart]) {
      const base = PREFIXABLE_UNITS[basePart];
      return {
        dim: base.dim,
        factor: SI_PREFIXES[prefixChar] * base.factor,
      };
    }
  }

  // Fallback för övriga sammansatta enheter (t.ex. T*m/A, N*m^2/kg^2)
  if (/^[a-zA-ZåäöÅÄÖµμΩ°%*/^()0-9+-]+$/.test(u)) {
    return { dim: u.toLowerCase(), factor: 1 };
  }

  return null;
}

/**
 * Avgör om en uppgift är en ren kortsvarsuppgift (Delprov A)
 * som lämpar sig för automatisk snabbrättning.
 */
export function isAutoCheckableTask(
  task: Pick<MathTask, 'part' | 'shortAnswer'>
): boolean {
  if (normalizeExamPart(task.part) !== 'Delprov A') return false;

  const raw = (task.shortAnswer ?? '').trim();
  if (!raw || raw.length > 110) return false;

  const plain = raw.replace(/\$+/g, '').trim();
  if (!plain) return false;

  if (/^se\s+lösningsförslag/i.test(plain)) return false;
  if (/\ba\)\s*[\s\S]*\bb\)/i.test(plain)) return false;
  if (
    /^(?:bevis|verifiera|visa|förklara|motivera|skiss|rit|en\s+)/i.test(plain)
  ) {
    return false;
  }
  if (plain.includes(';')) return false;
  if ((plain.match(/:/g) ?? []).length >= 1) return false;

  return true;
}

/**
 * Analyserar uppgiftstexten och kortfacit för att ge eleven en diskret
 * indikator på svarsformat (avrundning, enhet eller flera svar).
 */
export function getAnswerFormatHint(
  task: Pick<MathTask, 'prompt' | 'shortAnswer'>
): AnswerFormatHint | null {
  const promptLower = (task.prompt ?? '').toLowerCase();
  const ansRaw = (task.shortAnswer ?? '').trim();
  const ansPlain = ansRaw
    .replace(/\$+/g, '')
    .replace(/(\d)\{,\}(\d)/g, '$1,$2')
    .trim();

  if (!ansPlain) return null;

  if (
    /avrunda|närmevärde|decimal(?:er)?|gällande\s+siffror|värdesiffror|närmaste\s+(?:heltal|tiondel|hundradel|tusendel|procent|tiotal|hundratal)/i.test(
      promptLower
    )
  ) {
    return {
      type: 'ROUNDED',
      label: 'Avrundat svar',
      detail: 'Följ angivet antal värdesiffror eller avrundning (glöm inte enhet)',
    };
  }

  if (
    /exakt/i.test(promptLower) ||
    /\\sqrt|√|\\pi|π|\\ln|\\lg/.test(ansRaw)
  ) {
    return {
      type: 'EXACT',
      label: 'Exakt svar',
      detail: 'Svara i exakt form (t.ex. bråk, √ eller π)',
    };
  }

  if (/\\pm|±|\boch\b/i.test(ansPlain)) {
    return {
      type: 'MULTI',
      label: 'Flera svar',
      detail: 'Separera svaren med kommatecken',
    };
  }

  return null;
}

function isNoSolutionText(str: string): boolean {
  const norm = str
    .replace(/\$+/g, '')
    .toLowerCase()
    .replace(/[.!?]+$/g, '')
    .trim();
  return /^(?:saknar\s+(?:reella\s+)?lösning(?:ar)?|inga\s+(?:reella\s+)?lösningar|ingen\s+(?:reell\s+)?lösning|ej\s+definierat|odefinierat|lösningsmängden\s+är\s+tom)$/.test(
    norm
  );
}

const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
};

function normalizeUnicodeSuperscripts(str: string): string {
  return str.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (seq) => {
    const mapped = seq
      .split('')
      .map((ch) => SUPERSCRIPT_MAP[ch] ?? ch)
      .join('');
    return `^${mapped}`;
  });
}

function cleanPhysicsString(raw: string): string {
  if (isNoSolutionText(raw)) {
    return 'NOSOLUTION';
  }

  let s = normalizeUnicodeSuperscripts(raw)
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:text|mathrm)\{\s*(och|eller)\s*\}/gi, ' $1 ')
    .replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, ' $1 ')
    .replace(/\\[,;!quad]+/g, ' ')
    .replace(/\\dfrac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '(($1)/($2))')
    .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '(($1)/($2))')
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, 'sqrt($1)')
    .replace(/√\s*\(([^()]+)\)/g, 'sqrt($1)')
    .replace(/√\s*(\d+(?:[.,]\d+)?|[a-zA-Z])/g, 'sqrt($1)')
    .replace(/\\pi\b|π/g, 'pi')
    .replace(/\\Omega\b/g, 'Ω')
    .replace(/\\mu\b/g, 'µ')
    .replace(/\\infty\b|∞|\boändligheten\b/gi, 'inf')
    .replace(/\\ln\b/g, 'ln')
    .replace(/\\lg\b/g, 'lg')
    .replace(/\\sin\b/g, 'sin')
    .replace(/\\cos\b/g, 'cos')
    .replace(/\\tan\b/g, 'tan')
    .replace(/\\cdot|\\times|[·×]/g, '*')
    .replace(/[−–]/g, '-')
    .replace(/\\pm|±/g, '+-')
    .replace(/\\le\b|≤/g, '<=')
    .replace(/\\ge\b|≥/g, '>=')
    .replace(/\\neq\b|≠/g, '!=')
    .replace(/\^\{\s*(?:\\circ|o|°)\s*\}|\^\\circ|\\degree\b/g, '°')
    .replace(/\^\{\s*([^{}]+)\s*\}/g, '^$1')
    .replace(/µ\s+([a-zA-ZΩ])/g, 'µ$1')
    .trim();

  // Byt svenskt decimalkomma mellan siffror mot punkt (t.ex. 9,82 eller 9{,}82 -> 9.82)
  s = s.replace(/(\d)\{,\}(\d)/g, '$1.$2');
  s = s.replace(/(\d),(\d)/g, '$1.$2');

  return s.replace(/\s+/g, ' ').trim();
}

function stripOptionalAssignment(expr: string): string {
  // Plocka ut högerledet vid t.ex. "F = 15 N", "v_0 = 12 m/s", "T_{1/2} = 8,0 d"
  const match = expr.match(
    /^[a-zA-ZΔ](?:_\{?[a-zA-Z0-9,/]+\}?|[a-zA-Z0-9])?(?:'\(x\)|\(x\))?\s*=\s*(.+)$/
  );
  return match ? match[1].trim() : expr;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenizeExpression(input: string): Token[] | null {
  const rawTokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/\d/.test(ch) || (ch === '.' && /\d/.test(input[i + 1] ?? ''))) {
      let numStr = '';
      while (i < input.length && /[\d.]/.test(input[i])) {
        numStr += input[i++];
      }
      // Stöd för vetenskaplig E-notation (t.ex. 1.6e-19, 3e8, 2.5E+4)
      if (
        (input[i] === 'e' || input[i] === 'E') &&
        /[+\-\d]/.test(input[i + 1] ?? '')
      ) {
        const nextAfterSign =
          input[i + 1] === '+' || input[i + 1] === '-'
            ? input[i + 2]
            : input[i + 1];
        if (/\d/.test(nextAfterSign ?? '')) {
          numStr += input[i++];
          if (input[i] === '+' || input[i] === '-') {
            numStr += input[i++];
          }
          while (i < input.length && /\d/.test(input[i])) {
            numStr += input[i++];
          }
        }
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) return null;
      rawTokens.push({ type: 'num', value: val });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z]/.test(input[i])) {
        ident += input[i++];
      }
      rawTokens.push({ type: 'ident', value: ident.toLowerCase() });
      continue;
    }

    if (ch === '(') {
      rawTokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      rawTokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      rawTokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    return null;
  }

  const withImplicitMul: Token[] = [];
  const isConstantIdent = (t: Token) =>
    t.type === 'ident' && (t.value === 'pi' || t.value === 'e');

  for (let idx = 0; idx < rawTokens.length; idx++) {
    const curr = rawTokens[idx];
    const prev = withImplicitMul[withImplicitMul.length - 1];

    if (prev) {
      const prevEndsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        isConstantIdent(prev);
      const currStartsValue =
        curr.type === 'num' ||
        curr.type === 'lparen' ||
        curr.type === 'ident';

      if (prevEndsValue && currStartsValue) {
        withImplicitMul.push({ type: 'op', value: '*' });
      }
    }

    withImplicitMul.push(curr);
  }

  return withImplicitMul;
}

/**
 * Säker rekursiv uttrycksberäknare utan eval() för numeriska svar
 * (t.ex. 3.0 * 10^8, 1.6e-19, 1/2, 2*sqrt(2), pi/3).
 */
function evaluateNumericExpression(expr: string): number | null {
  const tokens = tokenizeExpression(expr);
  if (!tokens || tokens.length === 0) return null;

  let pos = 0;

  const parseExpr = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;

    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        pos++;
        const right = parseTerm();
        if (right === null) return null;
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): number | null => {
    let left = parsePower();
    if (left === null) return null;

    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        pos++;
        const right = parsePower();
        if (right === null) return null;
        if (tok.value === '/') {
          if (Math.abs(right) < 1e-30) return null;
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parsePower = (): number | null => {
    const base = parseUnary();
    if (base === null) return null;

    if (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && tok.value === '^') {
        pos++;
        const exp = parsePower();
        if (exp === null) return null;
        return Math.pow(base, exp);
      }
    }
    return base;
  };

  const parseUnary = (): number | null => {
    if (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        pos++;
        const val = parseUnary();
        if (val === null) return null;
        return tok.value === '-' ? -val : val;
      }
    }
    return parsePrimary();
  };

  const parsePrimary = (): number | null => {
    if (pos >= tokens.length) return null;
    const tok = tokens[pos];

    if (tok.type === 'num') {
      pos++;
      return tok.value;
    }

    if (tok.type === 'lparen') {
      pos++;
      const inner = parseExpr();
      if (
        inner === null ||
        pos >= tokens.length ||
        tokens[pos].type !== 'rparen'
      ) {
        return null;
      }
      pos++;
      return inner;
    }

    if (tok.type === 'ident') {
      pos++;
      if (tok.value === 'pi') return Math.PI;
      if (tok.value === 'e') return Math.E;

      if (pos < tokens.length && tokens[pos].type === 'lparen') {
        pos++;
        const arg = parseExpr();
        if (
          arg === null ||
          pos >= tokens.length ||
          tokens[pos].type !== 'rparen'
        ) {
          return null;
        }
        pos++;

        if (tok.value === 'sqrt') return arg < 0 ? null : Math.sqrt(arg);
        if (tok.value === 'sin') return Math.sin(arg);
        if (tok.value === 'cos') return Math.cos(arg);
        if (tok.value === 'tan') return Math.tan(arg);
        if (tok.value === 'ln') return arg <= 0 ? null : Math.log(arg);
        if (tok.value === 'lg') return arg <= 0 ? null : Math.log10(arg);
        if (tok.value === 'abs') return Math.abs(arg);
      }
      return null;
    }

    return null;
  };

  const result = parseExpr();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

interface ParsedQuantity {
  numericExpr: string;
  value: number;
  unit: ParsedUnit | null;
}

function extractPhysicalQuantity(expr: string): ParsedQuantity | null {
  const trimmed = expr.trim();
  if (!trimmed) return null;

  // 1. Rent tal/uttryck utan enhet (t.ex. "15", "3.0 * 10^8", "1.6e-19")
  const pureNum = evaluateNumericExpression(trimmed);
  if (pureNum !== null) {
    return { numericExpr: trimmed, value: pureNum, unit: null };
  }

  // 2. Vidhäftad enhet utan mellanslag (t.ex. "15N", "20°C", "45°", "100%", "2.5kW", "500Ω")
  const attachedMatch = trimmed.match(
    /^(.+?\d|\))\s*([a-zA-ZåäöÅÄÖµμΩ°%][a-zA-ZåäöÅÄÖµμΩ°%*/^()0-9+-]*)$/
  );
  if (attachedMatch) {
    const left = attachedMatch[1].trim();
    const right = attachedMatch[2].trim();
    const leftNum = evaluateNumericExpression(left);
    const parsedUnit = parseUnitString(right);
    if (leftNum !== null && parsedUnit !== null) {
      return { numericExpr: left, value: leftNum, unit: parsedUnit };
    }
  }

  // 3. Mätetal och enhet separerade med mellanslag (t.ex. "3.0 * 10^8 m/s", "4.2 kJ/(kg*K)")
  for (let i = 1; i < trimmed.length; i++) {
    if (trimmed[i] === ' ') {
      const left = trimmed.slice(0, i).trim();
      const right = trimmed.slice(i + 1).trim();
      if (!left || !right) continue;
      const leftNum = evaluateNumericExpression(left);
      if (leftNum !== null) {
        const parsedUnit = parseUnitString(right);
        if (parsedUnit !== null) {
          return { numericExpr: left, value: leftNum, unit: parsedUnit };
        }
      }
    }
  }

  return null;
}

function estimateRoundingTolerance(numericExpr: string, value: number): number {
  const absVal = Math.abs(value);
  if (absVal === 0) return 1e-9;

  // Tillåt 1.5 % relativ avvikelse för värdesiffror/mellanavrundningar
  let tol = 0.015 * absVal;

  // Om svaret är avrundat till få decimaler (t.ex. 9.8 eller 2.4 * 10^-3), tillåt halva sista decimalsteget
  const mantissaMatch = numericExpr.match(
    /^([+-]?\d+(?:\.\d+)?)(?:\s*(?:\*\s*10\^|e)\s*([+-]?\d+))?$/i
  );
  if (mantissaMatch) {
    const mantissaStr = mantissaMatch[1];
    const exp = mantissaMatch[2] ? Number(mantissaMatch[2]) : 0;
    const dotIdx = mantissaStr.indexOf('.');
    if (dotIdx !== -1 && Number.isFinite(exp)) {
      const decimals = mantissaStr.length - dotIdx - 1;
      const lsdStep = Math.pow(10, -decimals + exp);
      tol = Math.max(tol, 0.55 * lsdStep);
    }
  }

  return tol;
}

function canonicalSymbolic(expr: string): string {
  return expr
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/\{|\}/g, '')
    .replace(/\*\*/g, '^');
}

function compareSingleItem(userItem: string, expectedItem: string): boolean {
  const uClean = cleanPhysicsString(userItem);
  const eClean = cleanPhysicsString(expectedItem);
  if (!uClean || !eClean) return false;

  if (uClean === 'NOSOLUTION' && eClean === 'NOSOLUTION') {
    return true;
  }

  const uValPart = stripOptionalAssignment(uClean);
  const eValPart = stripOptionalAssignment(eClean);

  const uQty = extractPhysicalQuantity(uValPart);
  const eQty = extractPhysicalQuantity(eValPart);

  if (uQty !== null && eQty !== null) {
    // Både elev och facit har angett enhet: kontrollera dimension och jämför i SI-enhet
    if (uQty.unit !== null && eQty.unit !== null) {
      if (uQty.unit.dim !== eQty.unit.dim) {
        return false;
      }
      const uSI = uQty.value * uQty.unit.factor;
      const eSI = eQty.value * eQty.unit.factor;
      const tol = estimateRoundingTolerance(
        eQty.numericExpr,
        eQty.value
      ) * eQty.unit.factor;
      return Math.abs(uSI - eSI) <= tol;
    }

    // Facit har enhet men eleven skrev enbart mätetalet (t.ex. när enheten framgår i frågan)
    if (uQty.unit === null && eQty.unit !== null) {
      const tol = estimateRoundingTolerance(eQty.numericExpr, eQty.value);
      return Math.abs(uQty.value - eQty.value) <= tol;
    }

    // Varken facit eller elev har enhet (t.ex. brytningsindex n = 1,33 eller friktionstal)
    if (uQty.unit === null && eQty.unit === null) {
      const tol = estimateRoundingTolerance(eQty.numericExpr, eQty.value);
      return Math.abs(uQty.value - eQty.value) <= tol;
    }

    // Facit saknar enhet men eleven lade till en enhet: godkänn om mätetalet stämmer
    if (uQty.unit !== null && eQty.unit === null) {
      const tol = estimateRoundingTolerance(eQty.numericExpr, eQty.value);
      return Math.abs(uQty.value - eQty.value) <= tol;
    }
  }

  // Fallback för rent text-/symboliska svar (t.ex. "uppåt", "alfa", "2x + 3")
  if (canonicalSymbolic(uClean) === canonicalSymbolic(eClean)) {
    return true;
  }
  if (canonicalSymbolic(uValPart) === canonicalSymbolic(eValPart)) {
    return true;
  }

  return false;
}

function expandPlusMinusParts(parts: string[]): string[] {
  const expanded: string[] = [];
  for (const part of parts) {
    const valPart = stripOptionalAssignment(part);
    const pmMatch = valPart.match(/^\+-\s*(.+)$/);
    if (pmMatch) {
      const mag = pmMatch[1].trim();
      expanded.push(mag, `-${mag}`);
    } else {
      expanded.push(part);
    }
  }
  return expanded;
}

function parseNamedAssignments(
  raw: string
): Array<{ varName: string; value: string }> | null {
  const cleaned = cleanPhysicsString(raw);
  const rawParts = cleaned
    .split(/\s*(?:,\s*(?![^()]*\))|;|\r?\n|&|\boch\b|\bsamt\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawParts.length < 2) return null;

  const assignments: Array<{ varName: string; value: string }> = [];
  for (const part of rawParts) {
    const m = part.match(
      /^([a-zA-ZåäöÅÄÖΔ](?:_\{?[a-zA-Z0-9,/]+\}?|[a-zA-Z0-9])?)\s*=\s*(.+)$/
    );
    if (!m) return null;
    const varName = m[1].toLowerCase().replace(/[{}]/g, '');
    const value = m[2].trim();
    if (!value) return null;
    assignments.push({ varName, value });
  }

  const uniqueVars = new Set(assignments.map((a) => a.varName));
  if (uniqueVars.size !== assignments.length) return null;

  return assignments;
}

export function checkShortAnswer(
  userInput: string,
  expectedShortAnswer: string
): AnswerCheckResult {
  const trimmedInput = userInput.trim();
  const cleanExpectedDisplay = expectedShortAnswer.replace(/\$+/g, '').trim();

  if (!trimmedInput) {
    return { isCorrect: false, normalizedExpected: cleanExpectedDisplay };
  }

  const expectedAssignments = parseNamedAssignments(expectedShortAnswer);
  if (expectedAssignments) {
    const userAssignments = parseNamedAssignments(trimmedInput);
    const isCorrect =
      userAssignments !== null &&
      userAssignments.length === expectedAssignments.length &&
      expectedAssignments.every((eItem) => {
        const uItem = userAssignments.find((u) => u.varName === eItem.varName);
        return (
          uItem !== undefined && compareSingleItem(uItem.value, eItem.value)
        );
      });
    return { isCorrect, normalizedExpected: cleanExpectedDisplay };
  }

  const splitParts = (str: string) =>
    expandPlusMinusParts(
      str
        .split(
          /\s*(?:,\s*(?![^()]*\))|;|\r?\n|&|\boch\b|\bsamt\b|\beller\b)\s*/i
        )
        .map((s) => s.trim())
        .filter(Boolean)
    );

  const expectedParts = splitParts(cleanPhysicsString(expectedShortAnswer));
  const userParts = splitParts(cleanPhysicsString(trimmedInput));

  if (
    expectedParts.length > 1 &&
    userParts.length === expectedParts.length
  ) {
    const used = new Array(expectedParts.length).fill(false);
    const allMatched = userParts.every((uPart) => {
      const matchIdx = expectedParts.findIndex(
        (ePart, idx) => !used[idx] && compareSingleItem(uPart, ePart)
      );
      if (matchIdx === -1) return false;
      used[matchIdx] = true;
      return true;
    });

    if (allMatched) {
      return { isCorrect: true, normalizedExpected: cleanExpectedDisplay };
    }
  }

  const singleMatch = compareSingleItem(trimmedInput, expectedShortAnswer);
  return {
    isCorrect: singleMatch,
    normalizedExpected: cleanExpectedDisplay,
  };
}