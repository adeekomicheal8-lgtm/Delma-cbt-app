import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Flag, MinusCircle, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const AnswerReviewView: React.FC = () => {
  const { latestAttempt, questions, subjects, navigate, markAttemptReviewed } = useApp();
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong' | 'unanswered' | 'marked'>('all');

  useEffect(() => {
    if (latestAttempt && !latestAttempt.reviewedMistakes) {
      markAttemptReviewed(latestAttempt.id);
    }
  }, [latestAttempt, markAttemptReviewed]);

  const reviewItems = useMemo(() => {
    if (!latestAttempt) return [];
    const qMap = new Map(questions.map((q) => [q.id, q]));
    return latestAttempt.questionIds
      .map((qid, idx) => {
        const q = qMap.get(qid);
        if (!q) return null;
        const selected = latestAttempt.answers[qid];
        const isCorrect = selected !== undefined && selected === q.correctIndex;
        const isWrong = selected !== undefined && selected !== q.correctIndex;
        const isUnanswered = selected === undefined;
        const isMarked = latestAttempt.markedForReview.includes(qid);
        return { idx, q, selected, isCorrect, isWrong, isUnanswered, isMarked };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [latestAttempt, questions]);

  const filteredItems = useMemo(() => {
    return reviewItems.filter((item) => {
      if (filter === 'correct') return item.isCorrect;
      if (filter === 'wrong') return item.isWrong;
      if (filter === 'unanswered') return item.isUnanswered;
      if (filter === 'marked') return item.isMarked;
      return true;
    });
  }, [filter, reviewItems]);

  if (!latestAttempt) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-12 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">No exam record available to review.</p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('exam-results', { attemptId: latestAttempt.id })}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Results Summary</span>
          </button>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Answer Review · {latestAttempt.subjectName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            Score: {latestAttempt.correctCount}/{latestAttempt.totalQuestions} ({latestAttempt.scorePercentage}% · Grade {latestAttempt.grade})
          </p>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1628] border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'all', label: `All (${reviewItems.length})` },
              { id: 'correct', label: `Correct (${latestAttempt.correctCount})` },
              { id: 'wrong', label: `Wrong (${latestAttempt.wrongCount})` },
              { id: 'unanswered', label: `Skipped (${latestAttempt.unansweredCount})` },
              { id: 'marked', label: 'Marked' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#162340] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No questions match this filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredItems.map(({ idx, q, selected, isCorrect, isWrong, isMarked }) => {
            const subjName = subjects.find((s) => s.id === q.subjectId)?.name || 'Subject';
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">Q{idx + 1}</span> · {subjName} · {q.topic}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    {isMarked && (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <Flag className="w-3.5 h-3.5" />
                        Marked
                      </span>
                    )}
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Correct
                      </span>
                    ) : isWrong ? (
                      <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                        <XCircle className="w-4 h-4" />
                        Incorrect
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <MinusCircle className="w-4 h-4" />
                        Unanswered
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                  {q.questionText}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isRightOption = optIdx === q.correctIndex;
                    const isUserChoice = selected === optIdx;

                    let cardStyle =
                      'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300';
                    if (isRightOption) {
                      cardStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200';
                    } else if (isUserChoice && !isRightOption) {
                      cardStyle =
                        'border-red-500 bg-red-50 dark:bg-red-950/35 text-red-900 dark:text-red-200';
                    }

                    return (
                      <div key={optIdx} className={`p-3 rounded-xl border text-sm flex items-start gap-2.5 ${cardStyle}`}>
                        <span className="font-mono font-bold text-xs mt-0.5 shrink-0">{LETTERS[optIdx]}.</span>
                        <span className="flex-1">{opt}</span>
                        {isRightOption && (
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                            Correct Answer
                          </span>
                        )}
                        {isUserChoice && !isRightOption && (
                          <span className="text-[11px] font-semibold text-red-700 dark:text-red-400 shrink-0">
                            Your Choice
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/50 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">Explanation: </span>
                    {q.explanation}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
