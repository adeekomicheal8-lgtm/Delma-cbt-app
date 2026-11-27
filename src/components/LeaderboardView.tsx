import React, { useMemo, useState } from 'react';
import { Award, Flame, Medal, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS, INITIAL_LEADERBOARD } from '../data/mockCommunity';

export const LeaderboardView: React.FC = () => {
  const { currentUser, userAttempts } = useApp();
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'total'>('weekly');

  const avgScore = useMemo(() => {
    if (userAttempts.length === 0) return 0;
    return Math.round(userAttempts.reduce((s, a) => s + a.scorePercentage, 0) / userAttempts.length);
  }, [userAttempts]);

  const rankedList = useMemo(() => {
    const entries = [...INITIAL_LEADERBOARD];
    if (currentUser) {
      entries.push({
        id: currentUser.id,
        name: `${currentUser.fullName} (You)`,
        username: currentUser.username,
        school: currentUser.schoolName || 'Ace CBT Student',
        grade: currentUser.grade,
        avatarUrl: currentUser.avatarUrl,
        weeklyXp: Math.round(currentUser.xp * 0.45),
        monthlyXp: Math.round(currentUser.xp * 0.8),
        totalXp: currentUser.xp,
        averageScore: avgScore || 75,
        streakDays: currentUser.streakDays,
        badgesCount: currentUser.unlockedAchievementIds.length,
      });
    }
    return entries.sort((a, b) => {
      if (period === 'weekly') return b.weeklyXp - a.weeklyXp;
      if (period === 'monthly') return b.monthlyXp - a.monthlyXp;
      return b.totalXp - a.totalXp;
    });
  }, [avgScore, currentUser, period]);

  const myRank = rankedList.findIndex((r) => r.id === currentUser?.id) + 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Scholars Leaderboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Friendly competition based on accuracy, study streaks, and explanation reviews.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1628] border border-slate-200 dark:border-slate-800 w-fit">
          {(
            [
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'total', label: 'All-Time' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                period === tab.id
                  ? 'bg-white dark:bg-[#162340] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Your Position Summary */}
      {currentUser && (
        <section className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-700 text-white font-mono font-bold text-lg flex items-center justify-center">
              #{myRank}
            </div>
            <div>
              <div className="text-sm font-display font-bold text-slate-900 dark:text-white">
                Your Current Standing: Rank #{myRank}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-mono tabular-nums">
                {currentUser.xp} Total XP · {currentUser.streakDays} Day Streak · {currentUser.unlockedAchievementIds.length} Badges
              </div>
            </div>
          </div>
          <div className="text-xs text-blue-800 dark:text-blue-300 font-medium">
            Earn more XP by scoring 70%+ and reviewing explanations.
          </div>
        </section>
      )}

      {/* Rankings Table */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#0B1324]">
                <th className="py-3.5 px-5">Rank</th>
                <th className="py-3.5 px-5">Student</th>
                <th className="py-3.5 px-5 text-right">Points (XP)</th>
                <th className="py-3.5 px-5 text-right">Avg Score</th>
                <th className="py-3.5 px-5 text-right">Streak</th>
                <th className="py-3.5 px-5 text-right">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {rankedList.map((entry, idx) => {
                const isMe = entry.id === currentUser?.id;
                const xpValue =
                  period === 'weekly' ? entry.weeklyXp : period === 'monthly' ? entry.monthlyXp : entry.totalXp;

                return (
                  <tr
                    key={entry.id}
                    className={
                      isMe
                        ? 'bg-blue-50/60 dark:bg-blue-950/25'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                    }
                  >
                    <td className="py-3.5 px-5 font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      <span className="inline-flex items-center gap-1.5">
                        {idx === 0 && <Trophy className="w-4 h-4 text-amber-500" />}
                        {idx === 1 && <Medal className="w-4 h-4 text-slate-400" />}
                        {idx === 2 && <Award className="w-4 h-4 text-amber-700" />}
                        <span>#{idx + 1}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={entry.avatarUrl}
                          alt={entry.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">
                            {entry.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {entry.grade} · {entry.school}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums font-bold text-blue-700 dark:text-blue-400">
                      {xpValue.toLocaleString()} XP
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {entry.averageScore}%
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1 justify-end">
                        <Flame className="w-3.5 h-3.5 text-amber-500" />
                        {entry.streakDays}d
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {entry.badgesCount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Achievement Badges Catalog */}
      <section className="space-y-3">
        <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
          Unlockable Achievement Badges
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = currentUser?.unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 space-y-1.5 ${
                  unlocked
                    ? 'border-blue-300 dark:border-blue-700 bg-white dark:bg-[#111C33]'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1628] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{ach.title}</span>
                  <span className="text-xs font-mono tabular-nums text-blue-700 dark:text-blue-400">
                    +{ach.xpReward} XP
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{ach.description}</p>
                <div className="text-[11px] font-medium pt-1 text-slate-500 dark:text-slate-400">
                  {unlocked ? 'Unlocked' : 'Locked'}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
