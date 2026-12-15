import { useEffect, useMemo, useState } from 'react';
import { X, BookOpen, Search, Filter, Sparkles } from 'lucide-react';
import {
  COURSE_CATALOG,
  DEFAULT_COURSE,
  type CourseName,
} from '../types';
import {
  detectCourseLevel,
  getFormulasForTask,
  type FormulaCategory,
  type FormulaItem,
} from '../lib/formulaData';
import MathText from './MathText';

interface Props {
  open: boolean;
  onClose: () => void;
  course?: CourseName;
  initialTopic?: string;
  initialSubtopic?: string;
}

type CategoryFilter = 'all' | FormulaCategory;

function isItemRelevantToSubtopic(
  item: FormulaItem,
  subtopic?: string
): boolean {
  if (!subtopic) return false;
  const words = subtopic
    .toLowerCase()
    .split(/[\s,–-]+/)
    .filter((w) => w.length >= 4);
  if (words.length === 0) return false;
  const haystack = `${item.label} ${item.note ?? ''}`.toLowerCase();
  return words.some((w) => haystack.includes(w));
}

function getItemFormulas(item: FormulaItem): string[] {
  if (item.formulas && item.formulas.length > 0) {
    return item.formulas;
  }
  return [item.tex];
}

const CATEGORY_BADGE: Record<
  FormulaCategory,
  { label: string; className: string }
> = {
  shared: {
    label: 'Fy1 & Fy2',
    className: 'bg-slate-200/80 text-slate-700',
  },
  fy1: {
    label: 'Fysik 1',
    className: 'bg-sky-100 text-sky-800',
  },
  fy2: {
    label: 'Fysik 2',
    className: 'bg-indigo-100 text-indigo-800',
  },
  tables: {
    label: 'Tabellvärden',
    className: 'bg-amber-100 text-amber-800',
  },
};

export default function FormulaModal({
  open,
  onClose,
  course,
  initialTopic,
  initialSubtopic,
}: Props) {
  const initialCourse = course ?? DEFAULT_COURSE;
  const [activeCourse, setActiveCourse] = useState<CourseName>(initialCourse);
  const [filterToTopic, setFilterToTopic] = useState<boolean>(
    Boolean(initialTopic)
  );
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setActiveCourse(course ?? DEFAULT_COURSE);
    setFilterToTopic(Boolean(initialTopic));
    setCategoryFilter('all');
    setSearchQuery('');
  }, [course, initialTopic, open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const activeLevel = useMemo(
    () => detectCourseLevel(activeCourse),
    [activeCourse]
  );

  const { matchedSections, allCourseSections } = useMemo(
    () =>
      getFormulasForTask(
        activeCourse,
        activeCourse === (course ?? DEFAULT_COURSE) ? initialTopic : undefined,
        activeCourse === (course ?? DEFAULT_COURSE) ? initialSubtopic : undefined
      ),
    [activeCourse, course, initialTopic, initialSubtopic]
  );

  const canFilterByTopic =
    Boolean(initialTopic) &&
    activeCourse === (course ?? DEFAULT_COURSE) &&
    matchedSections.length > 0 &&
    matchedSections.length < allCourseSections.length;

  const displayedSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let baseSections =
      filterToTopic && canFilterByTopic && !q
        ? matchedSections
        : allCourseSections;

    if (categoryFilter !== 'all') {
      baseSections = baseSections.filter(
        (sec) => sec.category === categoryFilter
      );
    }

    if (!q) return baseSections;

    return baseSections
      .map((sec) => {
        const titleMatches = sec.title.toLowerCase().includes(q);
        if (titleMatches) return sec;

        const filteredItems = sec.items.filter((item) => {
          const formulasText = getItemFormulas(item).join(' ').toLowerCase();
          return (
            item.label.toLowerCase().includes(q) ||
            formulasText.includes(q) ||
            (item.note && item.note.toLowerCase().includes(q))
          );
        });

        const filteredTable = sec.table
          ? {
              ...sec.table,
              rows: sec.table.rows.filter((row) =>
                row.some((cell) => cell.toLowerCase().includes(q))
              ),
            }
          : undefined;

        const hasTableHits = Boolean(
          filteredTable && filteredTable.rows.length > 0
        );

        return {
          ...sec,
          items: filteredItems,
          table: hasTableHits ? filteredTable : undefined,
        };
      })
      .filter(
        (sec) =>
          sec.items.length > 0 || Boolean(sec.table && sec.table.rows.length > 0)
      );
  }, [
    filterToTopic,
    canFilterByTopic,
    matchedSections,
    allCourseSections,
    categoryFilter,
    searchQuery,
  ]);

  if (!open) return null;

  const categoryTabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'Alla avsnitt' },
    { id: 'shared', label: 'Konstanter & enheter' },
    { id: 'fy1', label: 'Fysik 1' },
    ...(activeLevel === 2
      ? [{ id: 'fy2' as CategoryFilter, label: 'Endast Fysik 2' }]
      : []),
    { id: 'tables', label: 'Tabellvärden' },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Formelblad och tabeller – {activeCourse}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeLevel === 1
                    ? 'Innehåller konstanter, enheter, Fysik 1-formler och tabellvärden'
                    : 'Innehåller konstanter, enheter, Fysik 1- & Fysik 2-formler samt tabellvärden'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Stäng formelblad"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {COURSE_CATALOG.map((c) => {
                const isSelected = c.id === activeCourse;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveCourse(c.id);
                      setFilterToTopic(c.id === (course ?? DEFAULT_COURSE));
                      setCategoryFilter('all');
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {c.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Sök formel, konstant, ämne (t.ex. koppar, gitter)..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-7 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Rensa sökning"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {categoryTabs.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(tab.id);
                    if (tab.id !== 'all') {
                      setFilterToTopic(false);
                    }
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {canFilterByTopic && !searchQuery && categoryFilter === 'all' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-indigo-950">
                <Filter className="h-3.5 w-3.5 text-indigo-600" />
                {filterToTopic ? (
                  <span>
                    Visar formler för uppgiftens område:{' '}
                    <strong>{initialTopic}</strong>
                    {initialSubtopic && initialSubtopic !== initialTopic && (
                      <>
                        {' '}
                        · Moment: <strong>{initialSubtopic}</strong>
                      </>
                    )}
                  </span>
                ) : (
                  <span>
                    Visar hela formelbladet för <strong>{activeCourse}</strong>{' '}
                    ({allCourseSections.length} avsnitt)
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setFilterToTopic(!filterToTopic)}
                className="rounded-lg border border-indigo-300 bg-white px-2.5 py-1 font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                {filterToTopic
                  ? `Visa hela formelbladet (${allCourseSections.length} avsnitt)`
                  : `Filtrera på ${initialTopic}`}
              </button>
            </div>
          )}
        </div>

        <div className="space-y-7 overflow-y-auto p-6">
          {displayedSections.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              Inga formler eller tabellvärden matchade sökningen ”{searchQuery}”.
            </div>
          ) : (
            displayedSections.map((section) => {
              const badge = CATEGORY_BADGE[section.category];

              return (
                <div key={section.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                      {section.title}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  {section.items.length > 0 && (
                    <div className="grid gap-3 md:grid-cols-2">
                      {section.items.map((item) => {
                        const isHighlighted =
                          activeCourse === (course ?? DEFAULT_COURSE) &&
                          isItemRelevantToSubtopic(item, initialSubtopic);
                        const formulas = getItemFormulas(item);

                        return (
                          <div
                            key={item.label}
                            className={`flex min-w-0 flex-col justify-between rounded-xl border p-3.5 transition ${
                              isHighlighted
                                ? 'border-indigo-300 bg-indigo-50/50 ring-1 ring-indigo-200/70'
                                : 'border-slate-200 bg-slate-50/70'
                            }`}
                          >
                            <div>
                              <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 text-xs font-semibold text-slate-700">
                                <MathText text={item.label} />
                                {isHighlighted && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    <span>Relevant för momentet</span>
                                  </span>
                                )}
                              </div>

                              <div className="space-y-1.5">
                                {formulas.map((formula, idx) => (
                                  <div
                                    key={idx}
                                    className="min-w-0 overflow-x-auto rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-2xs [&_.katex-display]:my-0.5 [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden"
                                  >
                                    <MathText text={formula} block />
                                  </div>
                                ))}
                              </div>
                            </div>

                            {item.note && (
                              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                                <MathText text={item.note} />
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {section.table && section.table.rows.length > 0 && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                      {section.table.caption && (
                        <div className="border-b border-slate-200 bg-slate-50/80 px-3.5 py-2 text-xs font-medium text-slate-600">
                          {section.table.caption}
                        </div>
                      )}
                      <div className="max-h-96 overflow-auto">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-bold text-slate-700 shadow-2xs">
                            <tr>
                              {section.table.columns.map((col, colIdx) => (
                                <th
                                  key={colIdx}
                                  className="border-b border-slate-200 px-3 py-2 whitespace-nowrap"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 tabular-nums text-slate-800">
                            {section.table.rows.map((row, rowIdx) => (
                              <tr
                                key={rowIdx}
                                className="transition-colors hover:bg-indigo-50/40"
                              >
                                {row.map((cell, cellIdx) => (
                                  <td
                                    key={cellIdx}
                                    className={`px-3 py-1.5 ${
                                      cellIdx === 0
                                        ? 'font-semibold text-slate-900 whitespace-nowrap'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}