import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DifficultyFilter } from '../types';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PracticeView: React.FC = () => {
  const { subjects, questions, selectedSubjectId, recordPracticeActivity } = useApp();
  const [subjectId, setSubjectId] = useState<string>(selectedSubjectId || 'mathematics');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('Mixed');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [sessionSeed, setSessionSeed] = useState(0);

  const pool = useMemo(() => {
    const filtered = questions.filter((q) => {
      if (subjectId !== 'all' && q.subjectId !== subjectId) return false;
      if (difficulty !== 'Mixed' && q.difficulty !== difficulty) return false;
      return true;
    });
    return filtered.length > 0 ? filtered : questions.filter((q) => q.subjectId === subjectId);
  }, [difficulty, questions, subjectId, sessionSeed]);

  const safeIdx = Math.min(index, Math.max(0, pool.length - 1));
  const current = pool[safeIdx];

  const answeredInSession = Object.keys(answers).filter((qid) => pool.some((p) => p.id === qid));
  const correctInSession = answeredInSession.filter((qid) => {
    const q = pool.find((p) => p.id === qid);
    return q && answers[qid] === q.correctIndex;
  }).length;

  const handleSelect = (optionIdx: number) => {
    if (!current || answers[current.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [current.id]: optionIdx }));
    recordPracticeActivity(optionIdx === current.correctIndex);
  };

  const handleRestart = () => {
    setAnswers({});
    setIndex(0);
    setSessionSeed((s) => s + 1);
  };

  const handleSubjectChange = (nextSubj: string) => {
    setSubjectId(nextSubj);
    setAnswers({});
    setIndex(0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Untimed Practice Mode</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Learn at your own pace with no countdown timer and instant step-by-step explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restart Session</span>
        </button>
      </div>

      {/* Practice Filters & Session Score */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={subjectId}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Subjects ({questions.length} Qs)</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value as DifficultyFilter);
              setIndex(0);
            }}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="Mixed">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
          Session Accuracy:{' '}
          <span className="font-bold text-blue-700 dark:text-blue-400">
            {correctInSession}/{answeredInSession.length}
          </span>{' '}
          answered · No Timer
        </div>
      </div>

      {!current ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-12 text-center text-sm text-slate-500">
          No practice questions available for this filter.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                Question {safeIdx + 1} of {pool.length}
              </span>
              <span className="mx-2">·</span>
              <span>{subjects.find((s) => s.id === current.subjectId)?.name}</span>
              <span className="mx-2">·</span>
              <span>{current.topic}</span>
              <span className="mx-2">·</span>
              <span>{current.difficulty}</span>
            </span>
            <span>{current.examType} Practice</span>
          </div>

          <h2 className="text-lg sm:text-xl font-medium text-slate-900 dark:text-white leading-relaxed">
            {current.questionText}
          </h2>

          <div className="space-y-3">
            {current.options.map((opt, optIdx) => {
              const chosen = answers[current.id];
              const isRevealed = chosen !== undefined;
              const isRight = optIdx === current.correctIndex;
              const isChosen = chosen === optIdx;

              let btnClass =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1324] hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200';
              if (isRevealed) {
                if (isRight) {
                  btnClass =
                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                } else if (isChosen) {
                  btnClass =
                    'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                } else {
                  btnClass =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1324] text-slate-500 dark:text-slate-400 opacity-75';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isRevealed}
                  onClick={() => handleSelect(optIdx)}
                  className={`w-full min-h-[48px] text-left p-4 rounded-xl border flex items-center gap-3.5 transition-colors ${
                    !isRevealed ? 'cursor-pointer' : 'cursor-default'
                  } ${btnClass}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-200">
                    {LETTERS[optIdx]}
                  </span>
                  <span className="flex-1 text-sm sm:text-base">{opt}</span>
                  {isRevealed && isRight && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  )}
                  {isRevealed && isChosen && !isRight && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 shrink-0">
                      <XCircle className="w-4 h-4" />
                      Incorrect
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {answers[current.id] !== undefined && (
            <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/30 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-blue-900 dark:text-blue-300 inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>
                  {answers[current.id] === current.correctIndex
                    ? 'Well done! (+10 XP)'
                    : `Correct Answer: Option ${LETTERS[current.correctIndex]} (+4 XP for reviewing)`}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {current.explanation}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setIndex(safeIdx - 1)}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={safeIdx >= pool.length - 1}
              onClick={() => setIndex(safeIdx + 1)}
              className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next Question</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
