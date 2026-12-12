import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  PlusCircle,
  RotateCcw,
  Shapes,
  Upload,
} from 'lucide-react';
import {
  COURSE_CATALOG,
  getTopicDisplayLabel,
  type CourseName,
  type ExamPart,
  type MathTask,
} from '../types';
import { normalizeTask } from '../lib/taskParser';
import { getSubtopicsForTopic } from '../lib/subtopicClassifier';
import { validateTaskFormulas } from '../lib/mathValidation';
import { saveTasksToCloud } from '../lib/storage';
import TaskCard from './TaskCard';
import {
  LATEX_SNIPPETS,
  POINT_PRESETS,
  downloadMarkdownFile,
  serializeTaskToMarkdown,
} from './taskCreatorUtils';

type CourseDefinition = (typeof COURSE_CATALOG)[number];
type FigureBuilderKind = 'none' | 'graph' | 'triangle' | 'unit-circle';

class PreviewErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: string },
  { errorMessage: string | null }
> {
  constructor(props: { children: React.ReactNode; resetKey: string }) {
    super(props);
    this.state = { errorMessage: null };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      errorMessage:
        error instanceof Error
          ? error.message
          : 'Kunde inte rendera förhandsgranskningen.',
    };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.errorMessage) {
      this.setState({ errorMessage: null });
    }
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          Förhandsgranskningsfel: {this.state.errorMessage}
        </div>
      );
    }
    return this.props.children;
  }
}

interface Props {
  targetCourse: CourseName;
  targetCourseDef: CourseDefinition;
  teacherPin: string;
  searchablePool: MathTask[];
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onStatusMsg: (msg: string) => void;
  onErrorMsg: (msg: string) => void;
  onTasksUpdated: (tasks: MathTask[]) => void;
  onSendParsedToPreview: (tasks: MathTask[]) => void;
}

export default function ManualTaskBuilderTab({
  targetCourse,
  targetCourseDef,
  teacherPin,
  searchablePool,
  busy,
  onBusyChange,
  onStatusMsg,
  onErrorMsg,
  onTasksUpdated,
  onSendParsedToPreview,
}: Props) {
  const [manualPart, setManualPart] = useState<ExamPart>('Delprov B');
  const [manualCalcOverride, setManualCalcOverride] = useState<
    'default' | 'allowed' | 'forbidden'
  >('default');
  const [manualTopic, setManualTopic] = useState<string>(
    () => targetCourseDef.topics[0]?.title ?? ''
  );
  const [manualSubtopic, setManualSubtopic] = useState<string>('');
  const [manualCustomSubtopic, setManualCustomSubtopic] = useState<string>('');
  const [manualLevel, setManualLevel] = useState<'E' | 'C' | 'A'>('E');
  const [manualPointsE, setManualPointsE] = useState<number>(1);
  const [manualPointsC, setManualPointsC] = useState<number>(0);
  const [manualPointsA, setManualPointsA] = useState<number>(0);
  const [manualPrompt, setManualPrompt] = useState<string>(
    'En bil accelererar likformigt från vila till hastigheten $20\\text{ m/s}$ på $8{,}0\\text{ s}$. Beräkna bilens acceleration.'
  );
  const [manualShortAnswer, setManualShortAnswer] = useState<string>(
    '$a = 2{,}5\\text{ m/s}^2$'
  );
  const [manualHint, setManualHint] = useState<string>(
    'Använd sambandet $v = v_0 + a \\cdot t$ där starthastigheten $v_0 = 0$.'
  );
  const [manualSolution, setManualSolution] = useState<string>(
    'Vi löser ut accelerationen $a$:\n$$a = \\frac{v - v_0}{t} = \\frac{20 - 0}{8{,}0}\\text{ m/s}^2 = 2{,}5\\text{ m/s}^2$$'
  );
  const [manualGrading, setManualGrading] = useState<string>(
    '+1 E för korrekt beräkning av accelerationen med rätt enhet.'
  );
  const [manualSaving, setManualSaving] = useState<boolean>(false);

  // Visuell figurbyggare (förinställd på fysikgrafer, krafttrianglar och fasvinklar)
  const [figureKind, setFigureKind] = useState<FigureBuilderKind>('none');
  const [graphFn, setGraphFn] = useState<string>('2*x + 4');
  const [graphFnLabel, setGraphFnLabel] = useState<string>('v(t) (m/s)');
  const [graphFn2, setGraphFn2] = useState<string>('');
  const [graphFn2Label, setGraphFn2Label] = useState<string>('v_2(t)');
  const [graphXMin, setGraphXMin] = useState<number>(0);
  const [graphXMax, setGraphXMax] = useState<number>(6);
  const [graphYMin, setGraphYMin] = useState<number>(0);
  const [graphYMax, setGraphYMax] = useState<number>(20);
  const [graphShadeFrom, setGraphShadeFrom] = useState<string>('0');
  const [graphShadeTo, setGraphShadeTo] = useState<string>('5');
  const [graphPiTicks, setGraphPiTicks] = useState<boolean>(false);

  const [triGeomB, setTriGeomB] = useState<number>(6);
  const [triGeomC, setTriGeomC] = useState<number>(8);
  const [triGeomAngleA, setTriGeomAngleA] = useState<number>(30);
  const [triSideA, setTriSideA] = useState<string>('F_2');
  const [triSideB, setTriSideB] = useState<string>('F_1');
  const [triSideC, setTriSideC] = useState<string>('F_g');
  const [triAngleALabel, setTriAngleALabel] = useState<string>('30°');
  const [triRightAngle, setTriRightAngle] = useState<boolean>(false);

  const [unitAngleDeg, setUnitAngleDeg] = useState<number>(60);
  const [unitAngleLabel, setUnitAngleLabel] = useState<string>('φ');
  const [unitPointLabel, setUnitPointLabel] = useState<string>('P');

  const [customFigureJson, setCustomFigureJson] = useState<string>('');
  const [figureJsonEditedManually, setFigureJsonEditedManually] =
    useState<boolean>(false);

  const promptTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previewIdRef = useRef<string>(
    `manual_preview_${Math.random().toString(36).slice(2, 7)}`
  );

  useEffect(() => {
    const firstTopic = targetCourseDef.topics[0]?.title ?? '';
    setManualTopic(firstTopic);
    setManualSubtopic('');
    setManualCustomSubtopic('');
  }, [targetCourseDef]);

  const manualAvailableSubtopics = useMemo(() => {
    if (!manualTopic) return [];
    const matching = searchablePool.filter(
      (t) => t.course === targetCourse && t.topic === manualTopic
    );
    return getSubtopicsForTopic(manualTopic, targetCourse, matching);
  }, [manualTopic, searchablePool, targetCourse]);

  const generatedFigureJson = useMemo(() => {
    if (figureKind === 'none') return '';

    if (figureKind === 'graph') {
      const primaryFn = graphFn.trim() || '2*x';
      const secondaryFn = graphFn2.trim();
      const functions: Array<{ fn: string; label?: string }> = [
        {
          fn: primaryFn,
          ...(graphFnLabel.trim() ? { label: graphFnLabel.trim() } : {}),
        },
      ];
      if (secondaryFn) {
        functions.push({
          fn: secondaryFn,
          ...(graphFn2Label.trim() ? { label: graphFn2Label.trim() } : {}),
        });
      }

      const payload: Record<string, unknown> = {
        type: 'graph',
        xMin: Number(graphXMin) || 0,
        xMax: Number(graphXMax) || 6,
        yMin: Number(graphYMin) || 0,
        yMax: Number(graphYMax) || 20,
        ...(graphPiTicks ? { piTicks: true } : {}),
        functions,
      };

      const fromNum = Number(graphShadeFrom);
      const toNum = Number(graphShadeTo);
      if (
        graphShadeFrom.trim() !== '' &&
        graphShadeTo.trim() !== '' &&
        Number.isFinite(fromNum) &&
        Number.isFinite(toNum)
      ) {
        payload.shaded = [
          {
            upper: primaryFn,
            lower: secondaryFn || '0',
            from: fromNum,
            to: toNum,
          },
        ];
      }

      return JSON.stringify(payload, null, 2);
    }

    if (figureKind === 'triangle') {
      const payload: Record<string, unknown> = {
        type: 'triangle',
        sas: {
          b: Number(triGeomB) || 6,
          c: Number(triGeomC) || 8,
          angleA: triRightAngle ? 90 : Number(triGeomAngleA) || 30,
        },
        sideLabels: {
          a: triSideA.trim(),
          b: triSideB.trim(),
          c: triSideC.trim(),
        },
        angles: triAngleALabel.trim()
          ? [{ vertex: 'A', label: triAngleALabel.trim() }]
          : [],
        ...(triRightAngle ? { right: true } : {}),
      };
      return JSON.stringify(payload, null, 2);
    }

    return JSON.stringify(
      {
        type: 'unit-circle',
        angleDeg: Number(unitAngleDeg) || 60,
        angleLabel: unitAngleLabel.trim() || 'φ',
        pointLabel: unitPointLabel.trim() || 'P',
      },
      null,
      2
    );
  }, [
    figureKind,
    graphFn,
    graphFnLabel,
    graphFn2,
    graphFn2Label,
    graphXMin,
    graphXMax,
    graphYMin,
    graphYMax,
    graphShadeFrom,
    graphShadeTo,
    graphPiTicks,
    triGeomB,
    triGeomC,
    triGeomAngleA,
    triSideA,
    triSideB,
    triSideC,
    triAngleALabel,
    triRightAngle,
    unitAngleDeg,
    unitAngleLabel,
    unitPointLabel,
  ]);

  useEffect(() => {
    if (!figureJsonEditedManually) {
      setCustomFigureJson(generatedFigureJson);
    }
  }, [generatedFigureJson, figureJsonEditedManually]);

  const liveManualTask = useMemo(() => {
    const activeFigureBlock =
      figureKind !== 'none' && customFigureJson.trim()
        ? `\n\n\`\`\`figur\n${customFigureJson.trim()}\n\`\`\``
        : '';

    const resolvedSubtopic =
      manualSubtopic === '__CUSTOM__'
        ? manualCustomSubtopic.trim()
        : manualSubtopic.trim();

    const resolvedCalc =
      manualCalcOverride === 'allowed'
        ? true
        : manualCalcOverride === 'forbidden'
          ? false
          : manualPart === 'Delprov B';

    const raw: MathTask = {
      id: previewIdRef.current,
      course: targetCourse,
      part: manualPart,
      topic:
        manualTopic || targetCourseDef.topics[0]?.title || 'Rörelse och krafter',
      ...(resolvedSubtopic ? { subtopic: resolvedSubtopic } : {}),
      level: manualLevel,
      points: {
        e: Math.max(0, Number(manualPointsE) || 0),
        c: Math.max(0, Number(manualPointsC) || 0),
        a: Math.max(0, Number(manualPointsA) || 0),
      },
      prompt: `${manualPrompt.trim()}${activeFigureBlock}`,
      ...(manualShortAnswer.trim()
        ? { shortAnswer: manualShortAnswer.trim() }
        : {}),
      solution:
        manualSolution.trim() || manualShortAnswer.trim() || 'Se facit.',
      ...(manualHint.trim() ? { hint: manualHint.trim() } : {}),
      ...(manualGrading.trim() ? { grading: manualGrading.trim() } : {}),
      calculatorAllowed: resolvedCalc,
      source: 'supabase',
    };

    return normalizeTask(raw);
  }, [
    figureKind,
    customFigureJson,
    manualSubtopic,
    manualCustomSubtopic,
    manualCalcOverride,
    manualPart,
    targetCourse,
    manualTopic,
    targetCourseDef,
    manualLevel,
    manualPointsE,
    manualPointsC,
    manualPointsA,
    manualPrompt,
    manualShortAnswer,
    manualSolution,
    manualHint,
    manualGrading,
  ]);

  const liveFormulaIssues = useMemo(
    () => validateTaskFormulas(liveManualTask),
    [liveManualTask]
  );

  const handleInsertLatexSnippet = (snippet: string) => {
    const el = promptTextareaRef.current;
    if (!el) {
      setManualPrompt((prev) => `${prev} ${snippet}`);
      return;
    }
    const start = el.selectionStart ?? manualPrompt.length;
    const end = el.selectionEnd ?? manualPrompt.length;
    const next =
      manualPrompt.slice(0, start) + snippet + manualPrompt.slice(end);
    setManualPrompt(next);
    window.setTimeout(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    }, 10);
  };

  const handleResetManualForm = () => {
    setManualPrompt('');
    setManualShortAnswer('');
    setManualHint('');
    setManualSolution('');
    setManualGrading('');
    setFigureKind('none');
    setFigureJsonEditedManually(false);
  };

  const handleSaveManualDirectly = async () => {
    if (!teacherPin.trim()) {
      onErrorMsg('Lås upp lärarläget med din lärarkod först.');
      return;
    }
    if (!manualPrompt.trim()) {
      onErrorMsg('Skriv in en uppgiftstext först.');
      return;
    }
    if (liveFormulaIssues.length > 0) {
      const first = liveFormulaIssues[0];
      onErrorMsg(
        `Åtgärda KaTeX-felet i ${first.field} innan du sparar: "${first.formula}" (${first.error})`
      );
      return;
    }

    setManualSaving(true);
    onBusyChange(true);
    onErrorMsg('');
    onStatusMsg('');

    try {
      const toSave: MathTask = {
        ...liveManualTask,
        id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      };
      const updated = await saveTasksToCloud([toSave], teacherPin);
      onTasksUpdated(updated);
      onStatusMsg(
        `Uppgiften sparades direkt i Supabase under ${targetCourseDef.shortTitle}!`
      );
      handleResetManualForm();
    } catch (err) {
      onErrorMsg(
        err instanceof Error ? err.message : 'Kunde inte spara uppgiften.'
      );
    } finally {
      setManualSaving(false);
      onBusyChange(false);
    }
  };

  const handleSendManualToPreview = () => {
    if (!manualPrompt.trim()) {
      onErrorMsg('Skriv in en uppgiftstext först.');
      return;
    }
    const toQueue: MathTask = {
      ...liveManualTask,
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };
    onSendParsedToPreview([toQueue]);
    handleResetManualForm();
  };

  const handleDownloadManualMarkdown = () => {
    if (!manualPrompt.trim()) {
      onErrorMsg('Skriv in en uppgiftstext först.');
      return;
    }
    const md = serializeTaskToMarkdown(liveManualTask, 1);
    const slug = targetCourseDef.shortTitle.toLowerCase().replace(/\s+/g, '-');
    downloadMarkdownFile(`fysik-uppgift-${slug}.md`, md);
    onStatusMsg('Uppgiften exporterades som .md-fil.');
  };

  const isFormEmpty =
    !manualPrompt.trim() &&
    !manualShortAnswer.trim() &&
    !manualHint.trim() &&
    !manualSolution.trim() &&
    !manualGrading.trim() &&
    figureKind === 'none';

  return (
    <div className="mt-4 grid gap-6 xl:grid-cols-2">
      {/* Vänster: Formulär */}
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Delprov
            </label>
            <select
              value={manualPart}
              onChange={(e) => setManualPart(e.target.value as ExamPart)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="Delprov A">Delprov A (ej räknare)</option>
              <option value="Delprov B">Delprov B (med räknare)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Hjälpmedel
            </label>
            <select
              value={manualCalcOverride}
              onChange={(e) =>
                setManualCalcOverride(
                  e.target.value as 'default' | 'allowed' | 'forbidden'
                )
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="default">Enligt delprov</option>
              <option value="allowed">Miniräknare tillåten</option>
              <option value="forbidden">Ej miniräknare</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ämnesområde
            </label>
            <select
              value={manualTopic}
              onChange={(e) => {
                setManualTopic(e.target.value);
                setManualSubtopic('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {targetCourseDef.topics.map((t) => (
                <option key={t.title} value={t.title}>
                  {getTopicDisplayLabel(targetCourse, t.title)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Moment
            </label>
            <select
              value={manualSubtopic}
              onChange={(e) => setManualSubtopic(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="">Auto-klassificera från text</option>
              {manualAvailableSubtopics.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
              <option value="__CUSTOM__">+ Skriv eget moment...</option>
            </select>
          </div>
        </div>

        {manualSubtopic === '__CUSTOM__' && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Eget momentnamn
            </label>
            <input
              type="text"
              value={manualCustomSubtopic}
              onChange={(e) => setManualCustomSubtopic(e.target.value)}
              placeholder="t.ex. Rörelsemängd och impuls"
              className="w-full rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}

        {/* Nivå & poäng */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Nivå:</span>
              {(['E', 'C', 'A'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setManualLevel(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    manualLevel === lvl
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label className="flex items-center gap-1 font-bold text-emerald-800">
                <span>E:</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={manualPointsE}
                  onChange={(e) => setManualPointsE(Number(e.target.value))}
                  className="w-12 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center font-mono text-slate-900"
                />
              </label>
              <label className="flex items-center gap-1 font-bold text-amber-800">
                <span>C:</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={manualPointsC}
                  onChange={(e) => setManualPointsC(Number(e.target.value))}
                  className="w-12 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center font-mono text-slate-900"
                />
              </label>
              <label className="flex items-center gap-1 font-bold text-rose-800">
                <span>A:</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={manualPointsA}
                  onChange={(e) => setManualPointsA(Number(e.target.value))}
                  className="w-12 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center font-mono text-slate-900"
                />
              </label>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            {POINT_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setManualPointsE(p.e);
                  setManualPointsC(p.c);
                  setManualPointsA(p.a);
                  setManualLevel(p.a > 0 ? 'A' : p.c > 0 ? 'C' : 'E');
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Uppgiftstext + KaTeX-knappar */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
            <label className="text-xs font-semibold text-slate-700">
              Uppgiftstext (stöder LaTeX med <code>$...$</code> och{' '}
              <code>$$...$$</code>)
            </label>
            <div className="flex flex-wrap gap-1">
              {LATEX_SNIPPETS.map((snip) => (
                <button
                  key={snip.label}
                  type="button"
                  onClick={() => handleInsertLatexSnippet(snip.insert)}
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                >
                  {snip.label}
                </button>
              ))}
            </div>
          </div>
          <textarea
            ref={promptTextareaRef}
            rows={4}
            value={manualPrompt}
            onChange={(e) => setManualPrompt(e.target.value)}
            placeholder="Skriv fysikuppgiften här..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Visuell figurbyggare */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
              <Shapes className="h-4 w-4 text-indigo-600" />
              <span>Visuell figurbyggare</span>
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'none', label: 'Ingen' },
                  { id: 'graph', label: 'Rörelsegraf / area' },
                  { id: 'triangle', label: 'Krafttriangel' },
                  { id: 'unit-circle', label: 'Fasvinkel' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setFigureKind(opt.id);
                    setFigureJsonEditedManually(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    figureKind === opt.id
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {figureKind === 'graph' && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Funktion 1 (x motsvarar t eller s)
                </label>
                <input
                  type="text"
                  value={graphFn}
                  onChange={(e) => {
                    setGraphFn(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  placeholder="t.ex. 2*x + 4"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Etikett funktion 1
                </label>
                <input
                  type="text"
                  value={graphFnLabel}
                  onChange={(e) => {
                    setGraphFnLabel(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  placeholder="t.ex. v(t) (m/s)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Funktion 2 (valfri)
                </label>
                <input
                  type="text"
                  value={graphFn2}
                  onChange={(e) => {
                    setGraphFn2(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  placeholder="t.ex. 10"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Etikett funktion 2
                </label>
                <input
                  type="text"
                  value={graphFn2Label}
                  onChange={(e) => {
                    setGraphFn2Label(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  placeholder="t.ex. v_2(t)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5 sm:col-span-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    x min
                  </label>
                  <input
                    type="number"
                    value={graphXMin}
                    onChange={(e) => {
                      setGraphXMin(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    x max
                  </label>
                  <input
                    type="number"
                    value={graphXMax}
                    onChange={(e) => {
                      setGraphXMax(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    y min
                  </label>
                  <input
                    type="number"
                    value={graphYMin}
                    onChange={(e) => {
                      setGraphYMin(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    y max
                  </label>
                  <input
                    type="number"
                    value={graphYMax}
                    onChange={(e) => {
                      setGraphYMax(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Skugga area från x = (valfri)
                </label>
                <input
                  type="text"
                  value={graphShadeFrom}
                  onChange={(e) => {
                    setGraphShadeFrom(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  placeholder="t.ex. 0"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Skugga area till x = (valfri)
                </label>
                <input
                  type="text"
                  value={graphShadeTo}
                  onChange={(e) => {
                    setGraphShadeTo(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  placeholder="t.ex. 5"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={graphPiTicks}
                  onChange={(e) => {
                    setGraphPiTicks(e.target.checked);
                    setFigureJsonEditedManually(false);
                  }}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                />
                <span>Visa π-gradering på x-axeln (svängningar / vågor)</span>
              </label>
            </div>
          )}

          {figureKind === 'triangle' && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Etikett sida a
                </label>
                <input
                  type="text"
                  value={triSideA}
                  onChange={(e) => {
                    setTriSideA(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Etikett sida b
                </label>
                <input
                  type="text"
                  value={triSideB}
                  onChange={(e) => {
                    setTriSideB(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Etikett sida c
                </label>
                <input
                  type="text"
                  value={triSideC}
                  onChange={(e) => {
                    setTriSideC(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Etikett vinkel A
                </label>
                <input
                  type="text"
                  value={triAngleALabel}
                  onChange={(e) => {
                    setTriAngleALabel(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:col-span-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    Proportion b
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={triGeomB}
                    onChange={(e) => {
                      setTriGeomB(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    Proportion c
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={triGeomC}
                    onChange={(e) => {
                      setTriGeomC(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600">
                    Vinkel A (°)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={160}
                    value={triGeomAngleA}
                    onChange={(e) => {
                      setTriGeomAngleA(Number(e.target.value));
                      setFigureJsonEditedManually(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={triRightAngle}
                  onChange={(e) => {
                    setTriRightAngle(e.target.checked);
                    setFigureJsonEditedManually(false);
                  }}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                />
                <span>Markera rät vinkel</span>
              </label>
            </div>
          )}

          {figureKind === 'unit-circle' && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Vinkel (grader)
                </label>
                <input
                  type="number"
                  min={0}
                  max={360}
                  value={unitAngleDeg}
                  onChange={(e) => {
                    setUnitAngleDeg(Number(e.target.value));
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Vinkeletikett
                </label>
                <input
                  type="text"
                  value={unitAngleLabel}
                  onChange={(e) => {
                    setUnitAngleLabel(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Punktetikett
                </label>
                <input
                  type="text"
                  value={unitPointLabel}
                  onChange={(e) => {
                    setUnitPointLabel(e.target.value);
                    setFigureJsonEditedManually(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          )}

          {figureKind !== 'none' && (
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                <span className="font-semibold">
                  Genererad <code>```figur</code>-specifikation (kan
                  finjusteras):
                </span>
                {figureJsonEditedManually && (
                  <button
                    type="button"
                    onClick={() => setFigureJsonEditedManually(false)}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                  >
                    <RotateCcw className="h-3 w-3"/>
                    <span>Synka från fält</span>
                  </button>
                )}
              </div>
              <textarea
                rows={5}
                value={customFigureJson}
                onChange={(e) => {
                  setCustomFigureJson(e.target.value);
                  setFigureJsonEditedManually(true);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-[11px] text-slate-800"
              />
            </div>
          )}
        </div>

        {/* Kortfacit, Ledtråd, Lösning & Bedömning */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kortfacit (för självrättning)
            </label>
            <input
              type="text"
              value={manualShortAnswer}
              onChange={(e) => setManualShortAnswer(e.target.value)}
              placeholder="t.ex. $v = 12\\text{ m/s}$"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ledtråd (valfri)
            </label>
            <input
              type="text"
              value={manualHint}
              onChange={(e) => setManualHint(e.target.value)}
              placeholder="t.ex. Använd energiprincipen $E_p = E_k$..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Fullständigt lösningsförslag
          </label>
          <textarea
            rows={3}
            value={manualSolution}
            onChange={(e) => setManualSolution(e.target.value)}
            placeholder="Steg-för-steg-lösning med storheter, enheter och LaTeX..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Bedömningsanvisning (valfri)
          </label>
          <input
            type="text"
            value={manualGrading}
            onChange={(e) => setManualGrading(e.target.value)}
            placeholder="t.ex. +1 E för godtagbar fysikalisk ansats, +1 C för korrekt svar med rätt enhet."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Höger: Live-förhandsgranskning */}
      <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Eye className="h-4 w-4 text-indigo-600"/>
              <span>Live-förhandsgranskning (elevvy)</span>
            </span>

            {liveFormulaIssues.length === 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="h-3 w-3"/>
                <span>KaTeX OK</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                <AlertTriangle className="h-3 w-3"/>
                <span>{liveFormulaIssues[0].error}</span>
              </span>
            )}
          </div>

          <PreviewErrorBoundary resetKey={`${liveManualTask.prompt}-${figureKind}`}>
            <TaskCard index={0} showCourseBadge task={liveManualTask}/>
          </PreviewErrorBoundary>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={handleResetManualForm}
            disabled={busy || manualSaving || isFormEmpty}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5"/>
            <span>Rensa fält</span>
          </button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDownloadManualMarkdown}
              disabled={!manualPrompt.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5"/>
              <span>Ladda ner .md</span>
            </button>

            <button
              type="button"
              onClick={handleSendManualToPreview}
              disabled={busy || manualSaving || !manualPrompt.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-50 disabled:opacity-50"
            >
              <PlusCircle className="h-3.5 w-3.5"/>
              <span>Lägg i importlista</span>
            </button>

            <button
              type="button"
              onClick={handleSaveManualDirectly}
              disabled={
                busy ||
                manualSaving ||
                !manualPrompt.trim() ||
                liveFormulaIssues.length > 0
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5"/>
              <span>
                {manualSaving
                  ? 'Sparar i Supabase...'
                  : 'Spara uppgift i Supabase'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}