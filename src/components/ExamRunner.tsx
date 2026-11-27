import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  LayoutGrid,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const ExamRunner: React.FC = () => {
  const {
    activeExam,
    questions,
    subjects,
    selectExamAnswer,
    toggleMarkForReview,
    setExamQuestionIndex,
    submitActiveExam,
    abandonActiveExam,
  } = useApp();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [mobileGridOpen, setMobileGridOpen] = useState(false);

  const examQuestions = useMemo(() => {
    if (!activeExam) return [];
    const map = new Map(questions.map((q) => [q.id, q]));
    return activeExam.questionIds.map((id) => map.get(id)).filter((q): q is NonNullable<typeof q> => Boolean(q));
  }, [activeExam, questions]);

  const currentIdx = activeExam?.currentIndex ?? 0;
  const currentQuestion = examQuestions[currentIdx];

  // Keyboard navigation (A-D / 1-4 / Left / Right)
  useEffect(() => {
    if (!activeExam || !currentQuestion || confirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowright') {
        setExamQuestionIndex(currentIdx + 1);
      } else if (k === 'arrowleft') {
        setExamQuestionIndex(currentIdx - 1);
      } else if (k === 'a' || k === '1') {
        selectExamAnswer(currentQuestion.id, 0);
      } else if (k === 'b' || k === '2') {
        selectExamAnswer(currentQuestion.id, 1);
      } else if (k === 'c' || k === '3') {
        selectExamAnswer(currentQuestion.id, 2);
      } else if (k === 'd' || k === '4') {
        selectExamAnswer(currentQuestion.id, 3);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeExam, confirmOpen, currentIdx, currentQuestion, selectExamAnswer, setExamQuestionIndex]);

  if (!activeExam || !currentQuestion) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">No active examination session found.</p>
        <button
          type="button"
          onClick={abandonActiveExam}
          className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          Return to Exam Setup
        </button>
      </div>
    );
  }

  const totalQuestions = examQuestions.length;
  const answeredCount = examQuestions.filter((q) => activeExam.answers[q.id] !== undefined).length;
  const unansweredCount = totalQuestions - answeredCount;
  const markedCount = activeExam.markedForReview.length;

  const minutes = Math.floor(activeExam.remainingSeconds / 60);
  const seconds = activeExam.remainingSeconds % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isUrgent = activeExam.remainingSeconds <= 60;
  const isWarning = activeExam.remainingSeconds > 60 && activeExam.remainingSeconds <= 300;

  const selectedOption = activeExam.answers[currentQuestion.id];
  const isMarked = activeExam.markedForReview.includes(currentQuestion.id);
  const subjectName =
    subjects.find((s) => s.id === currentQuestion.subjectId)?.name || 'Subject';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#09111E]">
      {/* CBT Top Exam Bar */}
      <header className="sticky top-0 z-30 bg-white dark:bg-[#0D1628] border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo size="sm" />
          <div className="hidden md:block h-5 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="hidden md:block min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {activeExam.config.subjectId === 'all' ? 'All Subjects Mock' : subjectName} · {activeExam.config.category}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Answered: {answeredCount} · Unanswered: {unansweredCount}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Live Countdown Timer */}
          <div
            className={`px-3 py-1.5 rounded-lg border font-mono tabular-nums text-sm font-bold inline-flex items-center gap-2 ${
              isUrgent
                ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                : isWarning
                ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#111C33] text-slate-900 dark:text-white'
            }`}
            aria-live="polite"
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>{timeFormatted}</span>
          </div>

          <button
            type="button"
            onClick={() => setMobileGridOpen(true)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            aria-label="Open question grid"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Exam</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Area */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-8 space-y-6">
          {/* Question Meta Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white text-sm">
                Question {currentIdx + 1} of {totalQuestions}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{subjectName}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{currentQuestion.topic}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{currentQuestion.difficulty}</span>
            </div>

            <button
              type="button"
              onClick={() => toggleMarkForReview(currentQuestion.id)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                isMarked
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
            </button>
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-medium text-slate-900 dark:text-white leading-relaxed">
              {currentQuestion.questionText}
            </h2>
            {currentQuestion.imageUrl && (
              <img
                src={currentQuestion.imageUrl}
                alt="Question diagram"
                referrerPolicy="no-referrer"
                className="max-h-64 rounded-xl border border-slate-200 dark:border-slate-700 object-contain"
              />
            )}
          </div>

          {/* 4 Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectExamAnswer(currentQuestion.id, idx)}
                  className={`w-full min-h-[48px] text-left p-4 rounded-xl border flex items-start gap-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/45 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0B1324] hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setExamQuestionIndex(currentIdx - 1)}
                className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {selectedOption !== undefined && (
                <button
                  type="button"
                  onClick={() => selectExamAnswer(currentQuestion.id, null)}
                  className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {currentIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setExamQuestionIndex(currentIdx + 1)}
                className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finish & Submit</span>
              </button>
            )}
          </div>
        </section>

        {/* Desktop Question Number Grid */}
        <aside className="hidden lg:block lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-5 sticky top-20">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              Question Navigator
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {answeredCount}/{totalQuestions}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {examQuestions.map((q, idx) => {
              const answered = activeExam.answers[q.id] !== undefined;
              const marked = activeExam.markedForReview.includes(q.id);
              const isCurrent = idx === currentIdx;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setExamQuestionIndex(idx)}
                  className={`relative h-10 rounded-lg font-mono tabular-nums text-xs font-semibold border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-[#111C33]'
                      : ''
                  } ${
                    marked && answered
                      ? 'bg-amber-600 text-white border-amber-600'
                      : marked
                      ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-400'
                      : answered
                      ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-slate-50 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-blue-700 inline-block" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0B1324] inline-block" />
              <span>Unanswered ({unansweredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded border border-amber-400 bg-amber-100 dark:bg-amber-950 inline-block" />
              <span>Review Flag ({markedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded ring-2 ring-blue-600 inline-block" />
              <span>Current (#{currentIdx + 1})</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Tip: Use keys A–D or 1–4 to pick an answer, and Left/Right arrows to navigate.
          </p>
        </aside>
      </div>

      {/* Mobile Grid Modal */}
      {mobileGridOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                Question Grid ({answeredCount}/{totalQuestions} answered)
              </h3>
              <button
                type="button"
                onClick={() => setMobileGridOpen(false)}
                className="p-1 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto">
              {examQuestions.map((q, idx) => {
                const answered = activeExam.answers[q.id] !== undefined;
                const marked = activeExam.markedForReview.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setExamQuestionIndex(idx);
                      setMobileGridOpen(false);
                    }}
                    className={`h-10 rounded-lg font-mono tabular-nums text-xs font-semibold border ${
                      idx === currentIdx ? 'ring-2 ring-blue-600' : ''
                    } ${
                      marked
                        ? 'bg-amber-500 text-white border-amber-500'
                        : answered
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                  Submit Examination?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Once submitted, your answers will be locked and graded immediately.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center rounded-xl bg-slate-50 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3.5">
              <div>
                <div className="text-lg font-mono tabular-nums font-bold text-blue-700 dark:text-blue-400">
                  {answeredCount}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Answered</div>
              </div>
              <div>
                <div className="text-lg font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {unansweredCount}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Unanswered</div>
              </div>
              <div>
                <div className="text-lg font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
                  {markedCount}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Marked</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Continue Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  submitActiveExam(false);
                }}
                className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
