import React, { useMemo, useState } from 'react';
import { AlertCircle, Clock, FileCheck2, Play, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DifficultyFilter, ExamCategory } from '../types';
import { SubjectIcon } from './SubjectIcon';

const QUESTION_COUNTS: (10 | 20 | 40 | 50 | 100)[] = [10, 20, 40, 50, 100];
const DURATIONS = [10, 15, 20, 30, 45, 60, 90];
const CATEGORIES: ('All' | ExamCategory)[] = ['All', 'School Mock', 'WAEC-Style', 'NECO-Style', 'JAMB-Style'];
const DIFFICULTIES: DifficultyFilter[] = ['Mixed', 'Easy', 'Medium', 'Hard'];

export const ExamSetupView: React.FC = () => {
  const { subjects, questions, selectedSubjectId, globalSettings, startExam, activeExam, navigate, abandonActiveExam } =
    useApp();

  const [subjectId, setSubjectId] = useState<string>(selectedSubjectId || 'mathematics');
  const [category, setCategory] = useState<'All' | ExamCategory>('All');
  const [questionCount, setQuestionCount] = useState<10 | 20 | 40 | 50 | 100>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(globalSettings.defaultDurationMinutes || 20);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('Mixed');
  const [mode, setMode] = useState<'exam' | 'practice'>('exam');
  const [error, setError] = useState<string | null>(null);

  const matchingCount = useMemo(() => {
    const strict = questions.filter((q) => {
      if (subjectId !== 'all' && q.subjectId !== subjectId) return false;
      if (category !== 'All' && q.examType !== category) return false;
      if (difficulty !== 'Mixed' && q.difficulty !== difficulty) return false;
      return true;
    }).length;
    if (strict > 0) return strict;
    if (subjectId !== 'all') {
      return questions.filter((q) => q.subjectId === subjectId).length;
    }
    return questions.length;
  }, [category, difficulty, questions, subjectId]);

  const actualQuestionCount = Math.min(questionCount, matchingCount);
  const currentSubject = subjects.find((s) => s.id === subjectId);

  const handleStart = () => {
    setError(null);
    const res = startExam({
      subjectId,
      category,
      questionCount,
      durationMinutes,
      difficulty,
      mode,
    });
    if (!res.ok) {
      setError(res.error || 'Unable to start exam.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          Configure Examination
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Select your subject, exam format, question count, timer duration, and difficulty before starting.
        </p>
      </div>

      {activeExam && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-blue-900 dark:text-blue-200">
            You already have an exam session paused in progress. Resume it or discard it to start a fresh paper.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('exam-runner')}
              className="px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              Resume Active Exam
            </button>
            <button
              type="button"
              onClick={abandonActiveExam}
              className="px-3 py-1.5 rounded-lg border border-blue-300 dark:border-blue-700 text-xs font-medium text-blue-900 dark:text-blue-200 cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-8 space-y-7">
        {/* Mode Switch */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Session Mode
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('exam')}
              className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                mode === 'exam'
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <FileCheck2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Examination Mode</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Timed CBT interface with question grid, review flags, and post-exam grading.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('practice')}
              className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                mode === 'practice'
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Practice Mode</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Untimed study session with immediate answer feedback and explanations.
              </p>
            </button>
          </div>
        </div>

        {/* Subject & Exam Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Subjects (Combined Mock · {questions.length} Qs)</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({questions.filter((q) => q.subjectId === s.id).length} Qs)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Exam Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'All' | ExamCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Exam Styles (Mixed)' : `${c} Practice`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Number of Questions */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Number of Questions
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {matchingCount} matching questions in bank
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {QUESTION_COUNTS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setQuestionCount(cnt)}
                className={`py-2.5 rounded-lg border text-sm font-mono tabular-nums font-semibold transition-colors cursor-pointer ${
                  questionCount === cnt
                    ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                    : 'bg-slate-50 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>
          {questionCount > matchingCount && (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Currently {matchingCount} questions match this single filter (selecting “All Subjects” unlocks up to {questions.length} questions, or add more in Admin). Exam will load all {matchingCount} available questions.
            </p>
          )}
        </div>

        {/* Duration & Difficulty */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Exam Duration {mode === 'practice' && '(Not enforced in Practice Mode)'}
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={durationMinutes}
                disabled={mode === 'practice'}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
              >
                {DURATIONS.map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Difficulty Level
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficulty(diff)}
                  className={`py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    difficulty === diff
                      ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-slate-50 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary & Start CTA */}
        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {currentSubject && (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: currentSubject.color }}
              >
                <SubjectIcon iconName={currentSubject.iconName} className="w-5 h-5" />
              </div>
            )}
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-white text-sm">
                {subjectId === 'all' ? 'All Subjects Combined Mock' : currentSubject?.name}
              </div>
              <div className="font-mono tabular-nums">
                {actualQuestionCount} Questions · {mode === 'exam' ? `${durationMinutes} mins timer` : 'Untimed Practice'} · {difficulty}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            <span>{mode === 'exam' ? 'Start Timed Examination' : 'Open Practice Session'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
