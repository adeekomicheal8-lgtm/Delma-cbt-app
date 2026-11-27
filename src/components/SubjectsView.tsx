import React, { useMemo, useState } from 'react';
import { BookOpen, FileCheck2, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubjectIcon } from './SubjectIcon';

export const SubjectsView: React.FC = () => {
  const { subjects, questions, userAttempts, navigate } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.topics.some((t) => t.toLowerCase().includes(q))
    );
  }, [search, subjects]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Academic Subjects
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Explore all {subjects.length} secondary school subjects with dedicated question banks, study notes, and past questions.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subjects or topics..."
            className="w-full pl-10 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-12 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No subjects matched “{search}”.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((subj) => {
            const count = questions.filter((q) => q.subjectId === subj.id).length;
            const subjAttempts = userAttempts.filter((a) => a.subjectId === subj.id);
            const avg =
              subjAttempts.length > 0
                ? Math.round(subjAttempts.reduce((sum, a) => sum + a.scorePercentage, 0) / subjAttempts.length)
                : null;

            return (
              <article
                key={subj.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 flex flex-col justify-between gap-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: subj.color }}
                    >
                      <SubjectIcon iconName={subj.iconName} className="w-5 h-5" />
                    </div>
                    <div className="text-right text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <div>{count} questions</div>
                      <div>{avg !== null ? `Avg ${avg}%` : 'Not tested yet'}</div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                      {subj.name}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {subj.description}
                    </p>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Topics: {subj.topics.join(' · ')}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('take-exam', { subjectId: subj.id })}
                    className="py-2 px-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Exam</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('practice', { subjectId: subj.id })}
                    className="py-2 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Practice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('study-materials', { subjectId: subj.id })}
                    className="py-2 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                    <span>Notes</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
