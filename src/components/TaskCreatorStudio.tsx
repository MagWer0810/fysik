import React, { lazy, Suspense, useMemo, useState } from 'react';
import { FileText, HelpCircle, PenTool, Sparkles } from 'lucide-react';
import { COURSE_CATALOG, type CourseName, type MathTask } from '../types';
import AiPromptBuilderTab from './AiPromptBuilderTab';
import ManualTaskBuilderTab from './ManualTaskBuilderTab';
import MarkdownImportTab from './MarkdownImportTab';

const GuideModal = lazy(() => import('./GuideModal'));

export type CreatorTab = 'ai' | 'manual' | 'markdown';

interface Props {
  activeCourse: CourseName;
  targetCourse: CourseName;
  onTargetCourseChange: (course: CourseName) => void;
  teacherPin: string;
  searchablePool: MathTask[];
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onStatusMsg: (msg: string) => void;
  onErrorMsg: (msg: string) => void;
  onTasksUpdated: (tasks: MathTask[]) => void;
  onSendParsedToPreview: (tasks: MathTask[]) => void;
  markdownInput: string;
  onMarkdownInputChange: (val: string) => void;
  importCalculatorMode: 'default' | 'allowed' | 'forbidden';
  onImportCalculatorModeChange: (
    mode: 'default' | 'allowed' | 'forbidden'
  ) => void;
  onPreviewTextImport: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function TaskCreatorStudio({
  targetCourse,
  onTargetCourseChange,
  teacherPin,
  searchablePool,
  busy,
  onBusyChange,
  onStatusMsg,
  onErrorMsg,
  onTasksUpdated,
  onSendParsedToPreview,
  markdownInput,
  onMarkdownInputChange,
  importCalculatorMode,
  onImportCalculatorModeChange,
  onPreviewTextImport,
  onFileUpload,
}: Props) {
  const [activeTab, setActiveTab] = useState<CreatorTab>('ai');
  const [teacherGuideOpen, setTeacherGuideOpen] = useState(false);

  const targetCourseDef = useMemo(
    () =>
      COURSE_CATALOG.find((c) => c.id === targetCourse) ??
      COURSE_CATALOG[0],
    [targetCourse]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Fliknavigering + lärarlathund + gemensam målkurs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'ai'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI-promptbyggare</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'manual'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>Skapa manuellt & figurbyggare</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('markdown')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'markdown'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Klistra in / exportera Markdown</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTeacherGuideOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            title="Snabbguide för lärare"
          >
            <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
            <span>Lärarlathund</span>
          </button>

          <label
            htmlFor="studio-target-course"
            className="text-xs font-semibold text-slate-600"
          >
            Målkurs:
          </label>
          <select
            id="studio-target-course"
            value={targetCourse}
            onChange={(e) => onTargetCourseChange(e.target.value as CourseName)}
            disabled={busy}
            className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-bold text-indigo-950 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {COURSE_CATALOG.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeTab === 'ai' && (
        <AiPromptBuilderTab
          targetCourse={targetCourse}
          targetCourseDef={targetCourseDef}
          teacherPin={teacherPin}
          searchablePool={searchablePool}
          busy={busy}
          markdownInput={markdownInput}
          onMarkdownInputChange={onMarkdownInputChange}
          onSendParsedToPreview={onSendParsedToPreview}
          onSwitchToMarkdownTab={() => setActiveTab('markdown')}
          onStatusMsg={onStatusMsg}
          onErrorMsg={onErrorMsg}
        />
      )}

      {activeTab === 'manual' && (
        <ManualTaskBuilderTab
          targetCourse={targetCourse}
          targetCourseDef={targetCourseDef}
          teacherPin={teacherPin}
          searchablePool={searchablePool}
          busy={busy}
          onBusyChange={onBusyChange}
          onStatusMsg={onStatusMsg}
          onErrorMsg={onErrorMsg}
          onTasksUpdated={onTasksUpdated}
          onSendParsedToPreview={onSendParsedToPreview}
        />
      )}

      {activeTab === 'markdown' && (
        <MarkdownImportTab
          targetCourseDef={targetCourseDef}
          busy={busy}
          markdownInput={markdownInput}
          onMarkdownInputChange={onMarkdownInputChange}
          importCalculatorMode={importCalculatorMode}
          onImportCalculatorModeChange={onImportCalculatorModeChange}
          onPreviewTextImport={onPreviewTextImport}
          onFileUpload={onFileUpload}
          onStatusMsg={onStatusMsg}
        />
      )}

      {teacherGuideOpen && (
        <Suspense fallback={null}>
          <GuideModal
            isOpen={teacherGuideOpen}
            onClose={() => setTeacherGuideOpen(false)}
            role="teacher"
          />
        </Suspense>
      )}
    </div>
  );
}