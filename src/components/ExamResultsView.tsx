import React, { useMemo } from 'react';
import { Award, CheckCircle2, Eye, Home, MinusCircle, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CircularScoreChart, PerformanceBarChart } from './Charts';

export const ExamResultsView: React.FC = () => {
  const { latestAttempt, questions, navigate, startExam } = useApp();

  const topicBreakdown = useMemo(() => {
    if (!latestAttempt) return [];
    const qMap = new Map(questions.map((q) => [q.id, q]));
    const stats: Record<string, { correct: number; total: number }> = {};
    latestAttempt.questionIds.forEach((qid) => {
      const q = qMap.get(qid);
      if (!q) return;
      if (!stats[q.topic]) stats[q.topic] = { correct: 0, total: 0 };
      stats[q.topic].total += 1;
      if (latestAttempt.answers[qid] === q.correctIndex) {
        stats[q.topic].correct += 1;
      }
    });
    return Object.entries(stats).map(([topic, val]) => ({
      label: topic,
      value: val.correct,
      max: val.total,
      colorClass: val.correct / val.total >= 0.7 ? 'bg-emerald-600' : val.correct / val.total >= 0.5 ? 'bg-blue-600' : 'bg-amber-600',
    }));
  }, [latestAttempt, questions]);

  if (!latestAttempt) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-12 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">No completed examination result selected.</p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const minsUsed = Math.floor(latestAttempt.timeUsedSeconds / 60);
  const secsUsed = latestAttempt.timeUsedSeconds % 60;
  const timeUsedStr = `${minsUsed}m ${String(secsUsed).padStart(2, '0')}s`;

  const performanceMessage =
    latestAttempt.scorePercentage >= 80
      ? 'Outstanding mastery! You demonstrated strong command of the syllabus.'
      : latestAttempt.scorePercentage >= 65
      ? 'Solid performance. Review the few missed explanations to push into distinction.'
      : latestAttempt.scorePercentage >= 50
      ? 'Credit pass. Use Study Materials and Practice Mode on weaker topics to raise your score.'
      : 'Keep building momentum. Review every explanation below and study the topic notes before retaking.';

  const handleRetake = () => {
    startExam({
      subjectId: latestAttempt.subjectId,
      category: 'All',
      questionCount:
        latestAttempt.totalQuestions <= 10
          ? 10
          : latestAttempt.totalQuestions <= 20
          ? 20
          : latestAttempt.totalQuestions <= 40
          ? 40
          : latestAttempt.totalQuestions <= 50
          ? 50
          : 100,
      durationMinutes: Math.max(10, Math.round(latestAttempt.totalDurationSeconds / 60)),
      difficulty: latestAttempt.difficulty,
      mode: 'exam',
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Summary Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <CircularScoreChart percentage={latestAttempt.scorePercentage} grade={latestAttempt.grade} />

          <div className="flex-1 space-y-4 text-center md:text-left">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {latestAttempt.subjectName} · {latestAttempt.category} ·{' '}
                {new Date(latestAttempt.completedAt).toLocaleString()}
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
                Score: <span className="font-mono tabular-nums">{latestAttempt.correctCount}/{latestAttempt.totalQuestions}</span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
                {performanceMessage}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-900/60 p-3">
                <div className="text-xs text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Correct
                </div>
                <div className="text-xl font-mono tabular-nums font-bold text-emerald-800 dark:text-emerald-300 mt-1">
                  {latestAttempt.correctCount}
                </div>
              </div>

              <div className="rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-900/60 p-3">
                <div className="text-xs text-red-700 dark:text-red-400 inline-flex items-center gap-1 font-medium">
                  <XCircle className="w-3.5 h-3.5" />
                  Wrong
                </div>
                <div className="text-xl font-mono tabular-nums font-bold text-red-800 dark:text-red-300 mt-1">
                  {latestAttempt.wrongCount}
                </div>
              </div>

              <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3">
                <div className="text-xs text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 font-medium">
                  <MinusCircle className="w-3.5 h-3.5" />
                  Unanswered
                </div>
                <div className="text-xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-1">
                  {latestAttempt.unansweredCount}
                </div>
              </div>

              <div className="rounded-xl bg-blue-50 dark:bg-blue-950/35 border border-blue-200/80 dark:border-blue-900/60 p-3">
                <div className="text-xs text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 font-medium">
                  <Award className="w-3.5 h-3.5" />
                  Time · XP
                </div>
                <div className="text-sm font-mono tabular-nums font-bold text-blue-900 dark:text-blue-200 mt-1.5">
                  {timeUsedStr} · +{latestAttempt.xpEarned} XP
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('answer-review', { attemptId: latestAttempt.id })}
            className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4" />
            <span>Review Answers & Explanations</span>
          </button>

          <button
            type="button"
            onClick={handleRetake}
            className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1324] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Exam</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </section>

      {/* Bar Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            Response Distribution
          </h2>
          <PerformanceBarChart
            items={[
              {
                label: 'Correct Answers',
                value: latestAttempt.correctCount,
                max: latestAttempt.totalQuestions,
                colorClass: 'bg-emerald-600',
              },
              {
                label: 'Wrong Answers',
                value: latestAttempt.wrongCount,
                max: latestAttempt.totalQuestions,
                colorClass: 'bg-red-600',
              },
              {
                label: 'Unanswered Questions',
                value: latestAttempt.unansweredCount,
                max: latestAttempt.totalQuestions,
                colorClass: 'bg-slate-400',
              },
            ]}
          />
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            Topic Accuracy Breakdown
          </h2>
          <PerformanceBarChart items={topicBreakdown} />
        </section>
      </div>
    </div>
  );
};
