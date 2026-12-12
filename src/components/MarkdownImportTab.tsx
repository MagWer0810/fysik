import React, { useState } from 'react';
import { Check, Copy, Download, Eye, Upload } from 'lucide-react';
import { COURSE_CATALOG } from '../types';
import { buildAiPromptTemplate } from '../lib/taskParser';
import {
  copyTextSafely,
  downloadMarkdownFile,
  getDefaultMdFilename,
  upgradeLegacyFigureBlocks,
} from './taskCreatorUtils';

type CourseDefinition = (typeof COURSE_CATALOG)[number];

interface Props {
  targetCourseDef: CourseDefinition;
  busy: boolean;
  markdownInput: string;
  onMarkdownInputChange: (val: string) => void;
  importCalculatorMode: 'default' | 'allowed' | 'forbidden';
  onImportCalculatorModeChange: (
    mode: 'default' | 'allowed' | 'forbidden'
  ) => void;
  onPreviewTextImport: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStatusMsg: (msg: string) => void;
}

export default function MarkdownImportTab({
  targetCourseDef,
  busy,
  markdownInput,
  onMarkdownInputChange,
  importCalculatorMode,
  onImportCalculatorModeChange,
  onPreviewTextImport,
  onFileUpload,
  onStatusMsg,
}: Props) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleCopyPromptTemplate = async () => {
    const ok = await copyTextSafely(buildAiPromptTemplate(targetCourseDef.id));
    if (ok) {
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  const handleDownloadMarkdown = () => {
    if (!markdownInput.trim()) return;
    const filename = getDefaultMdFilename(targetCourseDef.shortTitle);
    downloadMarkdownFile(
      filename,
      upgradeLegacyFigureBlocks(markdownInput.trim())
    );
    onStatusMsg(`Laddade ner ${filename}!`);
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Klistra in färdigformaterade uppgifter, ladda upp en <code>.md</code>
          -fil för förhandsgranskning eller ladda ner innehållet som en{' '}
          <code>.md</code>-fil.
        </p>
        <button
          type="button"
          onClick={handleCopyPromptTemplate}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
        >
          {copiedPrompt ? (
            <Check className="h-3.5 w-3.5"/>
          ) : (
            <Copy className="h-3.5 w-3.5"/>
          )}
          <span>{copiedPrompt ? 'Mall kopierad!' : 'Kopiera AI-mall'}</span>
        </button>
      </div>

      <div className="max-w-xs">
        <label className="mb-1 block text-xs font-semibold text-indigo-950">
          Hjälpmedel vid import
        </label>
        <select
          value={importCalculatorMode}
          onChange={(e) =>
            onImportCalculatorModeChange(
              e.target.value as 'default' | 'allowed' | 'forbidden'
            )
          }
          disabled={busy}
          className="w-full rounded-xl border border-indigo-200 bg-indigo-50/50 px-3 py-2 text-xs font-semibold text-indigo-950 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-60"
        >
          <option value="default">Enligt delprov (A = nej, B = ja)</option>
          <option value="allowed">Miniräknare tillåten</option>
          <option value="forbidden">Ej miniräknare</option>
        </select>
      </div>

      <textarea
        value={markdownInput}
        onChange={(e) => onMarkdownInputChange(e.target.value)}
        rows={6}
        disabled={busy}
        placeholder="Klistra in uppgifter (t.ex. ### Uppgift 1 | Delprov B | ...)..."
        className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-60"
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPreviewTextImport}
          disabled={busy || !markdownInput.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Eye className="h-3.5 w-3.5"/>
          <span>Förhandsgranska import</span>
        </button>

        <label
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 ${
            busy ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <Upload className="h-3.5 w-3.5"/>
          <span>Ladda upp .md-fil</span>
          <input
            type="file"
            accept=".md,.txt"
            onChange={onFileUpload}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={handleDownloadMarkdown}
          disabled={!markdownInput.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5"/>
          <span>Ladda ner .md</span>
        </button>
      </div>
    </div>
  );
}