import { DEFAULT_COURSE, type CourseName, type MathTask } from '../types';

function buildSearchText(
  task: Pick<MathTask, 'subtopic' | 'prompt' | 'solution' | 'shortAnswer'>
): string {
  return `${task.subtopic ?? ''} ${task.prompt ?? ''} ${task.solution ?? ''} ${task.shortAnswer ?? ''}`.toLowerCase();
}

const COURSE_TOPIC_SUBTOPICS: Partial<
  Record<CourseName, Record<string, string[]>>
> = {
  'Fysik 1b': {
    'Rörelse och krafter': [
      'Likformig & likformigt accelererad rörelse',
      'Newtons lagar, tyngd & friktion',
      'Rörelsemängd & impuls',
      'Vridmoment & statisk jämvikt',
      'Tryck, Arkimedes princip & allmänna gaslagen',
    ],
    'Energi och energiresurser': [
      'Arbete, effekt & verkningsgrad',
      'Kinetisk, potentiell & mekanisk energi',
      'Energikällor, lagring & hållbar utveckling',
    ],
    Termodynamik: [
      'Termisk energi, värme & temperatur',
      'Fasomvandlingar & värmeutbyte',
    ],
    Elektricitet: [
      'Elektrisk laddning & homogena elektriska fält',
      'Spänning, ström, resistans & elektriska kretsar',
      'Elektrisk effekt, energi & polspänning',
      'Elektromagnetiska spektrumet',
    ],
    'Atom- och kärnfysik': [
      'Standardmodellen & materiens byggstenar',
      'Radioaktivt sönderfall, halveringstid & aktivitet',
      'Kärnreaktioner, bindningsenergi & stråldos',
    ],
    'Fysikens karaktär och arbetsmetoder': [
      'Mätosäkerhet, enhetsanalys & grafer',
      'Modeller, experiment & fysiken i omvärlden',
    ],
  },
  'Fysik 2': {
    'Rörelse och krafter i två dimensioner': [
      'Kaströrelse & tvådimensionell rörelse i fält',
      'Centralrörelse & gravitationsfält',
    ],
    'Svängningar och vågor': [
      'Harmonisk svängning & resonans',
      'Vågutbredning, brytning, diffraktion & interferens',
      'Akustik & tekniska vågtillämpningar',
    ],
    'Elektromagnetism och induktion': [
      'Magnetfält & elektriska laddningars rörelse i fält',
      'Elektromagnetisk induktion',
      'Växelström, generatorer & transformatorer',
    ],
    'Kvantfysik och relativitet': [
      'Fotoelektrisk effekt, fotoner & våg-partikeldualism',
      'Atomers elektronstruktur & spektra',
      'Speciella relativitetsteorin',
    ],
    'Astrofysik och kosmologi': [
      'Temperaturstrålning & jordens strålningsbalans',
      'Stjärnors strålning & undersökningsmetoder',
      'Universums utveckling, stjärnbildning & exoplaneter',
    ],
    'Fysikens karaktär och arbetsmetoder': [
      'Mätosäkerhet, felberäkningar & regressionsanalys',
      'Modeller, experiment & fysiken i omvärlden',
    ],
  },
};

const GENERIC_TOPIC_SUBTOPICS: Record<string, string[]> = {
  'Rörelse och krafter': [
    'Likformig & likformigt accelererad rörelse',
    'Newtons lagar, tyngd & friktion',
    'Rörelsemängd & impuls',
    'Vridmoment & statisk jämvikt',
    'Tryck, Arkimedes princip & allmänna gaslagen',
  ],
  'Energi och energiresurser': [
    'Arbete, effekt & verkningsgrad',
    'Kinetisk, potentiell & mekanisk energi',
    'Energikällor, lagring & hållbar utveckling',
  ],
  Termodynamik: [
    'Termisk energi, värme & temperatur',
    'Fasomvandlingar & värmeutbyte',
  ],
  Elektricitet: [
    'Elektrisk laddning & homogena elektriska fält',
    'Spänning, ström, resistans & elektriska kretsar',
    'Elektrisk effekt, energi & polspänning',
    'Elektromagnetiska spektrumet',
  ],
  'Atom- och kärnfysik': [
    'Standardmodellen & materiens byggstenar',
    'Radioaktivt sönderfall, halveringstid & aktivitet',
    'Kärnreaktioner, bindningsenergi & stråldos',
  ],
  'Rörelse och krafter i två dimensioner': [
    'Kaströrelse & tvådimensionell rörelse i fält',
    'Centralrörelse & gravitationsfält',
  ],
  'Svängningar och vågor': [
    'Harmonisk svängning & resonans',
    'Vågutbredning, brytning, diffraktion & interferens',
    'Akustik & tekniska vågtillämpningar',
  ],
  'Elektromagnetism och induktion': [
    'Magnetfält & elektriska laddningars rörelse i fält',
    'Elektromagnetisk induktion',
    'Växelström, generatorer & transformatorer',
  ],
  'Kvantfysik och relativitet': [
    'Fotoelektrisk effekt, fotoner & våg-partikeldualism',
    'Atomers elektronstruktur & spektra',
    'Speciella relativitetsteorin',
  ],
  'Astrofysik och kosmologi': [
    'Temperaturstrålning & jordens strålningsbalans',
    'Stjärnors strålning & undersökningsmetoder',
    'Universums utveckling, stjärnbildning & exoplaneter',
  ],
  'Fysikens karaktär och arbetsmetoder': [
    'Mätosäkerhet, enhetsanalys & grafer',
    'Mätosäkerhet, felberäkningar & regressionsanalys',
    'Modeller, experiment & fysiken i omvärlden',
  ],
};

/**
 * Returnerar momenten för ett givet ämnesområde och kurs (Gy25).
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
    'course' | 'topic' | 'subtopic' | 'prompt' | 'solution' | 'shortAnswer'
  >,
  allowedSet?: Set<string>
): string {
  const topic = (task.topic ?? '').trim();
  const topicLower = topic.toLowerCase();
  const text = buildSearchText(task);
  const isAllowed = (candidate: string) =>
    !allowedSet || allowedSet.has(candidate);

  // --- RÖRELSE OCH KRAFTER I TVÅ DIMENSIONER (Fysik 2) ---
  if (topicLower.includes('två dimensioner')) {
    if (
      isAllowed('Centralrörelse & gravitationsfält') &&
      /\b(?:centralrörelse|centripetal|cirkulär|kurva|krökningsradie|vinkelhastighet|loop|gravitation|satellit|omloppstid|banfart|kepler|planet|flykthastighet)\b/.test(
        text
      )
    ) {
      return 'Centralrörelse & gravitationsfält';
    }
    return 'Kaströrelse & tvådimensionell rörelse i fält';
  }

  // --- RÖRELSE OCH KRAFTER (Fysik 1b) ---
  if (topicLower.includes('rörelse') || topicLower.includes('kraft')) {
    if (
      isAllowed('Vridmoment & statisk jämvikt') &&
      /\b(?:vridmoment|momentjämvikt|hävarm|planka|tyngdpunkt|vippa)\b/.test(
        text
      )
    ) {
      return 'Vridmoment & statisk jämvikt';
    }
    if (
      isAllowed('Rörelsemängd & impuls') &&
      /\b(?:rörelsemängd|impuls|stöt|kollision)\b/.test(text)
    ) {
      return 'Rörelsemängd & impuls';
    }
    if (
      isAllowed('Tryck, Arkimedes princip & allmänna gaslagen') &&
      /\b(?:tryck|vätsketryck|arkimedes|lyftkraft|densitet|undanträngd|pascal|allmänna gaslagen|ideala gaslagen|ideal gas|gastryck|gasbehållare|boyle|charles|mol)\b/.test(
        text
      )
    ) {
      return 'Tryck, Arkimedes princip & allmänna gaslagen';
    }
    if (
      isAllowed('Newtons lagar, tyngd & friktion') &&
      /\b(?:newton|friktion|normalkraft|tyngd|tyngdkraft|tyngdacceleration|motkraft|dragkraft|spännkraft|kraftresultant|kraftdiagram|fjäderkraft|hooke)\b/.test(
        text
      )
    ) {
      return 'Newtons lagar, tyngd & friktion';
    }
    return 'Likformig & likformigt accelererad rörelse';
  }

  // --- ENERGI OCH ENERGIRESURSER (Fysik 1b) ---
  if (topicLower.includes('energi')) {
    if (
      isAllowed('Energikällor, lagring & hållbar utveckling') &&
      /\b(?:energikälla|förnybar|kärnkraft|vattenkraft|vindkraft|solcell|energilagring|batterilagring|klimat|hållbar|fossila)\b/.test(
        text
      )
    ) {
      return 'Energikällor, lagring & hållbar utveckling';
    }
    if (
      isAllowed('Kinetisk, potentiell & mekanisk energi') &&
      /\b(?:kinetisk|potentiell|mekanisk energi|rörelseenergi|lägesenergi|fjäderenergi|energiprincipen)\b/.test(
        text
      )
    ) {
      return 'Kinetisk, potentiell & mekanisk energi';
    }
    return 'Arbete, effekt & verkningsgrad';
  }

  // --- TERMODYNAMIK (Fysik 1b) ---
  if (topicLower.includes('termodynamik')) {
    if (
      isAllowed('Fasomvandlingar & värmeutbyte') &&
      /\b(?:smält|ångbildning|fasomvandling|fasövergång|isbit|kokning|kondensation|kalorimet|värmeutbyte)\b/.test(
        text
      )
    ) {
      return 'Fasomvandlingar & värmeutbyte';
    }
    return 'Termisk energi, värme & temperatur';
  }

  // --- ELEKTROMAGNETISM OCH INDUKTION (Fysik 2) ---
  if (
    topicLower.includes('elektromagnetism') ||
    topicLower.includes('induktion')
  ) {
    if (
      isAllowed('Växelström, generatorer & transformatorer') &&
      /\b(?:transformator|växelström|växelspänning|effektivvärde|primärspole|sekundärspole|generator)\b/.test(
        text
      )
    ) {
      return 'Växelström, generatorer & transformatorer';
    }
    if (
      isAllowed('Elektromagnetisk induktion') &&
      /\b(?:induktion|inducerad|faraday|lenz|magnetiskt flöde|flödesförändring)\b/.test(
        text
      )
    ) {
      return 'Elektromagnetisk induktion';
    }
    return 'Magnetfält & elektriska laddningars rörelse i fält';
  }

  // --- ELEKTRICITET (Fysik 1b – utan magnetism i Gy25) ---
  if (topicLower.includes('elektricitet')) {
    if (
      isAllowed('Elektromagnetiska spektrumet') &&
      /\b(?:elektromagnetiska spektrumet|spektrum|radiovåg|mikrovåg|infraröd|ultraviolett|röntgenstrålning)\b/.test(
        text
      )
    ) {
      return 'Elektromagnetiska spektrumet';
    }
    if (
      isAllowed('Elektrisk effekt, energi & polspänning') &&
      /\b(?:effekt|polspänning|inre resistans|elektromotorisk|ems|kilowattimme|kwh)\b/.test(
        text
      )
    ) {
      return 'Elektrisk effekt, energi & polspänning';
    }
    if (
      isAllowed('Elektrisk laddning & homogena elektriska fält') &&
      /\b(?:coulomb|fältstyrka|laddning|elementarladdning|homogent elektriskt fält|elektriskt fält|plattkondensator)\b/.test(
        text
      )
    ) {
      return 'Elektrisk laddning & homogena elektriska fält';
    }
    return 'Spänning, ström, resistans & elektriska kretsar';
  }

  // --- ATOM- OCH KÄRNFYSIK (Fysik 1b) ---
  if (topicLower.includes('atom') || topicLower.includes('kärn')) {
    if (
      isAllowed('Standardmodellen & materiens byggstenar') &&
      /\b(?:standardmodell|kvark|lepton|boson|hadron|elementarpartikel|antimateria|neutrino)\b/.test(
        text
      )
    ) {
      return 'Standardmodellen & materiens byggstenar';
    }
    if (
      isAllowed('Kärnreaktioner, bindningsenergi & stråldos') &&
      /\b(?:massdefekt|massaenergiekvivalens|bindningsenergi|kärnreaktion|fission|fusion|kärnklyvning|stråldos|absorberad dos|ekvivalent dos|sievert|gray)\b/.test(
        text
      )
    ) {
      return 'Kärnreaktioner, bindningsenergi & stråldos';
    }
    return 'Radioaktivt sönderfall, halveringstid & aktivitet';
  }

  // --- SVÄNGNINGAR OCH VÅGOR (Fysik 2) ---
  if (topicLower.includes('svängning') || topicLower.includes('våg')) {
    if (
      isAllowed('Akustik & tekniska vågtillämpningar') &&
      /\b(?:akustik|ljud|decibel|ljudnivå|doppler|ultraljud|resonanslåda)\b/.test(
        text
      )
    ) {
      return 'Akustik & tekniska vågtillämpningar';
    }
    if (
      isAllowed('Vågutbredning, brytning, diffraktion & interferens') &&
      /\b(?:gitter|brytning|interferens|diffraktion|dubbelspalt|laser|våglängd|totalreflektion|snell)\b/.test(
        text
      )
    ) {
      return 'Vågutbredning, brytning, diffraktion & interferens';
    }
    return 'Harmonisk svängning & resonans';
  }

  // --- KVANTFYSIK OCH RELATIVITET (Fysik 2) ---
  if (topicLower.includes('kvant') || topicLower.includes('relativitet')) {
    if (
      isAllowed('Speciella relativitetsteorin') &&
      /\b(?:relativitet|lorentzfaktor|tidsdilatation|längdkontraktion|egentid|ljusets hastighet|relativistisk)\b/.test(
        text
      )
    ) {
      return 'Speciella relativitetsteorin';
    }
    if (
      isAllowed('Atomers elektronstruktur & spektra') &&
      /\b(?:elektronstruktur|energinivå|spektra|spektrum|emissionsspektrum|absorptionsspektrum|bohr|kvanttal)\b/.test(
        text
      )
    ) {
      return 'Atomers elektronstruktur & spektra';
    }
    return 'Fotoelektrisk effekt, fotoner & våg-partikeldualism';
  }

  // --- ASTROFYSIK OCH KOSMOLOGI (Fysik 2) ---
  if (topicLower.includes('astro') || topicLower.includes('kosmologi')) {
    if (
      isAllowed('Temperaturstrålning & jordens strålningsbalans') &&
      /\b(?:temperaturstrålning|strålningsbalans|växthuseffekt|albedo|solarkonstant|stefan-boltzmann|wien)\b/.test(
        text
      )
    ) {
      return 'Temperaturstrålning & jordens strålningsbalans';
    }
    if (
      isAllowed('Universums utveckling, stjärnbildning & exoplaneter') &&
      /\b(?:exoplanet|stjärnbildning|stjärnutveckling|rödförskjutning|hubble|kosmologi|big bang|bakgrundsstrålning|supernova|vit dvärg|svart hål|galax)\b/.test(
        text
      )
    ) {
      return 'Universums utveckling, stjärnbildning & exoplaneter';
    }
    return 'Stjärnors strålning & undersökningsmetoder';
  }

  // --- FYSIKENS KARAKTÄR OCH ARBETSMETODER (Fysik 1b & Fysik 2) ---
  if (topicLower.includes('karaktär') || topicLower.includes('arbetsmetoder')) {
    if (
      isAllowed('Modeller, experiment & fysiken i omvärlden') &&
      /\b(?:modell|hypotes|experiment|undersökning|etik|hållbar|omvärld|argumentation|vetenskaplig)\b/.test(
        text
      )
    ) {
      return 'Modeller, experiment & fysiken i omvärlden';
    }
    if (isAllowed('Mätosäkerhet, felberäkningar & regressionsanalys')) {
      return 'Mätosäkerhet, felberäkningar & regressionsanalys';
    }
    return 'Mätosäkerhet, enhetsanalys & grafer';
  }

  return topic || 'Allmänt';
}

/**
 * Returnerar uppgiftens moment – garanterat inom kursens och
 * ämnesområdets tillåtna momentlista när en sådan finns definierad.
 */
export function getTaskSubtopic(
  task: Pick<
    MathTask,
    'course' | 'topic' | 'subtopic' | 'prompt' | 'solution' | 'shortAnswer'
  >
): string {
  const resolvedCourse = task.course || DEFAULT_COURSE;
  const topic = (task.topic ?? '').trim();
  const explicit = (task.subtopic ?? '').trim();
  const courseAllowed = COURSE_TOPIC_SUBTOPICS[resolvedCourse]?.[topic];

  if (courseAllowed && courseAllowed.length > 0) {
    if (explicit && courseAllowed.includes(explicit)) {
      return explicit;
    }
    const allowedSet = new Set(courseAllowed);
    const classified = classifyTaskText(
      { ...task, course: resolvedCourse },
      allowedSet
    );
    return allowedSet.has(classified) ? classified : courseAllowed[0];
  }

  if (explicit) return explicit;
  return classifyTaskText({ ...task, course: resolvedCourse });
}