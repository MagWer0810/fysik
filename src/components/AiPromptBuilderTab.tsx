import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  Eye,
} from 'lucide-react';
import {
  COURSE_CATALOG,
  getTopicDisplayLabel,
  type CourseName,
  type ExamPart,
  type MathTask,
} from '../types';
import { buildAiPromptTemplate, parseMarkdownTasks } from '../lib/taskParser';
import { getSubtopicsForTopic } from '../lib/subtopicClassifier';
import {
  CHATGPT_URL,
  GEMINI_URL,
  copyTextSafely,
  downloadMarkdownFile,
  getDefaultMdFilename,
  upgradeLegacyFigureBlocks,
} from './taskCreatorUtils';

type CourseDefinition = (typeof COURSE_CATALOG)[number];
type FigureOption = 'none' | 'graph' | 'triangle' | 'unit-circle' | 'auto';

interface Props {
  targetCourse: CourseName;
  targetCourseDef: CourseDefinition;
  teacherPin: string;
  searchablePool: MathTask[];
  busy: boolean;
  markdownInput: string;
  onMarkdownInputChange: (val: string) => void;
  onSendParsedToPreview: (tasks: MathTask[]) => void;
  onSwitchToMarkdownTab: () => void;
  onStatusMsg: (msg: string) => void;
  onErrorMsg: (msg: string) => void;
}

export default function AiPromptBuilderTab({
  targetCourse,
  targetCourseDef,
  teacherPin,
  searchablePool,
  busy,
  markdownInput,
  onMarkdownInputChange,
  onSendParsedToPreview,
  onSwitchToMarkdownTab,
  onStatusMsg,
  onErrorMsg,
}: Props) {
  const [aiPart, setAiPart] = useState<ExamPart | 'MIXED'>('Delprov B');
  const [aiTopic, setAiTopic] = useState<string>('MIXED');
  const [aiSubtopic, setAiSubtopic] = useState<string>('ANY');
  const [aiLevel, setAiLevel] = useState<'E' | 'C' | 'A' | 'MIXED'>('MIXED');
  const [aiCountInput, setAiCountInput] = useState<string>('3');
  const [aiFigureType, setAiFigureType] = useState<FigureOption>('none');
  const [aiCustomNotes, setAiCustomNotes] = useState<string>('');
  const [aiPastedResponse, setAiPastedResponse] = useState<string>('');
  const [autoDownloadMdOnPaste, setAutoDownloadMdOnPaste] = useState<boolean>(true);
  const [askAiForFile, setAskAiForFile] = useState<boolean>(true);
  const [copiedBuiltPrompt, setCopiedBuiltPrompt] = useState<boolean>(false);
  const [showGeneratedPrompt, setShowGeneratedPrompt] = useState<boolean>(false);

  const aiCount = useMemo(() => {
    const parsed = parseInt(aiCountInput, 10);
    if (!Number.isFinite(parsed)) return 3;
    return Math.max(1, Math.min(15, parsed));
  }, [aiCountInput]);

  const aiAvailableSubtopics = useMemo(() => {
    if (aiTopic === 'MIXED') return [];
    const matching = searchablePool.filter(
      (t) => t.course === targetCourse && t.topic === aiTopic
    );
    return getSubtopicsForTopic(aiTopic, targetCourse, matching);
  }, [aiTopic, searchablePool, targetCourse]);

  useEffect(() => {
    setAiTopic('MIXED');
    setAiSubtopic('ANY');
  }, [targetCourse]);

  const composedPrompt = useMemo(() => {
    const targetCount = aiCount;
    const rawBaseTemplate = buildAiPromptTemplate(targetCourseDef.id);
    const templateLines = rawBaseTemplate.split('\n');
    if (templateLines.length > 0) {
      templateLines[0] = templateLines[0].replace(
        /\b\d+(\s+(?:st\.?|NP-liknande|nya|fullständiga|varierade|olika))*\s+(uppgifter|fysikuppgifter|matematikuppgifter|NP-uppgifter)\b/i,
        (match) => match.replace(/\b\d+\b/, String(targetCount))
      );
    }
    const baseTemplate = templateLines.join('\n');

    const topicInstruction =
      aiTopic === 'MIXED'
        ? `Blanda lämpliga ämnesområden från ${targetCourseDef.id}.`
        : `Ämnesområde: ${getTopicDisplayLabel(targetCourse, aiTopic)}${
            aiSubtopic !== 'ANY' ? ` (specifikt moment: ${aiSubtopic})` : ''
          }.`;

    const partInstruction =
      aiPart === 'MIXED'
        ? 'Variera mellan Delprov A (utan digitala verktyg) och Delprov B (med digitala verktyg).'
        : aiPart === 'Delprov A'
          ? 'Delprov A (UTAN miniräknare/digitala verktyg – fokusera på begreppsförståelse, resonemang eller enkla tal som går att räkna för hand med g ≈ 10 m/s²).'
          : 'Delprov B (MED miniräknare/digitala verktyg och formelsamling – får innehålla realistiska mätvärden, tiopotenser, naturkonstanter och flerstegsberäkningar).';

    const levelInstruction =
      aiLevel === 'MIXED'
        ? 'Blanda svårighetsgrader med tydlig progression (E-, C- och A-nivå).'
        : `Samtliga uppgifter ska ligga på betygsnivå ${aiLevel}.`;

    const figureInstructionMap: Record<FigureOption, string> = {
      none: 'Skapa rena text-/formeluppgifter utan ```figur-block.',
      graph:
        'Inkludera en ```figur-kodruta av typen `"graph"` i VARJE uppgift (t.ex. $s$-$t$-, $v$-$t$- eller $F$-$s$-graf). Följ exakt JSON-strukturen i mallen ovan med `"functions": [{ "fn": "...", "label": "..." }]` och vid skuggad area (t.ex. sträcka eller arbete) `"shaded": [{ "upper": "...", "lower": "0", "from": ..., "to": ... }]`. Lägg ALDRIG `"fn"` på rotnivå! Anpassa `xMin`, `xMax`, `yMin`, `yMax` så att kurvor och skuggade områden syns tydligt.',
      triangle:
        'Inkludera en ```figur-kodruta av typen `"triangle"` i VARJE uppgift (t.ex. kraftkomposanter, sluttande plan eller optikgeometri) enligt exakt JSON-strukturen i mallen ovan (`"sas"`, `"sideLabels"`, `"angles"`).',
      'unit-circle':
        'Inkludera en ```figur-kodruta av typen `"unit-circle"` (med bindestreck) i VARJE uppgift (t.ex. fasvinkel eller cirkulär centralrörelse) enligt exakt JSON-strukturen i mallen ovan (`"angleDeg"`, `"angleLabel"`, `"pointLabel"`).',
      auto: 'Lägg till en ```figur-kodruta endast när en rörelsegraf, krafttriangel eller fasvinkel genuint behövs för att lösa uppgiften, och följ exakt JSON-strukturen i mallen ovan (`"functions"`, `"shaded"`, `"triangle"` eller `"unit-circle"`).',
    };

    const outputFormatRule = askAiForFile
      ? `VIKTIGT OM FIL & FORMAT: Skapa och bifoga en nedladdningsbar Markdown-fil med filnamnet \`fysik-uppgifter.md\` som innehåller samtliga ${targetCount} uppgifter (börja med \`### Uppgift 1\` och avsluta med \`### Uppgift ${targetCount}\`). Skriv DESSUTOM ut hela Markdown-koden direkt i chatten i ett rått kodblock (\`\`\`markdown ... \`\`\`) så att den enkelt kan kopieras.`
      : `VIKTIGT: Svara ENDAST med samtliga ${targetCount} färdiga uppgifter i ren Markdown (börja direkt med \`### Uppgift 1\` och avsluta med \`### Uppgift ${targetCount}\`). Skriv ingen inledande hälsning och ingen avslutande kommentar.`;

    return [
      `UPPDRAG: Skapa EXAKT ${targetCount} st fullständiga fysikuppgifter (numrerade från \`### Uppgift 1\` hela vägen till \`### Uppgift ${targetCount}\`) för kursen ${targetCourseDef.id}. Avbryt inte efter 5 uppgifter – leverera samtliga ${targetCount} st i ett och samma svar.`,
      '',
      baseTemplate,
      '',
      '---',
      '### KVALITETSKRAV (GY25 FYSIK)',
      '- **Fysikalisk och matematisk precision:** Kontrollräkna varje uppgift i två steg innan du skriver ut facit så att storheter, konstanter ($g = 9{,}82\\text{ m/s}^2$ etc.), värdesiffror och SI-enheter stämmer 100 %.',
      '- **Realistisk kontext:** Använd verklighetstrogna mätvärden och vardags- eller laborationsnära situationer. Undvik orimliga tal.',
      '- **Fullständiga fält i varje uppgift:** Varje uppgift MÅSTE innehålla:',
      '  - Rubrik: `### Uppgift X | Delprov A/B | Ämnesområde | Nivå E/C/A (t.ex. 1 E, 1 C)`',
      '  - `Moment: <specifikt centralt innehåll>`',
      '  - Själva uppgiftstexten (med eventuell ```figur-kodruta i exakt samma JSON-format som i mallen ovan)',
      '  - `Kortfacit: <kort, entydigt svar med SI-enhet och rätt antal värdesiffror>`',
      '  - `Ledtråd: <en kort puff i rätt riktning utan att avslöja svaret>`',
      '  - `Lösning: <tydlig steg-för-steg-lösning med storhetsberäkning i KaTeX>`',
      '  - `Bedömning: <poängfördelning enligt Skolverket, t.ex. +1 E för..., +1 C för...>`',
      '- **KaTeX-hygien:** Använd `$ ... $` för inline-matematik och `$$ ... $$` för fristående ekvationer. Skriv enheter med `\\text{...}`, t.ex. `$12\\text{ m/s}$`.',
      '',
      '---',
      '### BESTÄLLNING FRÅN LÄRAREN',
      `- **Kurs:** ${targetCourseDef.id}`,
      `- **Antal uppgifter:** EXAKT ${targetCount} st (Uppgift 1 t.o.m. Uppgift ${targetCount})`,
      `- **Delprov:** ${partInstruction}`,
      `- **Innehåll:** ${topicInstruction}`,
      `- **Nivå:** ${levelInstruction}`,
      `- **Figur:** ${figureInstructionMap[aiFigureType]}`,
      aiCustomNotes.trim()
        ? `- **Särskilda önskemål:** ${aiCustomNotes.trim()}`
        : '',
      '',
      outputFormatRule,
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');
  }, [
    aiCount,
    targetCourseDef.id,
    targetCourse,
    aiTopic,
    aiSubtopic,
    aiPart,
    aiLevel,
    aiFigureType,
    aiCustomNotes,
    askAiForFile,
  ]);

  const handleCopyComposedPrompt = async () => {
    setAiCountInput(String(aiCount));
    const ok = await copyTextSafely(composedPrompt);
    if (!ok) {
      setShowGeneratedPrompt(true);
      onErrorMsg(
        'Kunde inte kopiera automatiskt i den här webbläsarramen. Prompten har öppnats nedan så att du kan markera och kopiera den manuellt.'
      );
      return;
    }
    setCopiedBuiltPrompt(true);
    onErrorMsg('');
    onStatusMsg(
      `AI-prompt för ${aiCount} fysikuppgifter kopierad! Klistra in den i ChatGPT eller Gemini, kopiera svaret och klicka på "Klistra in från urklipp & förhandsgranska".`
    );
    window.setTimeout(() => setCopiedBuiltPrompt(false), 3000);
  };

  const handlePreparePromptForExternalAi = (label: string) => {
    setAiCountInput(String(aiCount));
    const copyPromise = copyTextSafely(composedPrompt);
    onErrorMsg('');
    void copyPromise.then((ok) => {
      if (ok) {
        setCopiedBuiltPrompt(true);
        onStatusMsg(
          `Prompten för ${aiCount} uppgifter är kopierad! Klistra in den i ${label} (Ctrl+V / Cmd+V).`
        );
        window.setTimeout(() => setCopiedBuiltPrompt(false), 3000);
      } else {
        setShowGeneratedPrompt(true);
      }
    });
  };

  const handleDownloadCurrentAiMarkdown = () => {
    const content = upgradeLegacyFigureBlocks(
      (aiPastedResponse.trim() || markdownInput.trim()).trim()
    );
    if (!content) {
      onErrorMsg('Ingen AI-text att ladda ner ännu.');
      return;
    }
    const filename = getDefaultMdFilename(targetCourseDef.shortTitle);
    downloadMarkdownFile(filename, content);
    onStatusMsg(`Laddade ner ${filename} till din dator.`);
  };

  const processPastedAiMarkdown = (rawText: string) => {
    if (!teacherPin.trim()) {
      onErrorMsg('Lås upp lärarläget med din lärarkod först.');
      return;
    }
    const cleaned = upgradeLegacyFigureBlocks(rawText.trim());
    if (!cleaned) {
      onErrorMsg('Klistra in svaret från AI:n först.');
      return;
    }

    onErrorMsg('');
    onStatusMsg('');
    onMarkdownInputChange(cleaned);

    let downloadedName = '';
    if (autoDownloadMdOnPaste) {
      downloadedName = getDefaultMdFilename(targetCourseDef.shortTitle);
      downloadMarkdownFile(downloadedName, cleaned);
    }

    const parsed = parseMarkdownTasks(cleaned, targetCourse);
    if (parsed.length === 0) {
      onSwitchToMarkdownTab();
      onErrorMsg(
        'Texten kunde inte tolkas automatiskt som uppgifter. Den har lagts i Markdown-fliken så att du kan kontrollera ###-rubrikerna.'
      );
      return;
    }

    onSendParsedToPreview(parsed);
    onStatusMsg(
      downloadedName
        ? `Tolkade ${parsed.length} uppgift(er) och sparade ${downloadedName}! Granska dem nedan innan du sparar i Supabase.`
        : `Tolkade ${parsed.length} uppgift(er)! Granska dem nedan innan du sparar i Supabase.`
    );
  };

  const handlePasteFromClipboardAndPreview = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        onErrorMsg(
          'Urklippet är tomt. Kopiera svaret från ChatGPT eller Gemini först.'
        );
        return;
      }
      const upgraded = upgradeLegacyFigureBlocks(clipText);
      setAiPastedResponse(upgraded);
      processPastedAiMarkdown(upgraded);
    } catch {
      onErrorMsg(
        'Webbläsaren blockerade automatisk läsning av urklipp – klistra in svaret i textrutan nedan (Ctrl+V / Cmd+V) och klicka på Förhandsgranska.'
      );
    }
  };

  const hasDownloadableAiText = Boolean(
    aiPastedResponse.trim() || markdownInput.trim()
  );

  return (
    <div className="mt-4 space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">
          Skapa fysikuppgifter med din vanliga AI
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Välj kursinnehåll nedan, kopiera den skräddarsydda fysikprompten till
          ChatGPT eller Gemini, och klistra sedan in svaret här för automatisk
          KaTeX-kontroll, .md-fil och import.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Delprov & hjälpmedel
          </label>
          <select
            value={aiPart}
            onChange={(e) => setAiPart(e.target.value as ExamPart | 'MIXED')}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="Delprov A">Delprov A (utan räknare)</option>
            <option value="Delprov B">Delprov B (med räknare)</option>
            <option value="MIXED">Blandat (Delprov A & B)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Ämnesområde
          </label>
          <select
            value={aiTopic}
            onChange={(e) => {
              setAiTopic(e.target.value);
              setAiSubtopic('ANY');
            }}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="MIXED">Blandade områden i kursen</option>
            {targetCourseDef.topics.map((t) => (
              <option key={t.title} value={t.title}>
                {getTopicDisplayLabel(targetCourse, t.title)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Specifikt moment
          </label>
          <select
            value={aiSubtopic}
            onChange={(e) => setAiSubtopic(e.target.value)}
            disabled={aiTopic === 'MIXED'}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-50"
          >
            <option value="ANY">
              {aiTopic === 'MIXED'
                ? 'Välj område först...'
                : 'Alla moment i området'}
            </option>
            {aiAvailableSubtopics.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Betygsnivå
          </label>
          <select
            value={aiLevel}
            onChange={(e) =>
              setAiLevel(e.target.value as 'E' | 'C' | 'A' | 'MIXED')
            }
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="MIXED">Blandat (E, C och A)</option>
            <option value="E">Endast nivå E</option>
            <option value="C">Endast nivå C</option>
            <option value="A">Endast nivå A</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Antal uppgifter (1–15)
          </label>
          <input
            type="number"
            min={1}
            max={15}
            value={aiCountInput}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setAiCountInput(e.target.value)}
            onBlur={() => setAiCountInput(String(aiCount))}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Figur / graf
          </label>
          <select
            value={aiFigureType}
            onChange={(e) => setAiFigureType(e.target.value as FigureOption)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="none">Ingen figur</option>
            <option value="auto">AI väljer vid behov</option>
            <option value="graph">Rörelsegraf (s-t, v-t, F-s)</option>
            <option value="triangle">Kraftdiagram / geometritriangel</option>
            <option value="unit-circle">Fasvinkel / cirkulär rörelse</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Egna önskemål eller kontext (valfritt)
        </label>
        <input
          type="text"
          value={aiCustomNotes}
          onChange={(e) => setAiCustomNotes(e.target.value)}
          placeholder="t.ex. Tillämpat problem med bromssträcka och friktion, eller induktion i en spole..."
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Steg 1: Kopiera färdig prompt & öppna AI */}
      <div className="space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyComposedPrompt}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              {copiedBuiltPrompt ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>
                {copiedBuiltPrompt
                  ? 'Prompt kopierad! Klistra in i AI:n'
                  : `1. Kopiera färdig AI-prompt (${aiCount} uppg.)`}
              </span>
            </button>

            <a
              href={CHATGPT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handlePreparePromptForExternalAi('ChatGPT')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>Öppna ChatGPT</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
            </a>

            <a
              href={GEMINI_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handlePreparePromptForExternalAi('Gemini')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-50"
            >
              <span>Öppna Gemini</span>
              <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setShowGeneratedPrompt((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
          >
            <span>{showGeneratedPrompt ? 'Dölj prompt' : 'Granska prompt'}</span>
            {showGeneratedPrompt ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-indigo-950">
          <input
            type="checkbox"
            checked={askAiForFile}
            onChange={(e) => setAskAiForFile(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-indigo-300 text-indigo-600"
          />
          <span>
            Be AI:n (Gemini / ChatGPT) skapa och bifoga en nedladdningsbar{' '}
            <code>fysik-uppgifter.md</code>-fil direkt i chatten
          </span>
        </label>

        {showGeneratedPrompt && (
          <textarea
            readOnly
            rows={7}
            value={composedPrompt}
            onFocus={(e) => e.target.select()}
            className="w-full rounded-xl border border-indigo-200 bg-white p-2.5 font-mono text-[11px] text-slate-700 focus:outline-none"
          />
        )}
      </div>

      {/* Steg 2: Klistra in svaret från AI:n */}
      <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-emerald-950">
            2. När AI:n har svarat – kopiera svaret och hämta in det hit:
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePasteFromClipboardAndPreview}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <ClipboardPaste className="h-4 w-4" />
              <span>Klistra in från urklipp & förhandsgranska</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCurrentAiMarkdown}
              disabled={!hasDownloadableAiText}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-50 disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Ladda ner .md</span>
            </button>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-emerald-950">
          <input
            type="checkbox"
            checked={autoDownloadMdOnPaste}
            onChange={(e) => setAutoDownloadMdOnPaste(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-emerald-300 text-emerald-600"
          />
          <span>
            Spara automatiskt en <code>.md</code>-fil till datorn vid
            inklistring
          </span>
        </label>

        <textarea
          rows={3}
          value={aiPastedResponse}
          onChange={(e) => setAiPastedResponse(e.target.value)}
          placeholder="...eller klistra in AI-svaret manuellt här (Ctrl+V / Cmd+V) och klicka på knapparna nedan..."
          className="w-full rounded-xl border border-emerald-200 bg-white p-2.5 font-mono text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
        />

        {aiPastedResponse.trim() && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDownloadCurrentAiMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Ladda ner .md</span>
            </button>

            <button
              type="button"
              onClick={() => processPastedAiMarkdown(aiPastedResponse)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Tolka & förhandsgranska inklistrad text</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}