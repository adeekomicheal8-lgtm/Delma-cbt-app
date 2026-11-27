import React, { useMemo, useState } from 'react';
import { BookOpen, Eye, EyeOff, Info, Play, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamCategory } from '../types';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PastQuestionsView: React.FC = () => {
  const { subjects, questions, selectedSubjectId, startExam } = useApp();

  const [examStyle, setExamStyle] = useState<'All' | ExamCategory>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>(selectedSubjectId || 'all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const years = useMemo(() => {
    const set = new Set<number>();
    questions.forEach((q) => {
      if (q.year) set.add(q.year);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [questions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (examStyle !== 'All' && q.examType !== examStyle) return false;
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (yearFilter !== 'all' && String(q.year) !== yearFilter) return false;
      if (
        term &&
        !q.questionText.toLowerCase().includes(term) &&
        !q.topic.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [examStyle, questions, search, subjectFilter, yearFilter]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const launchMockFromFilter = () => {
    startExam({
      subjectId: subjectFilter,
      category: examStyle,
      questionCount: 10,
      durationMinutes: 15,
      difficulty: 'Mixed',
      mode: 'exam',
      year: yearFilter !== 'all' ? Number(yearFilter) : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Past-Style Question Archive
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Browse WAEC-style, NECO-style, and JAMB-style practice questions organized by year, subject, and topic.
          </p>
        </div>

        <button
          type="button"
          onClick={launchMockFromFilter}
          disabled={filtered.length === 0}
          className="px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Play className="w-4 h-4" />
          <span>Start Timed Mock ({Math.min(10, filtered.length)} Qs)</span>
        </button>
      </div>

      {/* Transparency Notice */}
      <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
        <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
        <span>
          <strong>Practice Questions Notice:</strong> Questions in this archive are curriculum-aligned practice questions modeled after WAEC, NECO, and JAMB exam formats—they are clearly marked as practice questions and are not official released exam scripts.
        </span>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 w-fit">
          {(['All', 'WAEC-Style', 'NECO-Style', 'JAMB-Style', 'School Mock'] as const).map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => setExamStyle(style)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                examStyle === style
                  ? 'bg-white dark:bg-[#162340] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {style}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question text or topic..."
              className="w-full pl-10 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All 12 Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Years</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y} Format
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Showing {filtered.length} matching practice questions
        </div>
      </div>

      {/* Question List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-12 text-center text-sm text-slate-500">
          No questions match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.slice(0, 30).map((q, idx) => {
            const subj = subjects.find((s) => s.id === q.subjectId)?.name || q.subjectId;
            const revealed = revealedIds.includes(q.id);
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">#{idx + 1}</span>
                    <span className="mx-2">·</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{subj}</span>
                    <span className="mx-2">·</span>
                    <span>{q.topic}</span>
                    {q.year && (
                      <>
                        <span className="mx-2">·</span>
                        <span className="font-mono tabular-nums">{q.year}</span>
                      </>
                    )}
                  </div>
                  <div className="text-blue-700 dark:text-blue-400 font-medium">
                    Practice Question ({q.examType}) · {q.difficulty}
                  </div>
                </div>

                <h2 className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                  {q.questionText}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isRight = revealed && optIdx === q.correctIndex;
                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-xl border text-sm flex items-start gap-2 ${
                          isRight
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-mono font-bold text-xs mt-0.5">{LETTERS[optIdx]}.</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{revealed ? 'Hide Answer' : 'Show Answer & Explanation'}</span>
                  </button>
                </div>

                {revealed && (
                  <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/50 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start gap-2.5">
                    <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Answer: {LETTERS[q.correctIndex]} —{' '}
                      </span>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
