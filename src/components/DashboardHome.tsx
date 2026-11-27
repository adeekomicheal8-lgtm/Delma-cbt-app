import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Award,
  CheckCircle2,
  FileCheck2,
  Flame,
  Megaphone,
  Quote,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp, getLevelInfo } from '../context/AppContext';
import { DAILY_CHALLENGES, MOTIVATIONAL_QUOTES } from '../data/mockCommunity';
import { storageService } from '../services/storageService';
import { ProgressLineChart } from './Charts';

export const DashboardHome: React.FC = () => {
  const { currentUser, userAttempts, announcements, navigate, claimDailyChallenge } = useApp();
  const [quoteOffset, setQuoteOffset] = useState(0);
  const [avatarErr, setAvatarErr] = useState(false);

  const chartData = useMemo(() => {
    return [...userAttempts]
      .slice(0, 8)
      .reverse()
      .map((a, i) => ({
        label: `Test ${i + 1}`,
        score: a.scorePercentage,
        subject: a.subjectName,
      }));
  }, [userAttempts]);

  if (!currentUser) return null;

  const totalExams = userAttempts.length;
  const averageScore =
    totalExams > 0
      ? Math.round(userAttempts.reduce((acc, a) => acc + a.scorePercentage, 0) / totalExams)
      : 0;

  const dailyGoalPct = Math.min(
    100,
    Math.round((currentUser.todayQuestionsAnswered / Math.max(1, currentUser.dailyQuestionGoal)) * 100)
  );

  const levelInfo = getLevelInfo(currentUser.xp);
  const quote = MOTIVATIONAL_QUOTES[(new Date().getDate() + quoteOffset) % MOTIVATIONAL_QUOTES.length];

  const recentThree = userAttempts.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          {!avatarErr ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.fullName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarErr(true)}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-700 text-white flex items-center justify-center font-display font-bold text-xl shrink-0">
              {currentUser.fullName.charAt(0)}
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {currentUser.grade}
              {currentUser.schoolName ? ` · ${currentUser.schoolName}` : ''}
              {currentUser.isGuest ? ' · Guest Preview' : ''}
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white truncate">
              Welcome back, {currentUser.fullName.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Level {levelInfo.level} {levelInfo.title} ·{' '}
              <span className="font-mono tabular-nums font-medium text-blue-700 dark:text-blue-400">
                {currentUser.xp} XP
              </span>
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('take-exam')}
            className="px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Start Exam</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('practice')}
            className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Practice Questions</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('past-questions')}
            className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Archive className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Past Questions</span>
          </button>
        </div>
      </section>

      {/* Core KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Today’s Study</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {currentUser.todayQuestionsAnswered}/{currentUser.dailyQuestionGoal}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {currentUser.todayStudyMinutes}m
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-600 dark:bg-blue-500 rounded-full" style={{ width: `${dailyGoalPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Exams Taken</div>
          <div className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {totalExams}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Timed CBT sessions
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Score</div>
          <div className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400">
            {averageScore}%
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Target: {currentUser.targetAverageScore}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Study Streak</div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {currentUser.streakDays} Days
            </span>
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Consistent daily practice
          </div>
        </div>
      </section>

      {/* Progress Chart + Daily Quote & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                Score Improvement Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Performance across your most recent timed exams
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              Full Analytics
            </button>
          </div>
          <ProgressLineChart data={chartData} />
        </section>

        <div className="lg:col-span-4 space-y-6">
          {/* Motivational Quote */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-[#0D1A30] text-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-blue-300 inline-flex items-center gap-1.5">
                <Quote className="w-3.5 h-3.5" />
                Daily Motivation
              </span>
              <button
                type="button"
                onClick={() => setQuoteOffset((v) => v + 1)}
                className="text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Next Quote
              </button>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-white/95">
              “{quote.text}”
            </p>
            <div className="text-xs text-slate-400">— {quote.author}</div>
          </section>

          {/* School Announcements */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900 dark:text-white">
              <Megaphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Academic Announcements</span>
            </div>
            {announcements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No active announcements.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {announcements.slice(0, 2).map((ann) => (
                  <div key={ann.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{ann.title}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{ann.body}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Recent Exam Results + Daily Challenges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Recent Exam Results
            </h2>
            <button
              type="button"
              onClick={() => navigate('take-exam')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Take New Exam
            </button>
          </div>

          {recentThree.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                You haven’t completed an exam yet. Start your first test to see your breakdown.
              </p>
              <button
                type="button"
                onClick={() => navigate('take-exam')}
                className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Start First Exam
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentThree.map((att) => (
                <div
                  key={att.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {att.subjectName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {att.category} · {att.totalQuestions} questions ·{' '}
                      {new Date(att.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {att.scorePercentage}% ({att.grade})
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {att.correctCount}/{att.totalQuestions} correct
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('answer-review', { attemptId: att.id })}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>Review</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Daily Challenges */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Daily Study Challenges</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {currentUser.completedChallengeIds.length}/{DAILY_CHALLENGES.length}
            </span>
          </div>

          <div className="space-y-3">
            {DAILY_CHALLENGES.map((ch) => {
              const claimed = currentUser.completedChallengeIds.includes(ch.id);
              const eligible =
                (ch.type === 'exam_accurate' && userAttempts.some((a) => a.scorePercentage >= 70)) ||
                (ch.type === 'review_explanations' && userAttempts.some((a) => a.reviewedMistakes)) ||
                (ch.type === 'practice_questions' && currentUser.todayQuestionsAnswered >= 10) ||
                (ch.type === 'flashcards_studied' && storageService.getFlashcardsStudiedCount() >= 5);

              return (
                <div
                  key={ch.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1324] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{ch.title}</div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ch.description}</p>
                  </div>
                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Claimed
                    </span>
                  ) : eligible ? (
                    <button
                      type="button"
                      onClick={() => claimDailyChallenge(ch.id, ch.xpReward)}
                      className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      Claim +{ch.xpReward} XP
                    </button>
                  ) : (
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0 inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />+{ch.xpReward} XP
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
