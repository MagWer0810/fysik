import type { MathTask } from '../types';
import { getTaskSubtopic } from './subtopicClassifier';

export interface TaskHintResult {
  step1: string;
  step2?: string;
  customHint?: string;
  firstStep?: string;
  formulaTip: string;
}

function hasBalancedMath(text: string): boolean {
  const displayMatches = text.match(/\$\$/g);
  if (displayMatches && displayMatches.length % 2 !== 0) return false;

  const withoutDisplay = text.replace(/\$\$[\s\S]*?\$\$/g, '');
  const inlineMatches = withoutDisplay.match(/\$/g);
  if (inlineMatches && inlineMatches.length % 2 !== 0) return false;

  return true;
}

function normalizeForComparison(text: string): string {
  return text
    .replace(/\$+/g, '')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}\s.,;:!?()[\]]/g, '')
    .toLowerCase();
}

function extractFirstSentenceOutsideMath(text: string): string {
  let inDisplayMath = false;
  let inInlineMath = false;
  let braceDepth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '\\') {
      i++;
      continue;
    }

    if (ch === '$' && next === '$' && !inInlineMath) {
      inDisplayMath = !inDisplayMath;
      i++;
      continue;
    }

    if (ch === '$' && !inDisplayMath) {
      inInlineMath = !inInlineMath;
      continue;
    }

    if (!inDisplayMath && !inInlineMath) {
      if (ch === '{') braceDepth++;
      else if (ch === '}' && braceDepth > 0) braceDepth--;

      if (
        braceDepth === 0 &&
        (ch === '.' || ch === '!' || ch === '?') &&
        (!next || /\s/.test(next))
      ) {
        return text.slice(0, i + 1).trim();
      }
    }
  }

  return text.trim();
}

function extractSafeFirstStep(
  solution: string,
  shortAnswer: string
): string | undefined {
  if (!solution || !solution.trim()) return undefined;

  // Ta bort eventuell avslutande "Svar: ..."-rad
  const withoutFinalAnswer = solution
    .replace(/\n?\s*(?:Svar|Kortfacit)\s*:[\s\S]*$/i, '')
    .trim();

  if (!withoutFinalAnswer) return undefined;

  // Dela upp i stycken men håll ihop $$...$$-block
  const blocks: string[] = [];
  let current: string[] = [];
  let insideDisplayBlock = false;

  for (const line of withoutFinalAnswer.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed && !insideDisplayBlock) {
      if (current.length > 0) {
        blocks.push(current.join('\n'));
        current = [];
      }
      continue;
    }

    const displayCount = (trimmed.match(/\$\$/g) || []).length;
    if (displayCount % 2 === 1) {
      insideDisplayBlock = !insideDisplayBlock;
    }
    current.push(trimmed);
  }

  if (current.length > 0) {
    blocks.push(current.join('\n'));
  }

  // Hoppa över rena rubrikrader som "Lösning:" eller "Steg 1:"
  let candidate = blocks[0] ?? '';
  if (/^(?:Lösning|Steg\s*1|Ansats)\s*:?\s*$/i.test(candidate) && blocks[1]) {
    candidate = blocks[1];
  }

  // Om första blocket är ren text/inline-matematik, ta första meningen
  if (!candidate.includes('$$')) {
    candidate = extractFirstSentenceOutsideMath(candidate);
  }

  // Om första raden är en kedja med implikationspilar (=>), visa bara första ledet
  const arrowMatch = candidate.match(
    /^(.*?)(\s*(?:\\Rightarrow|\\implies|=>)\s*)/
  );
  if (arrowMatch) {
    let leftSide = arrowMatch[1].trim();
    const dollarCount = (leftSide.match(/\$/g) || []).length;
    if (dollarCount % 2 === 1) {
      leftSide = `${leftSide}$`;
    }
    candidate = leftSide;
  }

  if (candidate.length < 12 || !hasBalancedMath(candidate)) {
    return undefined;
  }

  const normCandidate = normalizeForComparison(candidate);
  const normAnswer = normalizeForComparison(shortAnswer);

  if (!normCandidate) return undefined;
  if (
    normAnswer.length >= 2 &&
    (normCandidate === normAnswer || normCandidate.endsWith(normAnswer))
  ) {
    return undefined;
  }

  return candidate;
}

function getTopicFormulaTip(
  topic: string,
  prompt: string,
  subtopic?: string
): string {
  const combined = `${topic} ${subtopic ?? ''} ${prompt}`.toLowerCase();

  // --- FYSIK 2: Rörelse och krafter i två dimensioner ---
  if (
    /kaströrelse|kastvidd|kastbana|utgångsvinkel|tvådimensionell rörelse|avböjningsplatt/.test(
      combined
    )
  ) {
    return 'Dela upp rörelsen i horisontell $x$-led med konstant hastighet ($x = v_{0x} t$) och vertikal $y$-led med konstant acceleration ($y = v_{0y} t + \\frac{a_y t^2}{2}$, där $a_y = -g$ eller $a_y = \\frac{qE}{m}$). Tiden $t$ binder ihop riktningarna.';
  }

  if (
    /centralrörelse|centripetal|kurva|krökningsradie|gravitationsfält|satellit|omloppstid|banfart/.test(
      combined
    )
  ) {
    return 'Ställ upp ett kraftdiagram och sätt kraftresultanten in mot cirkelns centrum lika med centripetalkraften $F_c = \\frac{mv^2}{r} = \\frac{4\\pi^2 m r}{T^2}$. Vid satellitbanor är $F_c = G\\frac{Mm}{r^2}$.';
  }

  // --- FYSIK 1b: Rörelse och krafter ---
  if (/vridmoment|momentjämvikt|hävarm|planka|tyngdpunkt/.test(combined)) {
    return 'Välj en lämplig vridningspunkt (gärna där en okänd kraft angriper) och ställ upp momentjämvikt $\\sum M_{\\text{medurs}} = \\sum M_{\\text{moturs}}$ med $M = F \\cdot l$, samt kraftjämvikt $\\sum F = 0$.';
  }

  if (/rörelsemängd|impuls|stöt|kollision/.test(combined)) {
    return 'Välj positiv riktning och teckna rörelsemängd $p = mv$ med tecken. Vid stöt utan yttre krafter bevaras rörelsemängden ($m_1 v_{1\\text{före}} + m_2 v_{2\\text{före}} = m_1 v_{1\\text{efter}} + m_2 v_{2\\text{efter}}$), och impulsen är $I = F\\Delta t = \\Delta p$.';
  }

  if (
    /tryck|arkimedes|lyftkraft|vätsketryck|allmänna gaslagen|ideala gaslagen|gastryck|behållare/.test(
      combined
    )
  ) {
    return 'Kontrollera om uppgiften gäller tryck $p = \\frac{F}{A}$, vätsketryck $p = p_0 + \\rho g h$, Arkimedes princip $F_L = \\rho_{\\text{vätska}} V_{\\text{undanträngd}} g$ eller allmänna gaslagen $\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}$ (glöm inte att omvandla temperatur till kelvin: $T = t + 273{,}15$).';
  }

  if (
    /friktion|normalkraft|tyngdkraft|newton|lutande plan|dragkraft|motkraft/.test(
      combined
    )
  ) {
    return 'Rita ut alla krafter som verkar på kroppen och använd Newtons andra lag $F_{\\text{res}} = ma$ (vid vila eller konstant hastighet är $F_{\\text{res}} = 0$). Friktionskraften ges av $F_f = \\mu F_N$.';
  }

  if (
    /likformig|acceleration|fritt fall|bromssträcka|s-t|v-t/.test(combined)
  ) {
    return 'Skriv upp kända storheter ur $s$, $v_0$, $v$, $a$ och $t$ i SI-enheter och välj rätt rörelseformel: $v = v_0 + at$, $s = v_0 t + \\frac{at^2}{2}$ eller $v^2 - v_0^2 = 2as$.';
  }

  // --- FYSIK 1b: Energi och energiresurser ---
  if (
    /verkningsgrad|effekt|arbete|kinetisk|potentiell|lägesenergi|rörelseenergi|energiprincip|energiresurs/.test(
      combined
    )
  ) {
    return 'Använd energiprincipen $E_{\\text{före}} = E_{\\text{efter}}$ med $E_k = \\frac{mv^2}{2}$ och $E_p = mgh$. Vid effekt- och förlustberäkningar gäller $W = Fs$, $P = \\frac{E}{t}$ och verkningsgraden $\\eta = \\frac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}}$.';
  }

  // --- FYSIK 1b: Termodynamik ---
  if (
    /termodynamik|värme|värmekapacitet|fasomvandling|fasövergång|smält|ångbildning|termisk energi/.test(
      combined
    )
  ) {
    return 'Teckna energibalansen $Q_{\\text{avgiven}} = Q_{\\text{upptagen}}$. Använd $Q = cm\\Delta T$ vid temperaturändring och $Q = l_s m$ respektive $Q = l_{\\text{å}} m$ vid fasomvandling vid konstant temperatur.';
  }

  // --- FYSIK 2: Elektromagnetism och induktion ---
  if (
    /induktion|magnetiskt flöde|flödestäthet|lenz|faraday|transformator|växelström|generator|magnetfält|lorentz/.test(
      combined
    )
  ) {
    return 'Vid magnetisk kraft på ledare/laddning gäller $F = BIl$ och $F = QvB$. Vid induktion gäller $\\Phi = BA$, $e = -N\\frac{\\Delta \\Phi}{\\Delta t}$ (eller $e = Blv$), och för en ideal transformator $\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}$.';
  }

  // --- FYSIK 1b: Elektricitet ---
  if (
    /elektricitet|resistans|ohm|parallellkoppl|seriekoppl|polspänning|inre resistans|homogena elektriska fält|elektriskt fält|elektromagnetiska spektrumet/.test(
      combined
    )
  ) {
    return 'Använd Ohms lag $U = RI$, effektformeln $P = UI$ och kopplingslagarna ($R_{\\text{serie}} = R_1 + R_2$, $\\frac{1}{R_{\\text{par}}} = \\frac{1}{R_1} + \\frac{1}{R_2}$). Vid inre resistans gäller $U = \\mathcal{E} - R_i I$, och i homogena elektriska fält är $E = \\frac{U}{d}$ samt $F = QE$.';
  }

  // --- FYSIK 1b: Atom- och kärnfysik ---
  if (
    /standardmodell|halveringstid|sönderfall|aktivitet|massdefekt|bindningsenergi|fission|fusion|stråldos|kärn/.test(
      combined
    )
  ) {
    return 'Vid radioaktivt sönderfall gäller $A = A_0 \\left(\\frac{1}{2}\\right)^{t/T_{1/2}}$ (och motsvarande för $N$ och $m$). Vid kärnreaktioner beräknas massdefekten $\\Delta m = m_{\\text{före}} - m_{\\text{efter}}$ och energin $\\Delta E = \\Delta m \\cdot 931{,}5\\text{ MeV/u}$.';
  }

  // --- FYSIK 2: Svängningar och vågor ---
  if (
    /svängning|pendel|våg|gitter|brytning|interferens|diffraktion|stående våg|resonans|akustik|decibel|ljud/.test(
      combined
    )
  ) {
    return 'För pendlar gäller $T = 2\\pi\\sqrt{\\frac{m}{k}}$ respektive $T = 2\\pi\\sqrt{\\frac{l}{g}}$. För vågor gäller $v = f\\lambda$, brytningslagen $n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2$ och gitterekvationen $d\\sin\\alpha_k = k\\lambda$.';
  }

  // --- FYSIK 2: Kvantfysik och relativitet ---
  if (
    /fotoelektrisk|foton|utträdesarbete|de broglie|elektronstruktur|spektra|spektrum|relativitet|lorentzfaktor|tidsdilatation|längdkontraktion/.test(
      combined
    )
  ) {
    return 'För fotoner och atomövergångar gäller $E_{\\text{foton}} = hf = \\frac{hc}{\\lambda} = \\Delta E$ samt $hf = W_u + E_{k,\\max}$ och $\\lambda = \\frac{h}{p}$. Vid höga hastigheter används lorentzfaktorn $\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}$ med $\\Delta t = \\gamma\\Delta t_0$ och $l = \\frac{l_0}{\\gamma}$.';
  }

  // --- FYSIK 2: Astrofysik och kosmologi ---
  if (
    /astro|kosmologi|stjärn|strålningsbalans|temperaturstrålning|wien|stefan-boltzmann|rödförskjutning|hubble|exoplanet/.test(
      combined
    )
  ) {
    return 'Använd Wiens förskjutningslag $\\lambda_{\\max} T = 2{,}898 \\cdot 10^{-3}\\text{ m}\\cdot\\text{K}$, Stefan-Boltzmanns lag $P = \\sigma A T^4$ (med $A = 4\\pi R^2$ för en stjärna) samt rödförskjutningen $z = \\frac{\\lambda - \\lambda_0}{\\lambda_0} \\approx \\frac{v}{c}$ och Hubbles lag $v = H_0 d$.';
  }

  // --- Fysikens karaktär och arbetsmetoder ---
  if (
    /mätosäkerhet|enhetsanalys|felberäkning|regressionsanalys|arbetsmetod|modell|experiment/.test(
      combined
    )
  ) {
    return 'Omvandla alla givna storheter till SI-grundenheter ($\\text{kg}$, $\\text{m}$, $\\text{s}$, $\\text{A}$, $\\text{K}$), kontrollera gällande siffror och beräkna absolut osäkerhet som $\\Delta x = \\frac{x_{\\max} - x_{\\min}}{2}$.';
  }

  return 'Skriv upp givna och sökta storheter i SI-enheter, rita en tydlig skiss med riktningar/krafter och välj rätt fysikaliskt samband i formelsamlingen.';
}

export function getTaskHint(
  task: MathTask & { hint?: string }
): TaskHintResult {
  const resolvedSubtopic = getTaskSubtopic(task);
  const formulaTip = getTopicFormulaTip(
    task.topic,
    task.prompt,
    resolvedSubtopic
  );
  const autoFirstStep = extractSafeFirstStep(task.solution, task.shortAnswer);
  const customHint = task.hint?.trim();

  if (customHint) {
    const parts = customHint
      .split('||')
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 2) {
      return {
        step1: parts[0],
        step2: parts.slice(1).join('\n\n'),
        customHint,
        firstStep: parts.slice(1).join('\n\n'),
        formulaTip,
      };
    }

    const singleCustom = parts[0] ?? customHint;
    const distinctAutoStep =
      autoFirstStep &&
      normalizeForComparison(autoFirstStep) !==
        normalizeForComparison(singleCustom)
        ? autoFirstStep
        : undefined;

    return {
      step1: singleCustom,
      step2: distinctAutoStep,
      customHint: singleCustom,
      firstStep: distinctAutoStep,
      formulaTip,
    };
  }

  const distinctStep2 =
    autoFirstStep &&
    normalizeForComparison(autoFirstStep) !== normalizeForComparison(formulaTip)
      ? autoFirstStep
      : undefined;

  return {
    step1: formulaTip,
    step2: distinctStep2,
    firstStep: distinctStep2,
    formulaTip,
  };
}